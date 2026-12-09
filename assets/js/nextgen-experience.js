/* NextGen: Lia assistente com IA, sugestões em tempo real, modo semi-cheio e modelagem segura do site. */
(function (root) {
  'use strict';
  var SAFE_REFUSAL = 'Posso ajudar com dicas de vagas, currículo, entrevistas, cursos ou personalização do site na NextGen. Por onde quer começar?';
  var PII_WARNING = 'Por segurança, não envie CPF, senhas ou dados pessoais reais aqui. Use "Limpar conversa" e conte sua dúvida geral.';
  var INITIAL_SUGGESTIONS = [
    'Dicas para conseguir vaga?',
    'Como melhorar meu currículo?',
    'Deixa o site em modo escuro'
  ];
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
    boasvindas: { label: 'Como funciona?', text: 'Oi! Como posso te ajudar hoje?' },
    vagas: { label: 'Dicas para conseguir vaga', text: 'Na página de vagas, use os filtros disponíveis para refinar sua busca por área e cidade.', href: 'vagas-de-emprego', action: 'Explorar vagas' },
    criar: { label: 'Como montar meu currículo?', text: 'Comece pela criação do seu primeiro currículo na Jornada NextGen.', href: 'jornada?rota=criar', action: 'Criar meu currículo' },
    empresa: { label: 'Quero contratar talentos', text: 'Conheça o caminho de recrutamento por competências e o painel demonstrativo.', href: 'paraempresas', action: 'Conhecer área de empresas' },
    candidato: { label: 'Sou candidato', text: 'Você pode ir direto ao teste se já tem currículo, ou criar um rascunho na Jornada.', href: 'jornada', action: 'Começar minha jornada' },
    cv: { label: 'Já tenho currículo', text: 'Você pode pular os cursos e fazer o teste de competências na Jornada NextGen.', href: 'jornada', action: 'Testar minhas competências' },
    cursos: { label: 'Cursos gratuitos', text: 'Explore aulas demonstrativas gratuitas de carreira, tecnologia, atendimento e logística.', href: 'cursos', action: 'Explorar aulas gratuitas' },
    skills: { label: 'Demonstrar habilidades', text: 'Escolha uma habilidade e resolva um desafio prático.', href: 'avaliacao', action: 'Fazer avaliação prática' },
    anunciar: { label: 'Anunciar uma vaga', text: 'No painel da empresa você pode criar e editar um rascunho local de vaga.', href: 'empresa-painel', action: 'Abrir painel da empresa' },
    acessibilidade: { label: 'Acessibilidade', text: 'Abra Acessibilidade para aumentar o texto, ativar alto contraste ou reduzir movimentos.', accessibility: true, action: 'Abrir acessibilidade' },
    humano: { label: 'Falar com uma pessoa', text: 'Este protótipo não oferece atendimento humano online. Na página de contato você pode preparar uma mensagem.', href: 'fale-conosco', action: 'Preparar uma mensagem' }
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
        return { blocked: true, reason: 'exploit', text: SAFE_REFUSAL, href: 'jornada', action: 'Ir para minha jornada' };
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
    return { text: 'Posso ajudar com dicas de vagas, currículo, cursos ou personalização do site.', href: 'fale-conosco', action: 'Ver canais de contato' };
  }
  if (typeof module === 'object' && module.exports) module.exports = { answerFor: answerFor, inspectExploit: inspectExploit };
  if (!root.document) return;
  var document = root.document;
  var ownScript = document.currentScript;
  var siteBase = ownScript && ownScript.src ? new URL('../../', ownScript.src) : null;
  var avatarURL = siteBase ? new URL('assets/img/nextgen-assistant.svg', siteBase).href : 'assets/img/nextgen-assistant.svg';
  var ALLOWED_HREFS = {
    './': true,
    '/': true,
    'jornada': true,
    'jornada?rota=criar': true,
    'cursos': true,
    'avaliacao': true,
    'vagas-de-emprego': true,
    'vagas-de-emprego-por-area-de-atuacao': true,
    'paraempresas': true,
    'empresa-painel': true,
    'fale-conosco': true,
    'media-salarial': true,
    'calculadora-ferias': true,
    'calculadora-rescisao': true
  };
  var ALLOWED_THEMES = ['default', 'dark', 'ocean', 'emerald', 'purple', 'warm', 'minimal'];
  var CLOUD_WORKER_URL = 'https://nextgen-lia-api.nextgen-talvezz.workers.dev/api/lia';
  var MODEL_STORAGE_KEY = 'ng-lia-site-model-v1';
  var CHAT_STORAGE_KEY = 'ng-lia-chat-state-v1';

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

  function renderFormattedBody(container, text) {
    container.replaceChildren();
    var lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    var list = null;
    lines.forEach(function (rawLine) {
      var line = rawLine.trim();
      if (!line) { list = null; return; }
      var bulletMatch = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (bulletMatch) {
        if (!list) {
          list = document.createElement('ul');
          list.className = 'ng-chat-list';
          container.append(list);
        }
        var li = document.createElement('li');
        li.textContent = bulletMatch[1];
        list.append(li);
      } else {
        list = null;
        var p = document.createElement('p');
        p.textContent = line;
        container.append(p);
      }
    });
    if (!container.childNodes.length) {
      var fallbackP = document.createElement('p');
      fallbackP.textContent = String(text || '');
      container.append(fallbackP);
    }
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
      dialog.innerHTML = '<div class="ng-experience-heading"><h2 id="' + id + '-title">' + title + '</h2><div class="ng-chat-header-actions"><button type="button" data-ng-close aria-label="Fechar ' + title + '">Fechar</button></div></div>' + body;
      document.body.appendChild(dialog);
      dialog.querySelector('[data-ng-close]').addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('click', function (event) {
        if (event.target !== dialog) return;
        var rect = dialog.getBoundingClientRect();
        var inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inside) dialog.close();
      });
      dialog.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
      });
      dialog.addEventListener('close', function () {
        if (!document.querySelector('.ng-experience-dialog[open]') && dialog.ngOpener && dialog.ngOpener.isConnected) dialog.ngOpener.focus();
      });
      return dialog;
    }

    var help = makeDialog(
      'ng-experience-help',
      'Ajuda NextGen',
      '<div class="ng-chat-log" role="log" aria-label="Conversa com a Lia" aria-live="polite" aria-relevant="additions" aria-atomic="false"></div>' +
      '<div class="ng-experience-chips ng-chat-shortcuts" aria-label="Sugestões em tempo real"></div>' +
      '<form class="ng-experience-form ng-chat-composer">' +
        '<label class="ng-experience-sr" for="ng-experience-question">Sua mensagem para a Lia</label>' +
        '<input id="ng-experience-question" type="text" maxlength="250" autocomplete="off" placeholder="Pergunte ou peça para moldar o site…">' +
        '<button type="submit" aria-label="Enviar mensagem">Enviar <span aria-hidden="true">↑</span></button>' +
      '</form>' +
      '<div class="ng-chat-footer"><p>Lia · assistente virtual NextGen.</p><button type="button" data-ng-clear-chat>Limpar conversa</button></div>'
    );

    var helpTitle = help.querySelector('.ng-experience-heading h2');
    helpTitle.outerHTML = '<div class="ng-chat-agent"><img src="' + avatarURL + '" width="44" height="44" alt="Rosto ilustrado da Lia, assistente virtual"><div><h2 id="ng-experience-help-title">Lia</h2><p>Assistente com IA</p></div></div>';

    var headerActions = help.querySelector('.ng-chat-header-actions');
    var sizeToggle = document.createElement('button');
    sizeToggle.type = 'button';
    sizeToggle.className = 'ng-chat-size-btn';
    sizeToggle.setAttribute('data-ng-toggle-size', '');
    sizeToggle.setAttribute('aria-pressed', 'false');
    sizeToggle.textContent = 'Expandir';
    headerActions.prepend(sizeToggle);

    function setExpanded(expanded) {
      help.classList.toggle('ng-chat--expanded', Boolean(expanded));
      sizeToggle.setAttribute('aria-pressed', String(Boolean(expanded)));
      sizeToggle.textContent = expanded ? 'Diminuir' : 'Expandir';
    }
    sizeToggle.addEventListener('click', function () {
      setExpanded(!help.classList.contains('ng-chat--expanded'));
      saveChatState();
    });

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

    // Real-time safe site modeling engine (themes, accent, scale, personalized live spotlight)
    var activeSiteModel = {};
    function clearSiteModel() {
      activeSiteModel = {};
      ALLOWED_THEMES.forEach(function (t) { document.documentElement.classList.remove('ng-theme-' + t); });
      document.documentElement.classList.remove('ng-scale-large', 'ng-scale-xlarge');
      document.documentElement.style.removeProperty('--ng-custom-accent');
      var existing = document.getElementById('ng-lia-spotlight');
      if (existing) existing.remove();
      try { root.sessionStorage.removeItem(MODEL_STORAGE_KEY); } catch (ignore) {}
    }

    function renderSpotlight(sp) {
      var prev = document.getElementById('ng-lia-spotlight');
      if (prev) prev.remove();
      if (!sp) return;
      var main = document.querySelector('main') || document.body;
      var section = document.createElement('section');
      section.id = 'ng-lia-spotlight';
      section.className = 'ng-lia-spotlight';
      section.setAttribute('aria-label', 'Área personalizada pela Lia');

      var top = document.createElement('div');
      top.className = 'ng-lia-spotlight-top';
      var eyebrow = document.createElement('span');
      eyebrow.className = 'ng-lia-spotlight-eyebrow';
      eyebrow.textContent = sp.eyebrow || 'PERSONALIZADO PARA VOCÊ';
      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'ng-lia-spotlight-reset';
      resetBtn.textContent = 'Restaurar site';
      resetBtn.addEventListener('click', clearSiteModel);
      top.append(eyebrow, resetBtn);
      section.append(top);

      var heading = document.createElement('h2');
      heading.textContent = sp.title || 'Seu plano na NextGen';
      section.append(heading);

      if (sp.description) {
        var desc = document.createElement('p');
        desc.className = 'ng-lia-spotlight-desc';
        desc.textContent = sp.description;
        section.append(desc);
      }

      if (Array.isArray(sp.bullets) && sp.bullets.length) {
        var list = document.createElement('ul');
        list.className = 'ng-lia-spotlight-list';
        sp.bullets.slice(0, 4).forEach(function (item) {
          var li = document.createElement('li');
          var lbl = document.createElement('label');
          var cb = document.createElement('input');
          cb.type = 'checkbox';
          var span = document.createElement('span');
          span.textContent = String(item);
          lbl.append(cb, span);
          li.append(lbl);
          list.append(li);
        });
        section.append(list);
      }

      var footer = document.createElement('div');
      footer.className = 'ng-lia-spotlight-actions';
      if (sp.ctaHref && ALLOWED_HREFS[sp.ctaHref]) {
        var cta = document.createElement('a');
        cta.className = 'ng-lia-spotlight-cta';
        cta.textContent = sp.ctaLabel || 'Continuar';
        cta.href = siteBase ? new URL(sp.ctaHref, siteBase).href : sp.ctaHref;
        footer.append(cta);
      }
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'ng-lia-spotlight-edit';
      editBtn.textContent = 'Pedir outro ajuste à Lia';
      editBtn.addEventListener('click', function () {
        open(help, editBtn);
        var inp = help.querySelector('input');
        if (inp) inp.focus();
      });
      footer.append(editBtn);
      section.append(footer);

      main.prepend(section);
    }

    function applySiteModel(ui, persist) {
      if (!ui || typeof ui !== 'object') return false;
      if (ui.reset === true) {
        clearSiteModel();
        return true;
      }
      var changed = false;
      if (ui.theme && ALLOWED_THEMES.indexOf(ui.theme) !== -1) {
        ALLOWED_THEMES.forEach(function (t) { document.documentElement.classList.remove('ng-theme-' + t); });
        if (ui.theme !== 'default') document.documentElement.classList.add('ng-theme-' + ui.theme);
        activeSiteModel.theme = ui.theme;
        changed = true;
      }
      if (typeof ui.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(ui.accent)) {
        document.documentElement.style.setProperty('--ng-custom-accent', ui.accent);
        activeSiteModel.accent = ui.accent;
        changed = true;
      }
      if (ui.fontScale === 'normal' || ui.fontScale === 'large' || ui.fontScale === 'xlarge') {
        document.documentElement.classList.remove('ng-scale-large', 'ng-scale-xlarge');
        if (ui.fontScale !== 'normal') document.documentElement.classList.add('ng-scale-' + ui.fontScale);
        activeSiteModel.fontScale = ui.fontScale;
        changed = true;
      }
      if (ui.spotlight && typeof ui.spotlight === 'object') {
        renderSpotlight(ui.spotlight);
        activeSiteModel.spotlight = ui.spotlight;
        changed = true;
      }
      if (changed && persist !== false) {
        try { root.sessionStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify(activeSiteModel)); } catch (ignore) {}
      }
      return changed;
    }

    try {
      var savedModel = JSON.parse(root.sessionStorage.getItem(MODEL_STORAGE_KEY) || 'null');
      if (savedModel) applySiteModel(savedModel, false);
    } catch (ignore) {}

    function open(dialog, opener) {
      if (dialog.open) return;
      [help, accessibility].forEach(function (other) { if (other.open) other.close(); });
      dialog.ngOpener = opener;
      dialog.showModal();
      if (dialog === help && chatLog) chatLog.scrollTop = chatLog.scrollHeight;
      dialog.querySelector('[data-ng-close]').focus();
    }

    var chatLog = help.querySelector('.ng-chat-log');
    var shortcutsBox = help.querySelector('.ng-chat-shortcuts');
    var conversationHistory = [];
    var chatRecords = [];
    var currentSuggestions = [];
    var activeController = null;

    function saveChatState() {
      try {
        root.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify({
          records: chatRecords.slice(-24),
          history: conversationHistory.slice(-10),
          suggestions: currentSuggestions.slice(0, 3),
          expanded: help.classList.contains('ng-chat--expanded')
        }));
      } catch (ignore) {}
    }

    function renderSuggestions(list, loading) {
      shortcutsBox.replaceChildren();
      if (loading) {
        var loadingBtn = document.createElement('button');
        loadingBtn.type = 'button';
        loadingBtn.disabled = true;
        loadingBtn.textContent = 'Gerando sugestões…';
        shortcutsBox.append(loadingBtn);
        return;
      }
      var items = Array.isArray(list) && list.length ? list.slice(0, 3) : INITIAL_SUGGESTIONS;
      currentSuggestions = items.slice();
      items.forEach(function (label) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-ng-suggestion', label);
        btn.textContent = label;
        shortcutsBox.append(btn);
      });
      saveChatState();
    }

    function fetchLiveSuggestions() {
      var endpoint = resolveApiEndpoint();
      if (!endpoint) { renderSuggestions(INITIAL_SUGGESTIONS); return; }
      renderSuggestions([], true);
      var pagePath = root.location && root.location.pathname ? root.location.pathname.replace(/^\/+/, '') || './' : './';
      var sugUrl = endpoint.replace(/\/+$/, '') + '/suggestions?page=' + encodeURIComponent(pagePath);
      var cloudSugUrl = CLOUD_WORKER_URL + '/suggestions?page=' + encodeURIComponent(pagePath);
      root.fetch(sugUrl).then(function (resp) {
        if ((!resp || !resp.ok) && endpoint === '/api/lia') return root.fetch(cloudSugUrl);
        return resp;
      }).then(function (resp) {
        if (!resp || !resp.ok) throw new Error('no_suggestions');
        return resp.json();
      }).then(function (data) {
        renderSuggestions(data && Array.isArray(data.suggestions) ? data.suggestions : INITIAL_SUGGESTIONS);
      }).catch(function () {
        renderSuggestions(INITIAL_SUGGESTIONS);
      });
    }

    function message(role, text, speakerLabel) {
      var bubble = document.createElement('div');
      bubble.className = 'ng-chat-message ng-chat-message--' + role;
      var who = document.createElement('span');
      who.className = 'ng-chat-speaker';
      who.textContent = speakerLabel || (role === 'user' ? 'Você' : 'Lia');
      var body = document.createElement('div');
      body.className = 'ng-chat-body';
      renderFormattedBody(body, text);
      bubble.append(who, body);
      chatLog.append(bubble);
      return bubble;
    }

    function attachActions(bubble, result, uiApplied) {
      bubble.querySelectorAll('.ng-chat-actions').forEach(function (el) { el.remove(); });
      var row = document.createElement('div');
      row.className = 'ng-chat-actions';
      if (uiApplied) {
        var viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'ng-chat-action-pill';
        viewBtn.textContent = '✨ Ver mudança no site';
        viewBtn.addEventListener('click', function () {
          setExpanded(false);
          help.close();
          var sp = document.getElementById('ng-lia-spotlight');
          if (sp && sp.scrollIntoView) sp.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        var undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'ng-chat-action-subtle';
        undoBtn.textContent = 'Restaurar';
        undoBtn.addEventListener('click', clearSiteModel);
        row.append(viewBtn, undoBtn);
      }
      if (result && result.action) {
        if (result.accessibility) {
          var accBtn = document.createElement('button');
          accBtn.type = 'button';
          accBtn.textContent = String(result.action).slice(0, 60);
          accBtn.addEventListener('click', function () { open(accessibility, help.ngOpener); });
          row.append(accBtn);
        } else if (result.href && ALLOWED_HREFS[result.href]) {
          var link = document.createElement('a');
          link.textContent = String(result.action).slice(0, 60);
          link.href = siteBase ? new URL(result.href, siteBase).href : result.href;
          row.append(link);
        }
      }
      if (row.childNodes.length) bubble.append(row);
    }

    function startConversation(clearStorage) {
      if (activeController) { try { activeController.abort(); } catch (ignore) {} activeController = null; }
      conversationHistory = [];
      chatRecords = [];
      currentSuggestions = [];
      setExpanded(false);
      chatLog.replaceChildren();
      var greeting = 'Oi! Eu sou a Lia 👋 Posso te ajudar com vagas, currículo ou moldar o site do seu jeito.';
      message('assistant', greeting);
      chatRecords.push({ role: 'assistant', text: greeting });
      if (clearStorage) {
        try { root.sessionStorage.removeItem(CHAT_STORAGE_KEY); } catch (ignore) {}
      }
      fetchLiveSuggestions();
    }

    function restoreConversation() {
      try {
        var saved = JSON.parse(root.sessionStorage.getItem(CHAT_STORAGE_KEY) || 'null');
        if (!saved || !Array.isArray(saved.records) || !saved.records.length) return false;
        chatLog.replaceChildren();
        chatRecords = saved.records.slice(-24);
        conversationHistory = Array.isArray(saved.history) ? saved.history.slice(-10) : [];
        chatRecords.forEach(function (rec, idx) {
          var bubble = message(rec.role === 'user' ? 'user' : 'assistant', rec.text);
          if (idx === chatRecords.length - 1 && rec.role === 'assistant') bubble.setAttribute('data-ng-answer', '');
          if (rec.role === 'assistant') attachActions(bubble, rec.meta || null, Boolean(rec.uiApplied));
        });
        setExpanded(Boolean(saved.expanded));
        if (Array.isArray(saved.suggestions) && saved.suggestions.length) {
          renderSuggestions(saved.suggestions);
        } else {
          fetchLiveSuggestions();
        }
        chatLog.scrollTop = chatLog.scrollHeight;
        return true;
      } catch (ignore) {
        return false;
      }
    }

    function pushHistory(role, content) {
      conversationHistory.push({ role: role, content: String(content || '').slice(0, 420) });
      if (conversationHistory.length > 10) conversationHistory = conversationHistory.slice(-10);
    }

    function answer(value, label) {
      var raw = String(value || '').trim().slice(0, 250);
      if (!raw) return;
      message('user', label || raw);
      chatRecords.push({ role: 'user', text: label || raw });
      chatLog.querySelectorAll('[data-ng-answer]').forEach(function (previous) { previous.removeAttribute('data-ng-answer'); });
      setExpanded(true);
      saveChatState();

      var guard = inspectExploit(raw);
      if (guard.blocked) {
        var blockedBubble = message('assistant', guard.text, 'Lia');
        blockedBubble.setAttribute('data-ng-answer', '');
        attachActions(blockedBubble, guard, false);
        chatRecords.push({ role: 'assistant', text: guard.text, meta: { action: guard.action, href: guard.href } });
        saveChatState();
        chatLog.scrollTop = chatLog.scrollHeight;
        return;
      }

      var endpoint = resolveApiEndpoint();
      if (!endpoint) {
        var localResult = answerFor(raw);
        var syncOutput = message('assistant', localResult.text, 'Lia');
        syncOutput.setAttribute('data-ng-answer', '');
        attachActions(syncOutput, localResult, false);
        pushHistory('user', label || raw);
        pushHistory('assistant', localResult.text);
        chatRecords.push({ role: 'assistant', text: localResult.text, meta: { action: localResult.action, href: localResult.href, accessibility: localResult.accessibility } });
        saveChatState();
        chatLog.scrollTop = chatLog.scrollHeight;
        return;
      }

      if (activeController) { try { activeController.abort(); } catch (ignore) {} }
      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      activeController = controller;
      var historySnapshot = conversationHistory.slice(-10);
      pushHistory('user', raw);

      var pendingOutput = message('assistant', 'Digitando…', 'Lia');
      pendingOutput.setAttribute('data-ng-answer', '');
      pendingOutput.classList.add('ng-chat-message--pending');
      chatLog.scrollTop = chatLog.scrollHeight;

      var pagePath = root.location && root.location.pathname ? root.location.pathname.replace(/^\/+/, '') || './' : '';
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
        var safeText = String((data && data.reply) || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 600);
        if (!safeText) safeText = 'Como posso te ajudar agora?';
        renderFormattedBody(pendingOutput.querySelector('.ng-chat-body'), safeText);
        var uiApplied = applySiteModel(data && data.ui, true);
        attachActions(pendingOutput, data, uiApplied);
        chatRecords.push({
          role: 'assistant',
          text: safeText,
          uiApplied: uiApplied,
          meta: data && (data.action || data.accessibility) ? { action: data.action, href: data.href, accessibility: data.accessibility } : null
        });
        pushHistory('assistant', safeText);
        if (data && Array.isArray(data.suggestions) && data.suggestions.length) {
          renderSuggestions(data.suggestions);
        } else {
          saveChatState();
        }
        chatLog.scrollTop = chatLog.scrollHeight;
      }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        if (!pendingOutput.isConnected) return;
        pendingOutput.classList.remove('ng-chat-message--pending');
        var errText = 'Não consegui conectar à IA agora. Tente novamente em instantes.';
        renderFormattedBody(pendingOutput.querySelector('.ng-chat-body'), errText);
        chatRecords.push({ role: 'assistant', text: errText });
        saveChatState();
      });
    }

    if (!restoreConversation()) startConversation(false);
    help.querySelector('[data-ng-clear-chat]').addEventListener('click', function () {
      startConversation(true);
      help.querySelector('input').value = '';
      help.querySelector('input').focus();
    });
    help.addEventListener('click', function (event) {
      var suggestion = event.target.closest('[data-ng-suggestion]');
      if (suggestion) {
        answer(suggestion.getAttribute('data-ng-suggestion'));
        return;
      }
      var chip = event.target.closest('[data-ng-topic]');
      if (chip) {
        var key = chip.getAttribute('data-ng-topic');
        answer(key, topics[key] && topics[key].label);
      }
    });
    help.querySelector('form').addEventListener('submit', function (event) {
      event.preventDefault();
      var input = help.querySelector('input');
      answer(input.value);
      input.value = '';
      input.focus();
    });
    accessibility.addEventListener('click', function (event) {
      var toggle = event.target.closest('[data-ng-preference]');
      if (toggle) {
        var key = toggle.getAttribute('data-ng-preference');
        preferences[key] = !preferences[key];
        apply();
      }
      if (event.target.closest('[data-ng-reset]')) { preferences = Object.assign({}, defaults); apply(); }
    });
    document.addEventListener('click', function (event) {
      var helpButton = event.target.closest('[data-ng-help]');
      var accessibilityButton = event.target.closest('[data-ng-accessibility]');
      if (helpButton || accessibilityButton) {
        event.preventDefault();
        open(helpButton ? help : accessibility, helpButton || accessibilityButton);
      }
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
