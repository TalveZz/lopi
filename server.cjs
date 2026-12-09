/* NextGen local/VPS server: static site + hardened Lia AI endpoint (/api/lia). */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {
  MODEL_ID,
  NVIDIA_ENDPOINT,
  SAFE_REFUSAL,
  loadSoul,
  inspectInput,
  sanitizeOutput,
  inferAction,
  buildMessages
} = require('./api/lia-guard.cjs');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx <= 0) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}
loadDotEnv();

const DEFAULT_NVIDIA_KEY = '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';
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || DEFAULT_NVIDIA_KEY;
const SOUL_TEXT = loadSoul(path.join(ROOT, 'soul.md'));

const ALLOWED_ORIGINS = new Set([
  'https://next-gen.online',
  'https://www.next-gen.online',
  'https://talvezz.github.io',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
  `http://127.0.0.1:${PORT}`,
  `http://localhost:${PORT}`
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8'
};

const BLOCKED_STATIC_PREFIXES = ['.git', '.env', 'node_modules', 'api', 'cloudflare-worker', 'soul.md', 'server.cjs', 'server.py'];

const rateBuckets = new Map();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 15;

function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter(ts => now - ts < RATE_WINDOW_MS);
  if (bucket.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, bucket);
    return false;
  }
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  return true;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

function sendJson(req, res, statusCode, payload) {
  setCorsHeaders(req, res);
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 8192) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function handleLiaChat(req, res) {
  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return sendJson(req, res, 403, { error: 'Origem não autorizada.' });
  }
  const clientIp = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local').split(',')[0].trim();
  if (!checkRateLimit(clientIp)) {
    return sendJson(req, res, 429, {
      reply: 'Muitas mensagens em pouco tempo. Aguarde alguns segundos antes de enviar outra dúvida.',
      blocked: true
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const code = err && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    return sendJson(req, res, code, { error: 'Requisição inválida.' });
  }

  const check = inspectInput(body.message);
  if (!check.allowed) {
    if (check.reason === 'empty') {
      return sendJson(req, res, 400, { error: 'Mensagem vazia.' });
    }
    return sendJson(req, res, 200, {
      reply: check.reply,
      blocked: true,
      ...(check.meta || {})
    });
  }

  if (!NVIDIA_API_KEY) {
    return sendJson(req, res, 503, { error: 'IA indisponível no momento.' });
  }

  const messages = buildMessages(SOUL_TEXT, body.history, check.clean, body.page);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const upstream = await fetch(NVIDIA_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODEL_ID,
        messages,
        temperature: 0.45,
        top_p: 0.9,
        max_tokens: 480
      }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      return sendJson(req, res, 502, { error: 'Falha temporária ao consultar o modelo da Lia.' });
    }
    const data = await upstream.json();
    const rawContent = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    const reply = sanitizeOutput(rawContent);
    const meta = inferAction(check.clean, reply);
    return sendJson(req, res, 200, {
      reply,
      model: MODEL_ID,
      ...(meta || {})
    });
  } catch {
    clearTimeout(timer);
    return sendJson(req, res, 504, { error: 'Tempo limite ao consultar a IA da Lia.' });
  }
}

function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }
  const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  if (BLOCKED_STATIC_PREFIXES.some(prefix => rel === prefix || rel.startsWith(prefix + '/'))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  const target = path.resolve(ROOT, rel);
  if (!target.startsWith(ROOT + path.sep) && target !== ROOT) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  let finalPath = target;
  if (fs.existsSync(finalPath) && fs.statSync(finalPath).isDirectory()) {
    finalPath = path.join(finalPath, 'index.html');
  } else if (!fs.existsSync(finalPath) && !path.extname(finalPath) && fs.existsSync(finalPath + '.html')) {
    finalPath = finalPath + '.html';
  }
  if (!fs.existsSync(finalPath) || !fs.statSync(finalPath).isFile()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(finalPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff'
  });
  fs.createReadStream(finalPath).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/api/lia') {
    if (req.method === 'OPTIONS') {
      setCorsHeaders(req, res);
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.method === 'POST') {
      handleLiaChat(req, res);
      return;
    }
    sendJson(req, res, 405, { error: 'Método não permitido.' });
    return;
  }
  if (url.pathname === '/api/lia/health' && req.method === 'GET') {
    sendJson(req, res, 200, { ok: true, agent: 'Lia', model: MODEL_ID, soulLoaded: SOUL_TEXT.length > 100 });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end('Method Not Allowed');
    return;
  }
  serveStatic(req, res, url.pathname);
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`NextGen + Lia AI (${MODEL_ID}) ativo em http://${HOST}:${PORT}`);
  });
}

module.exports = { server, SAFE_REFUSAL };
