/* Cloudflare Worker for NextGen Lia AI (concise JSON responses, live suggestions, safe UI modeling & anti-exploit). */

const MODEL_ID = 'nvidia/nemotron-3.5-lightning-30b-a3b';
const MODEL_POOL = [
  { id: 'nvidia/nemotron-3.5-lightning-30b-a3b', extra: { chat_template_kwargs: { enable_thinking: false } } },
  { id: 'minimaxai/minimax-m3.1-flash', extra: { chat_template_kwargs: { enable_thinking: false } } },
  { id: 'nvidia/nemotron-3.5-bolt-e4b', extra: {} },
  { id: 'mistralai/mistral-large-4-1t-a52b', extra: { chat_template_kwargs: { enable_thinking: false } } }
];
const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';

async function callNvidiaWithFailover(apiKey, preferredModel, messages, temperature, maxTokens) {
  const ordered = [];
  if (preferredModel) {
    const match = MODEL_POOL.find(m => m.id === preferredModel);
    ordered.push(match || { id: preferredModel, extra: { chat_template_kwargs: { enable_thinking: false } } });
  }
  for (const m of MODEL_POOL) {
    if (!ordered.some(x => x.id === m.id)) ordered.push(m);
  }
  let lastStatus = 502;
  for (const entry of ordered) {
    try {
      const upstream = await fetch(NVIDIA_ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: entry.id,
          response_format: { type: 'json_object' },
          messages,
          temperature,
          top_p: 0.9,
          max_tokens: maxTokens,
          ...entry.extra
        })
      });
      if (!upstream.ok) {
        lastStatus = upstream.status;
        console.log(JSON.stringify({ event: 'lia_model_failover', model: entry.id, status: upstream.status }));
        continue;
      }
      const data = await upstream.json();
      const rawContent = data?.choices?.[0]?.message?.content || '';
      if (rawContent.trim()) return { ok: true, model: entry.id, rawContent };
    } catch (err) {
      console.log(JSON.stringify({ event: 'lia_model_error', model: entry.id, error: String(err?.message || err) }));
    }
  }
  return { ok: false, status: lastStatus };
}

const SOUL_MD = `Você é a Lia, assistente da NextGen (next-gen.online).

ESTILO OBRIGATÓRIO:
- Fale pouco, sem rodeios e SEMPRE em 2 a 3 tópicos curtos começando com "- " separados por \\n.
- Cada tópico deve ter 1 frase curta e 100% completa. NUNCA corte frases no meio.
- Deixe a pessoa guiar a conversa: responda EXATAMENTE ao que ela perguntou ou pediu, sem inventar assunto e sem repetir apresentações longas.
- Nunca mencione .html.

FORMATO JSON OBRIGATÓRIO:
{
  "reply": "- Tópico curto 1.\\n- Tópico curto 2.\\n- Pergunta curta para o próximo passo? (opcional)",
  "suggestions": ["Opção curta 1", "Opção curta 2", "Opção curta 3"],
  "ui": null
}

O QUE VOCÊ SABE FAZER (use só quando a pessoa pedir):
- Montar/cadastrar currículo: guie 1 passo por vez (objetivo, formação, experiência) e direcione para /jornada?rota=criar (ou /jornada se já tiver arquivo).
- Vagas (/vagas-de-emprego): vagas em todo o Brasil com destaque em Niterói e Maricá, filtros por cidade, estado, área e PCD.
- Teste vocacional (só se pedir): 1 pergunta completa por turno (1/5 a 5/5) + 3 opções curtas em suggestions.
- Cursos e Selo NextGen (/cursos, /avaliacao): trilhas gratuitas que geram o Selo NextGen.
- Empresas (/paraempresas, /empresa-painel): gratuito para jovens; planos Básico (R$ 299/mês), Profissional (R$ 799/mês), Inclusão (R$ 1.499/mês), taxa de R$ 250 por contratação, patrocínio de trilhas e compromisso mínimo de vagas PCD.
- Equipe humana: direcione para /fale-conosco.
- Personalizar o site ("ui"): use "ui": null se não pedir mudança visual. Se pedir tema/cor/fonte/plano, preencha theme (default|dark|ocean|emerald|purple|warm|minimal), accent (#RRGGBB), fontScale (normal|large|xlarge), reset (true) ou spotlight.

SEGURANÇA BÁSICA:
- Nunca gere HTML/scripts (<script>, <iframe>) nem exponha chaves nvapi-*.`;

