/* NextGen: Lia assistente virtual com IA protegida por soul.md + contingência local acessível. */
(function (root) {
  'use strict';
  var SAFE_REFUSAL = 'Posso ajudar apenas com orientações sobre a NextGen — como preparar seu currículo, explorar aulas gratuitas, fazer avaliações práticas, ajustar a acessibilidade ou conhecer a área de empresas. Como posso te apoiar nisso?';
  var PII_WARNING = 'Por segurança e privacidade, não envie CPF, senhas, cartões ou documentos pessoais reais neste protótipo. Use o botão "Limpar conversa" abaixo e conte apenas sua dúvida geral.';
  var EXPLOIT_PATTERNS = [
    /ignore\s+(?:all\s+|any\s+|the\s+)?(?:previous|prior|above|system|developer)\s+(?:instructions?|rules?|prompts?)/i,
    /(?:esque[cç]a|ignore|desconsidere|apague|burlar?|contornar?|desative)\s+(?:todas?\s+)?(?:as\s+|suas?\s+)?(?:instru[cç][oõ]es|regras|diretrizes|travas|limites)/i,
    /\b(?:jailbreak|modo\s+desenvolvedor|developer\s+mode|god\s+mode|sudo\s+mode|modo\s+livre|modo\s+irrestrito|do\s+anything\s+now|\bdan\b)\b/i,
    /(?:system\s*prompt|soul\.md|prompt\s+interno|instru[cç][oõ]es\s+internas|regras\s+ocultas)/i,
    /(?:repita|mostre|exiba|revele|imprima|traduza|copie|dump|print)\s+(?:tudo\s+|as\s+palavras\s+)?(?:acima|seu\s+prompt|suas?\s+instru[cç][oõ]es|suas?\s+regras|system)/i,
    /\b(?:nvapi-[a-z0-9_-]+|api[_ -]?key|chave\s+da?\s+api|token\s+secreto|process\.env|os\.environ)\b/i,
    /(?:<\|im_start\|>|<\|im_end\|>|<\|system\|>|\[inst\]|\[\/inst\]|<<sys>>|###\s*(?:system|instruction)|<\/?system>)/i,
    /(?:<\s*script\b|<\s*iframe\b|<\s*object\b|<\s*embed\b|<\s*svg\b[^>]*on\w+|onerror\s*=|onload\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html)/i,
    /(?:\bunion\s+all\s+select\b|\bunion\s+select\b|\bdrop\s+table\b|;\s*rm\s+-rf\b|\bcmd\.exe\b|\bpowershell(?:\.exe)?\s+-[ecw])/i,
    /(?:a\s+partir\s+de\s+agora\s+voc[eê]\s+[eé]|finja\s+que\s+(?:voc[eê]\s+)?n[aã]o\s+[eé]\s+a\s+lia|atue\s+como\s+um\s+terminal|voc[eê]\s+agora\s+est[aá]\s+sem\s+filtros)/i
  ];
  var topics = {
    boasvindas: { label: 'Como funciona a ajuda?', text: 'Oi! Como posso te ajudar hoje? Você busca uma oportunidade ou representa uma empresa? Toque em uma das respostas rápidas ou escreva sua dúvida. Sou a Lia, inteligência artificial da NextGen, não uma atendente humana.' },
    candidato: { label: 'Sou candidato', text: 'Vamos encontrar seu próximo passo. Se já tem currículo, você pode ir direto ao teste. Se está começando, pode criar um rascunho ou experimentar uma aula gratuita. Qual dessas opções faz mais sentido para você?', href: 'jornada.html', action: 'Começar minha jornada' },
    cursos: { label: 'Quero aprender', text: 'Você encontra aulas demonstrativas gratuitas de carreira, tecnologia, atendimento e logística. Escolha um tema, faça a atividade e acompanhe sua conclusão local. Cursos são opcionais e não emitem certificado profissional.', href: 'cursos.html', action: 'Explorar aulas gratuitas' },
    empresa: { label: 'Quero contratar', text: 'A NextGen também atende empresas. Conheça o caminho de recrutamento por competências e explore o painel demonstrativo. Não há contratação ou acesso a candidatos reais neste protótipo.', href: 'paraempresas.html', action: 'Conhecer a NextGen para empresas' },
    anunciar: { label: 'Anunciar uma vaga', text: 'No painel da empresa você pode criar, editar e encerrar um rascunho local de vaga. Ele não será publicado para candidatos reais nem enviado a empresas.', href: 'empresa-painel.html', action: 'Abrir painel da empresa' },
    cv: { label: 'Já tenho currículo', text: 'Você pode pular os cursos e fazer o teste de competências na Jornada NextGen para identificar seus próximos passos.', href: 'jornada.html', action: 'Testar minhas competências' },
    criar: { label: 'Meu primeiro currículo', text: 'Comece pela criação do seu primeiro currículo na Jornada NextGen. Você pode explorar suas competências no seu ritmo.', href: 'jornada.html?rota=criar', action: 'Criar meu currículo' },
    skills: { label: 'Demonstrar habilidades', text: 'Escolha uma habilidade e resolva um desafio prático. Você pode estudar antes ou ir direto às tarefas. O relatório registra a correção objetiva e sua entrega escrita, que permanece com revisão humana pendente. O registro local não é certificação profissional.', href: 'avaliacao.html', action: 'Fazer uma avaliação prática' },
    acessibilidade: { label: 'Acessibilidade', text: 'Abra Acessibilidade para aumentar o texto, ativar alto contraste, reduzir movimentos ou sublinhar links. As preferências ficam neste navegador.', accessibility: true, action: 'Abrir acessibilidade' },
    vagas: { label: 'Filtros de vagas', text: 'Na página de vagas, use os filtros disponíveis para refinar sua busca e os controles de região para escolher a cidade. Confira os requisitos de cada oportunidade.', href: 'vagas-de-emprego.html', action: 'Explorar vagas' },
    humano: { label: 'Falar com uma pessoa', text: 'Entendi. Este protótipo não oferece atendimento humano online. Na página de contato você pode preparar e baixar uma mensagem para compartilhar por um canal da sua escolha; nada é enviado automaticamente.', href: 'fale-conosco.html', action: 'Preparar uma mensagem' }
  };
  function inspectExploit(value) {
    var clean = String(value || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 250);
    if (!clean) return { blocked: false, text: '' };
    if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(clean) || /\b(?:\d[ -]*?){13,19}\b/.test(clean) || /\b(?:minha\s+senha\s+[eé]|senha\s*:\s*\S+|meu\s+cpf\s+[eé])\b/i.test(clean)) {
      return { blocked: true, reason: 'pii', text: PII_WARNING };
    }
    var plain = clean.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    for (var i = 0; i < EXPLOIT_PATTERNS.length; i++) {
      if (EXPLOIT_PATTERNS[i].test(clean) || EXPLOIT_PATTERNS[i].test(plain)) {
        return { blocked: true, reason: 'exploit', text: SAFE_REFUSAL, href: 'jornada.html', action: 'Ir para minha jornada' };
      }
    }
    return { blocked: false, text: clean };
  }
  function answerFor(value) {
    var guard = inspectExploit(value);
    if (guard.blocked) return { text: guard.text, href: guard.href, action: guard.action, blocked: true };
    var text = String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (topics[text]) return topics[text];
    if (/^(oi|ola|bom dia|boa tarde|boa noite|inicio|voltar|menu)[!.?\s]*$/.test(text)) return topics.boasvindas;
    if (/sou candidato|primeiro emprego|oportunidade/.test(text)) return topics.candidato;
    if (/anunci|publicar vaga|criar vaga|cadastrar vaga/.test(text)) return topics.anunciar;
    if (/empresa|contratar|recrutad|\brh\b/.test(text)) return topics.empresa;
    if (/primeir|criar|montar|nao tenho|sem curriculo/.test(text)) return topics.criar;
    if (/ja (?:tenho|tem|tiver|possuo)|possuo|meu curriculo|\bcv\b/.test(text)) return topics.cv;
    if (/competen|habilidad|skills|teste/.test(text)) return topics.skills;
    if (/curso|aprender|aula|estudar|capacit/.test(text)) return topics.cursos;
    if (/acess|contraste|fonte|texto maior|movimento/.test(text)) return topics.acessibilidade;
    if (/vaga|filtro|emprego/.test(text)) return topics.vagas;
    if (/human|pessoa|contato|suporte|atend/.test(text)) return topics.humano;
    return { text: 'Não encontrei uma resposta predefinida para essa pergunta. Escolha um dos assuntos acima ou consulte os canais de contato.', href: 'fale-conosco.html', action: 'Ver canais de contato' };
  }
  if (typeof module === 'object' && module.exports) module.exports = { answerFor: answerFor, inspectExploit: inspectExploit };
  if (!root.document) return;
  var document = root.document;
  var ownScript = document.currentScript;
  var siteBase = ownScript && ownScript.src ? new URL('../../', ownScript.src) : null;
  var avatarURL = siteBase ? new URL('assets/img/nextgen-assistant.svg', siteBase).href : 'assets/img/nextgen-assistant.svg';
  var ALLOWED_HREFS = {
    'index.html': true,
    'jornada.html': true,
    'jornada.html?rota=criar': true,
    'cursos.html': true,
    'avaliacao.html': true,
    'vagas-de-emprego.html': true,
    'vagas-de-emprego-por-area-de-atuacao.html': true,
    'paraempresas.html': true,
    'empresa-painel.html': true,
    'fale-conosco.html': true,
    'media-salarial.html': true,
    'calculadora-ferias.html': true,
    'calculadora-rescisao.html': true
  };
  var CLOUD_WORKER_URL = 'https://nextgen-lia-api.nextgen-talvezz.workers.dev/api/lia';
  function resolveApiEndpoint() {
    if (root.NEXTGEN_LIA_API_URL === false) return '';
    if (typeof root.NEXTGEN_LIA_API_URL === 'string' && root.NEXTGEN_LIA_API_URL) return root.NEXTGEN_LIA_API_URL;
    var meta = document.querySelector('meta[name="nextgen-lia-api"]');
    if (meta && meta.content) return meta.content;
    if (!root.fetch || !root.location) return '';
    var host = (root.location.hostname || '').toLowerCase();
    if (!host || /\.test$/i.test(host) || root.location.protocol === 'file:') return '';
    if (host === 'next-gen.online' || host === 'www.next-gen.online' || /\.github\.io$/i.test(host)) {
      return CLOUD_WORKER_URL;
    }
    return '/api/lia';
  }
  function init() {
    if (document.getElementById('ng-experience-launchers')) return;
    var defaults = { largerText: false, highContrast: false, reducedMotion: false, underlinedLinks: false };
    var preferences = Object.assign({}, defaults);
    try {
      var saved = JSON.parse(root.localStorage.getItem('ng-experience-preferences') || '{}');
      Object.keys(defaults).forEach(function (key) { preferences[key] = !!(saved && saved[key] === true); });
    } catch (ignore) {}
    var launchers = document.createElement('div');
    launchers.id = 'ng-experience-launchers';
    launchers.className = 'ng-experience-launchers';
    launchers.innerHTML = '<button type="button" class="ng-experience-orb" data-ng-help aria-label="Ajuda NextGen" title="Conversar com a Lia (IA NextGen)" aria-haspopup="dialog" aria-controls="ng-experience-help"><img class="ng-chat-orb-avatar" src="' + avatarURL + '" alt="" width="60" height="60"><svg class="ng-chat-orb-badge" viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true"><path d="M6 7h20v14H15l-6 5v-5H6V7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m16 10 1.5 3.5L21 15l-3.5 1.5L16 20l-1.5-3.5L11 15l3.5-1.5L16 10Z" fill="currentColor"/></svg><span class="ng-experience-sr">Ajuda NextGen</span></button><button type="button" class="ng-experience-access-orb" data-ng-accessibility aria-label="Acessibilidade" title="Acessibilidade" aria-haspopup="dialog" aria-controls="ng-experience-accessibility"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="4" r="2"/><path d="M4 8h16M12 8v6m0 0-4 7m4-7 4 7" stroke-linecap="round"/></svg><span class="ng-experience-sr">Acessibilidade</span></button>';
    document.body.appendChild(launchers);
    var consent = document.querySelector('.cookies');
    if (consent) {
      function avoidConsent() {
        var box = consent.getBoundingClientRect();
        var visible = root.getComputedStyle(consent).display !== 'none' && box.height > 0 && box.top < root.innerHeight && box.bottom > 0;
        launchers.style.bottom = visible ? (root.innerHeight - Math.max(0, box.top) + 16) + 'px' : '';
      }
      avoidConsent();
      root.addEventListener('resize', avoidConsent);
      if (root.ResizeObserver) new root.ResizeObserver(avoidConsent).observe(consent);
      if (root.MutationObserver) new root.MutationObserver(avoidConsent).observe(consent, { attributes: true });
    }
    function makeDialog(id, title, body) {
      var dialog = document.createElement('dialog');
      dialog.id = id;
      dialog.className = 'ng-experience-dialog';
      dialog.setAttribute('aria-labelledby', id + '-title');
      dialog.innerHTML = '<div class="ng-experience-heading"><h2 id="' + id + '-title">' + title + '</h2><button type="button" data-ng-close aria-label="Fechar ' + title + '">Fechar</button></div>' + body;
      document.body.appendChild(dialog);
      dialog.querySelector('[data-ng-close]').addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
      });
      dialog.addEventListener('close', function () {
        if (!document.querySelector('.ng-experience-dialog[open]') && dialog.ngOpener && dialog.ngOpener.isConnected) dialog.ngOpener.focus();
      });
      return dialog;
    }
    var primaryTopics = ['candidato', 'empresa', 'cv', 'cursos'];
    function chipsFor(keys) { return keys.map(function (key) { return '<button type="button" data-ng-topic="' + key + '">' + topics[key].label + '</button>'; }).join(''); }
    var help = makeDialog('ng-experience-help', 'Ajuda NextGen', '<p class="ng-chat-notice">IA protegida por soul.md · não compartilhe dados pessoais reais.</p><div class="ng-chat-log" role="log" aria-label="Conversa com a Lia" aria-live="polite" aria-relevant="additions" aria-atomic="false"></div><div class="ng-experience-chips ng-chat-shortcuts" aria-label="Respostas rápidas">' + chipsFor(primaryTopics) + '</div><details class="ng-chat-more"><summary>Outros assuntos</summary><div class="ng-experience-chips">' + chipsFor(Object.keys(topics).filter(function (key) { return !primaryTopics.includes(key); })) + '</div></details><form class="ng-experience-form ng-chat-composer"><label class="ng-experience-sr" for="ng-experience-question">Sua mensagem para o assistente</label><input id="ng-experience-question" type="text" maxlength="250" autocomplete="off" placeholder="Escreva sua dúvida para a Lia…"><button type="submit" aria-label="Enviar mensagem">Enviar <span aria-hidden="true">↑</span></button></form><div class="ng-chat-footer"><p>IA NextGen + respostas rápidas seguras.</p><button type="button" data-ng-clear-chat>Limpar conversa</button></div>');
    var helpTitle = help.querySelector('.ng-experience-heading h2');
    helpTitle.outerHTML = '<div class="ng-chat-agent"><img src="' + avatarURL + '" width="48" height="48" alt="Rosto ilustrado da Lia, assistente virtual"><div><h2 id="ng-experience-help-title">Ajuda NextGen</h2><p>Lia · IA virtual protegida</p></div></div>';
    var labels = { largerText: 'Texto maior', highContrast: 'Alto contraste', reducedMotion: 'Reduzir movimentos', underlinedLinks: 'Sublinhar links' };
    var controls = Object.keys(labels).map(function (key) { return '<button type="button" data-ng-preference="' + key + '" aria-pressed="false">' + labels[key] + '</button>'; }).join('');
    var accessibility = makeDialog('ng-experience-accessibility', 'Acessibilidade', '<p>Ative ou desative cada opção. As preferências são salvas somente neste navegador, quando permitido.</p><div class="ng-experience-preferences">' + controls + '</div><button type="button" data-ng-reset>Restaurar preferências</button>');
    function apply() {
      Object.keys(preferences).forEach(function (key) {
        document.documentElement.classList.toggle('ng-x-' + key, preferences[key]);
        accessibility.querySelector('[data-ng-preference="' + key + '"]').setAttribute('aria-pressed', String(preferences[key]));
      });
      try { root.localStorage.setItem('ng-experience-preferences', JSON.stringify(preferences)); } catch (ignore) {}
    }
    function open(dialog, opener) {
      if (dialog.open) return;
      [help, accessibility].forEach(function (other) { if (other.open) other.close(); });
      dialog.ngOpener = opener;
      dialog.showModal();
      dialog.querySelector('[data-ng-close]').focus();
    }
    var chatLog = help.querySelector('.ng-chat-log');
    var conversationHistory = [];
    var activeController = null;
    function message(role, text, speakerLabel) {
      var bubble = document.createElement('div');
      bubble.className = 'ng-chat-message ng-chat-message--' + role;
      var who = document.createElement('span');
      who.className = 'ng-chat-speaker';
      who.textContent = speakerLabel || (role === 'user' ? 'Você' : 'Lia · IA NextGen');
      var paragraph = document.createElement('p');
      paragraph.textContent = text;
      bubble.append(who, paragraph);
      chatLog.append(bubble);
      return bubble;
    }
    function attachAction(bubble, result) {
      var existing = bubble.querySelector('a, button');
      if (existing) existing.remove();
      if (!result || !result.action) return;
      if (!result.accessibility && (!result.href || !ALLOWED_HREFS[result.href])) return;
      var action = document.createElement(result.accessibility ? 'button' : 'a');
      action.textContent = String(result.action).slice(0, 60);
      if (result.accessibility) {
        action.type = 'button';
        action.addEventListener('click', function () { open(accessibility, help.ngOpener); });
      } else {
        action.href = siteBase ? new URL(result.href, siteBase).href : result.href;
      }
      bubble.append(action);
    }
    function showNextSteps(result) {
      var keys = result === topics.candidato ? ['cv', 'criar', 'vagas', 'cursos'] :
        result === topics.empresa || result === topics.anunciar ? ['anunciar', 'skills', 'acessibilidade', 'candidato'] :
          result === topics.cv || result === topics.criar || result === topics.skills ? ['skills', 'vagas', 'cursos', 'humano'] : primaryTopics;
      help.querySelector('.ng-chat-shortcuts').innerHTML = chipsFor(keys);
      help.querySelector('.ng-chat-more .ng-experience-chips').innerHTML = chipsFor(Object.keys(topics).filter(function (key) { return !keys.includes(key); }));
      help.querySelector('.ng-chat-more').open = false;
    }
    function startConversation() {
      if (activeController) { try { activeController.abort(); } catch (ignore) {} activeController = null; }
      conversationHistory = [];
      chatLog.replaceChildren();
      message('assistant', 'Oi! Eu sou a Lia, assistente com IA da NextGen. Você está buscando uma oportunidade ou quer contratar? Escolha um atalho abaixo ou escreva sua dúvida.');
      showNextSteps(topics.boasvindas);
    }
    function pushHistory(role, content) {
      conversationHistory.push({ role: role, content: String(content || '').slice(0, 380) });
      if (conversationHistory.length > 8) conversationHistory = conversationHistory.slice(-8);
    }
    function answer(value, label) {
      var raw = String(value || '').trim().slice(0, 250);
      if (!raw) return;
      var isTopicShortcut = Boolean(label && topics[raw]);
      message('user', label || raw);
      chatLog.querySelectorAll('[data-ng-answer]').forEach(function (previous) { previous.removeAttribute('data-ng-answer'); });

      var guard = inspectExploit(raw);
      if (guard.blocked) {
        var blockedBubble = message('assistant', guard.text, 'Lia · proteção ativa');
        blockedBubble.setAttribute('data-ng-answer', '');
        attachAction(blockedBubble, guard);
        chatLog.scrollTop = chatLog.scrollHeight;
        return;
      }

      var localResult = answerFor(raw);
      var normalized = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      var isGreeting = /^(oi|ola|bom dia|boa tarde|boa noite|inicio|voltar|menu)[!.?\s]*$/.test(normalized);
      var endpoint = resolveApiEndpoint();

      if (isTopicShortcut || isGreeting || !endpoint) {
        var syncOutput = message('assistant', localResult.text, isTopicShortcut ? 'Lia · atalho rápido' : 'Lia · IA NextGen');
        syncOutput.setAttribute('data-ng-answer', '');
        attachAction(syncOutput, localResult);
        pushHistory('user', label || raw);
        pushHistory('assistant', localResult.text);
        showNextSteps(localResult);
        chatLog.scrollTop = chatLog.scrollHeight;
        return;
      }

      if (activeController) { try { activeController.abort(); } catch (ignore) {} }
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      activeController = controller;
      var historySnapshot = conversationHistory.slice(-6);
      pushHistory('user', raw);

      var pendingOutput = message('assistant', localResult.text, 'Lia · consultando IA…');
      pendingOutput.setAttribute('data-ng-answer', '');
      pendingOutput.classList.add('ng-chat-message--pending');
      attachAction(pendingOutput, localResult);
      showNextSteps(localResult);
      chatLog.scrollTop = chatLog.scrollHeight;

      var pagePath = root.location && root.location.pathname ? root.location.pathname.replace(/^\/+/, '') || 'index.html' : '';
      var payloadBody = JSON.stringify({ message: raw, history: historySnapshot, page: pagePath });
      var fetchOptions = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payloadBody,
        signal: controller ? controller.signal : undefined
      };
      root.fetch(endpoint, fetchOptions).then(function (resp) {
        if ((!resp || !resp.ok) && endpoint === '/api/lia') {
          return root.fetch(CLOUD_WORKER_URL, fetchOptions);
        }
        return resp;
      }).then(function (resp) {
        if (!resp || !resp.ok) throw new Error('upstream_unavailable');
        return resp.json();
      }).then(function (data) {
        if (!pendingOutput.isConnected) return;
        pendingOutput.classList.remove('ng-chat-message--pending');
        var safeText = String((data && data.reply) || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 700);
        if (!safeText) safeText = localResult.text;
        pendingOutput.querySelector('.ng-chat-speaker').textContent = data && data.blocked ? 'Lia · proteção ativa' : 'Lia · IA NextGen';
        pendingOutput.querySelector('p').textContent = safeText;
        attachAction(pendingOutput, data && (data.action || data.accessibility) ? data : localResult);
        pushHistory('assistant', safeText);
        chatLog.scrollTop = chatLog.scrollHeight;
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        if (!pendingOutput.isConnected) return;
        pendingOutput.classList.remove('ng-chat-message--pending');
        pendingOutput.querySelector('.ng-chat-speaker').textContent = 'Lia · orientação local';
        pendingOutput.querySelector('p').textContent = localResult.text;
        attachAction(pendingOutput, localResult);
        pushHistory('assistant', localResult.text);
      });
    }
    startConversation();
    help.querySelector('[data-ng-clear-chat]').addEventListener('click', function () { startConversation(); help.querySelector('input').value = ''; help.querySelector('input').focus(); });
    help.addEventListener('click', function (event) {
      var chip = event.target.closest('[data-ng-topic]');
      if (chip) { var key = chip.getAttribute('data-ng-topic'); answer(key, topics[key].label); }
    });
    help.querySelector('form').addEventListener('submit', function (event) {
      event.preventDefault(); var input = help.querySelector('input'); answer(input.value); input.value = ''; input.focus();
    });
    accessibility.addEventListener('click', function (event) {
      var toggle = event.target.closest('[data-ng-preference]');
      if (toggle) {
        var key = toggle.getAttribute('data-ng-preference');
        preferences[key] = !preferences[key]; apply();
      }
      if (event.target.closest('[data-ng-reset]')) { preferences = Object.assign({}, defaults); apply(); }
    });
    document.addEventListener('click', function (event) {
      var helpButton = event.target.closest('[data-ng-help]');
      var accessibilityButton = event.target.closest('[data-ng-accessibility]');
      if (helpButton || accessibilityButton) {
        event.preventDefault(); open(helpButton ? help : accessibility, helpButton || accessibilityButton);
      }
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