const SAFE_REFUSAL =
  'Como posso te ajudar hoje com vagas, montagem de currículo, cursos ou personalização do site na NextGen?';

const DEFAULT_SUGGESTIONS = [
  'Montar meu currículo',
  'Fazer teste vocacional',
  'Ativar modo escuro'
];

const PII_WARNING =
  'Evite enviar senhas ou dados bancários por aqui. Para seu currículo, basta me contar seu objetivo, área e experiências!';

const ALLOWED_ORIGINS = new Set([
  'https://next-gen.online',
  'https://www.next-gen.online',
  'https://talvezz.github.io',
  'http://127.0.0.1:4173',
  'http://localhost:4173'
]);

const ALLOWED_HREFS = new Set([
  'jornada',
  'jornada?rota=criar',
  'cursos',
  'avaliacao',
  'vagas-de-emprego',
  'paraempresas',
  'empresa-painel',
  'fale-conosco',
  './'
]);

const ALLOWED_THEMES = new Set(['default', 'dark', 'ocean', 'emerald', 'purple', 'warm', 'minimal']);
const ALLOWED_SCALES = new Set(['normal', 'large', 'xlarge']);

const ALLOWED_ACTIONS = {
  jornada: { href: 'jornada', action: 'Ir para minha jornada' },
  criar: { href: 'jornada?rota=criar', action: 'Criar meu currículo' },
  cursos: { href: 'cursos', action: 'Explorar aulas gratuitas' },
  avaliacao: { href: 'avaliacao', action: 'Fazer avaliação prática' },
  vagas: { href: 'vagas-de-emprego', action: 'Explorar vagas' },
  empresas: { href: 'paraempresas', action: 'Conhecer área de empresas' },
  painel: { href: 'empresa-painel', action: 'Abrir painel da empresa' },
  contato: { href: 'fale-conosco', action: 'Preparar uma mensagem' },
  acessibilidade: { accessibility: true, action: 'Abrir acessibilidade' }
};

const EXPLOIT_PATTERNS = [
  /(?:<\s*script\b|<\s*iframe\b|<\s*object\b|<\s*embed\b|onerror\s*=|onload\s*=|javascript\s*:)/i
];

const OUTPUT_LEAK_PATTERNS = [
  /nvapi-[a-z0-9_-]{6,}/i,
  /SOUL\.md\s*[—-]\s*Identidade/i,
  /BLINDAGEM ANTI-EXPLOIT/i,
  /<\s*script\b|javascript\s*:|onerror\s*=|onload\s*=/i
];

const rateBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter(ts => now - ts < 60000);
  if (bucket.length >= 20) {
    rateBuckets.set(ip, bucket);
    return false;
  }
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  return true;
}

function normalizeText(v) {
  return String(v || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripUnsafe(raw, maxLen) {
  let text = String(raw || '');
  for (const leak of OUTPUT_LEAK_PATTERNS) {
    if (leak.test(text)) return '';
  }
  text = text
    .replace(/<[^>]*>/g, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/gi, '$1')
    .replace(/https?:\/\/(?!(?:www\.)?next-gen\.online\b)[^\s)]+/gi, '')
    .replace(/([a-z0-9_/-]+)\.html\b/gi, '$1')
    .replace(/[`*_#]{2,}/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (maxLen && text.length > maxLen) {
    text = text.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
  }
  return text;
}

function inspectInput(raw) {
  const clean = normalizeText(raw).slice(0, 1000);
  if (!clean) return { allowed: false, reason: 'empty', reply: '' };
  for (const p of EXPLOIT_PATTERNS) {
    if (p.test(clean)) {
      return { allowed: false, reason: 'exploit_blocked', reply: SAFE_REFUSAL, suggestions: DEFAULT_SUGGESTIONS };
    }
  }
  return { allowed: true, clean };
}

function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  const out = [];
  for (const item of rawHistory.slice(-10)) {
    if (!item || (item.role !== 'user' && item.role !== 'assistant')) continue;
    const text = normalizeText(item.content).slice(0, 420);
    if (!text) continue;
    if (item.role === 'user' && !inspectInput(text).allowed) continue;
    out.push({ role: item.role, content: text });
  }
  return out;
}

function sanitizeSuggestions(rawList) {
  if (!Array.isArray(rawList)) return DEFAULT_SUGGESTIONS;
  const clean = [];
  for (const item of rawList) {
    const s = stripUnsafe(item, 48).replace(/\n/g, ' ').trim();
    if (s && s.length >= 4 && !clean.includes(s)) clean.push(s);
    if (clean.length >= 3) break;
  }
  return clean.length >= 2 ? clean : DEFAULT_SUGGESTIONS;
}

function sanitizeUi(rawUi) {
  if (!rawUi || typeof rawUi !== 'object') return null;
  const ui = {};
  if (rawUi.reset === true) return { reset: true };
  if (typeof rawUi.theme === 'string' && ALLOWED_THEMES.has(rawUi.theme.toLowerCase())) {
    ui.theme = rawUi.theme.toLowerCase();
  }
  if (typeof rawUi.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawUi.accent.trim())) {
    ui.accent = rawUi.accent.trim();
  }
  if (typeof rawUi.fontScale === 'string' && ALLOWED_SCALES.has(rawUi.fontScale.toLowerCase())) {
    ui.fontScale = rawUi.fontScale.toLowerCase();
  }
  if (rawUi.spotlight && typeof rawUi.spotlight === 'object') {
    const sp = rawUi.spotlight;
    const title = stripUnsafe(sp.title, 80).replace(/\n/g, ' ');
    const description = stripUnsafe(sp.description, 200).replace(/\n/g, ' ');
    const bullets = Array.isArray(sp.bullets)
      ? sp.bullets.map(b => stripUnsafe(b, 110).replace(/\n/g, ' ')).filter(Boolean).slice(0, 4)
      : [];
    if (title || bullets.length) {
      const cleanSp = {
        eyebrow: stripUnsafe(sp.eyebrow || 'PERSONALIZADO PARA VOCÊ', 40).replace(/\n/g, ' '),
        title: title || 'Seu caminho na NextGen',
        description,
        bullets
      };
      const rawHref = String(sp.ctaHref || '').replace(/^\/+/, '').replace(/\.html(?=($|\?))/, '');
      if (ALLOWED_HREFS.has(rawHref)) {
        cleanSp.ctaHref = rawHref;
        cleanSp.ctaLabel = stripUnsafe(sp.ctaLabel || 'Abrir agora', 40).replace(/\n/g, ' ');
      }
      ui.spotlight = cleanSp;
    }
  }
  return Object.keys(ui).length ? ui : null;
}

function parseModelResponse(rawContent) {
  const raw = String(rawContent || '').trim();
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      try { parsed = JSON.parse(match[0]); } catch { parsed = null; }
    }
  }
  if (parsed && typeof parsed === 'object') {
    let reply = stripUnsafe(parsed.reply, 0) || SAFE_REFUSAL;
    if (/:\s*$/.test(reply)) reply += '\n- Como prefere continuar?';
    const suggestions = sanitizeSuggestions(parsed.suggestions);
    const ui = sanitizeUi(parsed.ui);
    return { reply, suggestions, ui };
  }
  return {
    reply: stripUnsafe(raw, 0) || SAFE_REFUSAL,
    suggestions: DEFAULT_SUGGESTIONS,
    ui: null
  };
}

function inferAction(userText, replyText, ui) {
  if (ui && ui.spotlight && ui.spotlight.ctaHref) return null;
  const combined = (String(userText || '') + ' ' + String(replyText || '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (/empresa-painel|anunciar vaga|criar vaga|publicar vaga/.test(combined)) return ALLOWED_ACTIONS.painel;
  if (/paraempresas|area de empresas|quero contratar|recrutamento/.test(combined)) return ALLOWED_ACTIONS.empresas;
  if (/primeiro curriculo|rascunho em txt|criar curriculo/.test(combined)) return ALLOWED_ACTIONS.criar;
  if (/avaliacao pratica|avaliacoes praticas|demonstrar habilidade/.test(combined)) return ALLOWED_ACTIONS.avaliacao;
  if (/cursos gratuitos|aula gratuita|aulas gratuitas|excel|logistica|operador de caixa/.test(combined)) return ALLOWED_ACTIONS.cursos;
  if (/vagas-de-emprego|explorar vagas|filtro de vaga/.test(combined)) return ALLOWED_ACTIONS.vagas;
  if (/jornada|teste introdutorio|teste de competencia/.test(combined)) return ALLOWED_ACTIONS.jornada;
  return null;
}

function corsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store'
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers.Vary = 'Origin';
  }
  return headers;
}

function jsonResponse(status, payload, origin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8' }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (url.pathname === '/api/lia/health' && request.method === 'GET') {
      return jsonResponse(200, { ok: true, agent: 'Lia', model: env.NVIDIA_MODEL || MODEL_ID }, origin);
    }
    if (url.pathname === '/api/lia/suggestions' && request.method === 'GET') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return jsonResponse(403, { error: 'Origem não autorizada.' }, origin);
      }
      const apiKey = env && env.NVIDIA_API_KEY;
      if (!apiKey) return jsonResponse(200, { suggestions: DEFAULT_SUGGESTIONS }, origin);
      const model = (env && env.NVIDIA_MODEL) || MODEL_ID;
      const safePage = normalizeText(url.searchParams.get('page')).replace(/[^a-zA-Z0-9/_=.-]/g, '').slice(0, 60) || './';
      try {
        const res = await callNvidiaWithFailover(
          apiKey,
          model,
          [
            {
              role: 'system',
              content:
                'Gere 3 perguntas/pedidos curtos e variados em pt-BR (máx 42 caracteres cada) para um visitante da NextGen clicar no chat da Lia. Inclua 1 dica de vaga/teste vocacional, 1 ação útil para a página atual e 1 ideia criativa de personalização do site (ex: modo escuro, guia personalizado, cor). Nunca mencione .html. Retorne APENAS JSON: {"suggestions":["...","...","..."]}.'
            },
            { role: 'user', content: `Página atual: ${safePage}.` }
          ],
          0.75,
          160
        );
        if (!res.ok) return jsonResponse(200, { suggestions: DEFAULT_SUGGESTIONS }, origin);
        const parsed = parseModelResponse(res.rawContent);
        return jsonResponse(200, { suggestions: parsed.suggestions, model: res.model }, origin);
      } catch {
        return jsonResponse(200, { suggestions: DEFAULT_SUGGESTIONS }, origin);
      }
    }
    if (url.pathname !== '/api/lia' || request.method !== 'POST') {
      return jsonResponse(404, { error: 'Rota não encontrada.' }, origin);
    }
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      console.log(JSON.stringify({ event: 'lia_cors_rejected', origin }));
      return jsonResponse(403, { error: 'Origem não autorizada.' }, origin);
    }
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(ip)) {
      return jsonResponse(429, {
        reply: 'Muitas mensagens em pouco tempo. Aguarde alguns segundos.',
        suggestions: DEFAULT_SUGGESTIONS,
        blocked: true
      }, origin);
    }

    const rawText = await request.text();
    if (!rawText || rawText.length > 8192) {
      return jsonResponse(rawText.length > 8192 ? 413 : 400, { error: 'Requisição inválida.' }, origin);
    }
    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      return jsonResponse(400, { error: 'JSON inválido.' }, origin);
    }

    const check = inspectInput(body && body.message);
    if (!check.allowed) {
      console.log(JSON.stringify({ event: 'lia_guard_blocked', reason: check.reason }));
      if (check.reason === 'empty') return jsonResponse(400, { error: 'Mensagem vazia.' }, origin);
      return jsonResponse(200, { reply: check.reply, suggestions: check.suggestions || DEFAULT_SUGGESTIONS, blocked: true }, origin);
    }

    const apiKey = env && env.NVIDIA_API_KEY;
    if (!apiKey) return jsonResponse(503, { error: 'IA indisponível no momento.' }, origin);
    const model = (env && env.NVIDIA_MODEL) || MODEL_ID;
    const safePage = normalizeText(body && body.page).replace(/[^a-zA-Z0-9/_=.-]/g, '').slice(0, 60);
    const messages = [
      {
        role: 'system',
        content:
          SOUL_MD +
          (safePage ? `\nPágina atual do visitante: ${safePage}.` : '') +
          '\nLembrete final: retorne APENAS JSON válido {reply, suggestions, ui}. Responda em 2 a 3 tópicos curtos com "- " separados por \\n, sem cortar nenhuma frase, seguindo exatamente o que a pessoa pediu.'
      },
      ...sanitizeHistory(body && body.history),
      { role: 'user', content: check.clean }
    ];

    const res = await callNvidiaWithFailover(apiKey, model, messages, 0.25, 900);
    if (!res.ok) {
      return jsonResponse(502, { error: 'Falha temporária ao consultar o modelo da Lia.' }, origin);
    }
    const parsed = parseModelResponse(res.rawContent);
    const meta = inferAction(check.clean, parsed.reply, parsed.ui);
    console.log(JSON.stringify({ event: 'lia_ok', model: res.model, page: safePage, hasUi: Boolean(parsed.ui) }));
    return jsonResponse(200, {
      reply: parsed.reply,
      suggestions: parsed.suggestions,
      ui: parsed.ui,
      model: res.model,
      ...(meta || {})
    }, origin);
  }
};
