/* Original listing data transcribed from the supplied static page. Not active ads.
   Areas are navigation categories assigned from titles, not employer requirements.
   PCD means only that the supplied listing included a PCD indication; no physical,
   communication or recruitment accommodation was described in that source. */
(function (root) {
  'use strict';
  const records = [
    ['10119109','Jovem Aprendiz — Administração','Padaria e Confeitaria Litoral','R$ 1.320,00 por mês','Niterói','RJ',true,'Administração','Presencial','Aprendiz'],
    ['30100101','Jovem Aprendiz — Atendimento ao Público','Supermercado Costa Azul','R$ 1.350,00 por mês','Maricá','RJ',true,'Atendimento e vendas','Presencial','Aprendiz'],
    ['10129790','Auxiliar Administrativo','Clínica Vida Plena','R$ 1.950,00 por mês','Niterói','RJ',true,'Administração','Híbrido','Efetivo/CLT'],
    ['30100102','Estágio em Suporte Técnico de TI','Inova Maricá Digital','R$ 1.650,00 por mês','Maricá','RJ',true,'Tecnologia','Híbrido','Estágio'],
    ['30100103','Auxiliar Administrativo (Vaga PCD)','Centro Médico Itaipuaçu','R$ 1.980,00 por mês','Maricá','RJ',true,'Administração','Presencial','Efetivo/CLT'],
    ['30100111','Estágio em Desenvolvimento Front-end','Baía Tech Soluções','R$ 1.800,00 por mês','Niterói','RJ',true,'Tecnologia','Híbrido','Estágio'],
    ['30100104','Assistente de Logística e Estoque','Distribuidora Lagos Sul','R$ 2.050,00 por mês','Maricá','RJ',true,'Logística','Presencial','Efetivo/CLT'],
    ['10150998','Atendente Comercial','Mercado Central de Niterói','R$ 1.800,00 por mês','Niterói','RJ',true,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['30100105','Recepcionista Bilíngue Júnior','Pousada Ponta Negra','R$ 2.100,00 por mês','Maricá','RJ',false,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['30100112','Assistente Financeiro Júnior (Vaga PCD)','Grupo Icaraí Saúde','R$ 2.150,00 por mês','Niterói','RJ',true,'Administração','Híbrido','Efetivo/CLT'],
    ['30100106','Jovem Aprendiz — Logística Portuária','Terminal Logístico Maricá','R$ 1.420,00 por mês','Maricá','RJ',true,'Logística','Presencial','Aprendiz'],
    ['30100113','Operador de Logística e Expedição','Niterói Express Cargas','R$ 2.020,00 por mês','Niterói','RJ',true,'Logística','Presencial','Efetivo/CLT'],
    ['30100107','Monitor de Informática e Inclusão','Espaço Educar Maricá','R$ 1.720,00 por mês','Maricá','RJ',true,'Educação','Presencial','Estágio'],
    ['13719513','Monitor de Capacitação de Jovens','Instituto Caminho Certo','R$ 1.620,00 por mês','Niterói','RJ',false,'Educação','Presencial','Estágio'],
    ['30100108','Vendedor Interno — Varejo','Ótica Visão Maricá','R$ 1.900,00 por mês','Maricá','RJ',true,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['30100114','Assistente de Suporte ao Cliente (PCD)','Conecta Niterói Telecom','R$ 1.940,00 por mês','Niterói','RJ',true,'Tecnologia','Híbrido','Efetivo/CLT'],
    ['30100109','Assistente de RH e Treinamento','Rede Maricá Serviços','R$ 2.180,00 por mês','Maricá','RJ',true,'Administração','Híbrido','Efetivo/CLT'],
    ['13720159','Jovem Aprendiz — Varejo','Shopping Litoral Plaza','R$ 1.260,00 por mês','Niterói','RJ',true,'Atendimento e vendas','Presencial','Aprendiz'],
    ['30100110','Técnico de Suporte Júnior','Maricá Fibra & Cloud','R$ 2.250,00 por mês','Maricá','RJ',true,'Tecnologia','Presencial','Efetivo/CLT'],
    ['30100115','Assistente de Marketing Digital','Agência Charitas Criativa','R$ 2.100,00 por mês','Niterói','RJ',false,'Atendimento e vendas','Híbrido','Efetivo/CLT'],
    ['13720154','Auxiliar Administrativo — Turno Tarde','Estacionamento Portão 10','R$ 1.850,00 por mês','Niterói','RJ',true,'Administração','Presencial','Efetivo/CLT'],
    ['13720173','Jovem Aprendiz — Atendimento','Café Panorama','R$ 1.230,00 por mês','Niterói','RJ',true,'Atendimento e vendas','Presencial','Aprendiz'],
    ['13720264','Assistente de Vendas','Ótica Visão Clara','R$ 2.100,00 por mês','Rio de Janeiro','RJ',false,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['4313516','Recepcionista','Colégio Horizontes','R$ 2.020,00 por mês','Rio de Janeiro','RJ',true,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['13720262','Operador de Caixa','Supermercado Atlântico','R$ 1.745,00 por mês','Rio de Janeiro','RJ',false,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['13720255','Motorista de Entrega — vaga PCD','Vivaz Distribuição','R$ 2.300,00 por mês','Rio de Janeiro','RJ',true,'Logística','Presencial','Efetivo/CLT'],
    ['13720204','Estágio em TI — Suporte','Tecnova Sistemas','R$ 1.500,00 por mês','Rio de Janeiro','RJ',true,'Tecnologia','Híbrido','Estágio'],
    ['13720169','Auxiliar de Logística','Distribuidora Ilha Verde','R$ 1.980,00 por mês','São Gonçalo','RJ',false,'Logística','Presencial','Efetivo/CLT'],
    ['13720157','Auxiliar de Loja','Loja Maré Azul','R$ 1.750,00 por mês','Rio de Janeiro','RJ',false,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['13720153','Assistente de Exposição','Casa & Cia Móveis','R$ 1.700,00 por mês','Rio de Janeiro','RJ',false,'Atendimento e vendas','Presencial','Efetivo/CLT'],
    ['20100101','Estágio em Desenvolvimento Web','Nuvem Paulista Tech','R$ 1.850,00 por mês','São Paulo','SP',true,'Tecnologia','Híbrido','Estágio'],
    ['20100102','Jovem Aprendiz — Administrativo','Grupo Paulista Log','R$ 1.380,00 por mês','São Paulo','SP',true,'Administração','Presencial','Aprendiz'],
    ['20100103','Auxiliar de Suporte em TI (Vaga PCD)','Inova Campinas Sistemas','R$ 2.250,00 por mês','Campinas','SP',true,'Tecnologia','Remoto','Efetivo/CLT'],
    ['20100104','Assistente Comercial','Minas Solar Energia','R$ 2.150,00 por mês','Belo Horizonte','MG',true,'Atendimento e vendas','Híbrido','Efetivo/CLT'],
    ['20100105','Auxiliar de Logística','Expresso Araucária','R$ 2.080,00 por mês','Curitiba','PR',true,'Logística','Presencial','Efetivo/CLT'],
    ['20100106','Jovem Aprendiz — Atendimento ao Cliente','Rede Atlântico Sul','R$ 1.320,00 por mês','Porto Alegre','RS',true,'Atendimento e vendas','Híbrido','Aprendiz'],
    ['20100107','Assistente Administrativo (Vaga PCD)','Baía Digital Serviços','R$ 2.050,00 por mês','Salvador','BA',true,'Administração','Híbrido','Efetivo/CLT'],
    ['20100108','Estágio em Análise de Dados','Planalto GovTech','R$ 1.900,00 por mês','Brasília','DF',true,'Tecnologia','Remoto','Estágio'],
    ['20100109','Atendente de Suporte ao Cliente','Porto Digital Connect','R$ 1.920,00 por mês','Recife','PE',true,'Atendimento e vendas','Remoto','Efetivo/CLT'],
    ['20100110','Auxiliar de Operações','Litoral Ceará Distribuidora','R$ 1.880,00 por mês','Fortaleza','CE',false,'Logística','Presencial','Efetivo/CLT'],
    ['20100111','Monitor de Inclusão Digital','Instituto Ilha Tech','R$ 1.750,00 por mês','Florianópolis','SC',true,'Educação','Híbrido','Estágio'],
    ['20100112','Assistente Financeiro Júnior','Cerrado Alimentos','R$ 2.200,00 por mês','Goiânia','GO',true,'Administração','Presencial','Efetivo/CLT'],
    ['20100113','Jovem Aprendiz — Logística','Amazônia Verde Cargas','R$ 1.350,00 por mês','Manaus','AM',true,'Logística','Presencial','Aprendiz'],
    ['20100114','Assistente de Atendimento (Vaga PCD)','Norte Conecta Serviços','R$ 1.890,00 por mês','Belém','PA',true,'Atendimento e vendas','Presencial','Efetivo/CLT']
  ];
  const jobs = records.map(([id,title,company,salary,city,state,pcd,area,workplace,employment]) => ({id,title,company,salary,city,state,pcd,area,workplace,employment,accessibility:'Acessibilidade não informada'}));
  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  }
  function filterJobs(list, filters = {}) {
    const q = normalize(filters.q);
    const city = normalize(filters.cidade || filters.city);
    const state = normalize(filters.estado || filters.state);
    const area = normalize(filters.area);
    return list.filter(job =>
      (!q || q.split(/\s+/).every(word => normalize(job.title + ' ' + job.company + ' ' + job.employment).includes(word))) &&
      (!city || normalize(job.city).includes(city)) &&
      (!state || normalize(job.state) === state || (state === 'rio de janeiro' && job.state === 'RJ')) &&
      (!area || normalize(job.area).includes(area)) &&
      (!filters.pcd || job.pcd) &&
      (!filters.accessible || job.accessibilityConfirmed === true) &&
      (!filters.savedOnly || (Array.isArray(filters.saved) && filters.saved.includes(job.id)))
    );
  }
  const api = { jobs, filterJobs };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (!root.document) return;
  const document = root.document;
  const scriptURL = document.currentScript && document.currentScript.src;
  const siteBase = scriptURL ? new URL('../../', scriptURL) : null;
  function init() {
    const form = document.getElementById('job-filters');
    if (!form) return;
    const list = document.getElementById('job-list');
    const savedFilter = document.getElementById('saved-filter');
    const storageKey = 'ng-saved-jobs';
    let saved = [];
    let savedOnly = false;
    let storageAvailable = true;
    try {
      const stored = JSON.parse(root.localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) saved = [...new Set(stored.filter(id => typeof id === 'string' && jobs.some(job => job.id === id)))];
    } catch (ignore) { storageAvailable = false; }
    function toggleSaved(job) {
      const removing = saved.includes(job.id);
      saved = removing ? saved.filter(id => id !== job.id) : [...saved, job.id];
      try { root.localStorage.setItem(storageKey, JSON.stringify(saved)); storageAvailable = true; }
      catch (ignore) { storageAvailable = false; }
      render();
      const nextFocus = list.querySelector('[data-job-card="' + job.id + '"] .jobs-card-save') || savedFilter;
      nextFocus.focus();
      document.getElementById('jobs-status').textContent = (removing ? 'Vaga removida das salvas. ' : 'Vaga salva nos seus favoritos. ') + (storageAvailable ? 'Você pode consultar suas vagas salvas sempre que voltar.' : 'Suas vagas salvas ficam disponíveis nesta sessão.');
    }
    savedFilter.addEventListener('click', () => { savedOnly = !savedOnly; render(); });
    const fields = { q: form.elements.q, cidade: form.elements.cidade, estado: form.elements.estado, area: form.elements.area, pcd: form.elements.pcd };
    function selectValue(field, value) {
      if (value && !Array.from(field.options).some(option => option.value === value)) {
        field.add(new Option(value, value));
      }
      field.value = value || '';
    }
    function readQuery() {
      const params = new URLSearchParams(root.location.search);
      fields.q.value = params.get('q') || '';
      let city = params.get('cidade') ?? params.get('city') ?? params.get('local') ?? form.dataset.defaultCity ?? '';
      let state = params.get('estado') ?? params.get('state') ?? form.dataset.defaultState ?? '';
      const combined = city.match(/^(.+?)\s*[,\/-]\s*([a-z]{2})\s*$/i);
      if (combined) { city = combined[1].trim(); state = state || combined[2].toUpperCase(); }
      else if (/^[a-z]{2}$/i.test(city)) { state = state || city.toUpperCase(); city = ''; }
      fields.cidade.value = city;
      selectValue(fields.estado, state);
      selectValue(fields.area, params.get('area') || '');
      fields.pcd.checked = ['1', 'true'].includes(params.get('pcd'));
    }
    function filters() {
      return { q:fields.q.value, cidade:fields.cidade.value, estado:fields.estado.value, area:fields.area.value, pcd:fields.pcd.checked };
    }
    function updateQuery() {
      const params = new URLSearchParams();
      Object.entries(filters()).forEach(([key,value]) => { if (value) params.set(key, value === true ? '1' : value); });
      try { root.history.replaceState(null, '', root.location.pathname + (params.size ? '?' + params : '') + root.location.hash); } catch (ignore) {}
    }
    function el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    const dialog = document.getElementById('job-details');
    let dialogOpener;
    document.getElementById('job-dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { if (dialogOpener && dialogOpener.isConnected) dialogOpener.focus(); });
    function openDetails(job, opener) {
      dialogOpener = opener;
      document.getElementById('job-dialog-title').textContent = job.title;
      document.getElementById('job-dialog-company').textContent = job.company;
      const facts = document.getElementById('job-dialog-facts');
      facts.replaceChildren();
      [['Local', job.city + '/' + job.state],['Remuneração',job.salary],['Formato',job.workplace],['Vínculo',job.employment],['Área',job.area]].forEach(([label,value]) => {
        const group = el('div'); group.append(el('dt','',label),el('dd','',value)); facts.append(group);
      });
      document.getElementById('job-dialog-pcd').textContent = job.pcd ? 'O anúncio original contém indicação PCD. Essa indicação não confirma adaptações nem compatibilidade individual.' : 'O anúncio original não informa indicação PCD. Isso não permite concluir se a vaga aceita ou não pessoas com deficiência.';
      const query = new URLSearchParams({ vaga:job.id, cargo:job.title, area:job.area, origem:'vagas' });
      document.getElementById('job-dialog-prepare').href = (siteBase ? new URL('jornada', siteBase).href : 'jornada') + '?' + query;
      dialog.showModal();
      document.getElementById('job-dialog-close').focus();
    }
    function card(job) {
      const article = el('article','jobs-card');
      article.dataset.jobCard = job.id;
      const top = el('div','jobs-card-top');
      const heading = el('div');
      heading.append(el('p','jobs-card-category',job.employment + ' · ' + job.area), el('h3','',job.title), el('p','jobs-card-company',job.company));
      const save = el('button','jobs-card-save');
      save.type = 'button';
      const isSaved = saved.includes(job.id);
      save.setAttribute('aria-pressed', String(isSaved));
      save.setAttribute('aria-label', isSaved ? 'Remover ' + job.title + ' das salvas' : 'Salvar ' + job.title);
      save.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
      save.addEventListener('click', () => toggleSaved(job));
      top.append(heading, save);
      const facts = el('p','jobs-card-facts');
      [job.city + '/' + job.state, job.workplace].forEach(text => facts.append(el('span','',text)));
      const bottom = el('div','jobs-card-bottom');
      bottom.append(el('p','jobs-salary',job.salary));
      const detail = el('button','jobs-card-detail','Ver detalhes');
      detail.type = 'button';
      detail.append(el('span','','↗'));
      detail.lastChild.setAttribute('aria-hidden','true');
      detail.addEventListener('click', () => openDetails(job, detail));
      bottom.append(detail);
      const accessibility = el('p','jobs-accessibility');
      if (job.pcd) accessibility.append(el('span','jobs-pcd','Indicação PCD no original'));
      accessibility.append(el('span','',job.accessibility));
      article.append(top, facts, bottom, accessibility);
      return article;
    }
    const filtersAside = form.closest('.jobs-filters');
    let mobileToggle = null;
    if (filtersAside) {
      filtersAside.dataset.mobileCollapsed = 'true';
      const heading = filtersAside.querySelector('.jobs-filter-heading');
      if (heading && !document.getElementById('toggle-mobile-filters')) {
        mobileToggle = el('button', 'jobs-mobile-filter-toggle', 'Filtros');
        mobileToggle.type = 'button';
        mobileToggle.id = 'toggle-mobile-filters';
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.setAttribute('aria-controls', 'job-filters');
        mobileToggle.addEventListener('click', () => {
          const collapsed = filtersAside.dataset.mobileCollapsed === 'true';
          filtersAside.dataset.mobileCollapsed = collapsed ? 'false' : 'true';
          mobileToggle.setAttribute('aria-expanded', String(collapsed));
        });
        heading.insertBefore(mobileToggle, heading.querySelector('#clear-filters'));
      }
    }
    // App-style quick filter chips (City, Area, State, PCD) synced with the form
    const resultsSection = list.closest('.jobs-results');
    const quickBar = el('div', 'jobs-quick-filters');
    quickBar.setAttribute('aria-label', 'Filtros rápidos por cidade, área e estado');
    const cityChips = [
      { label: 'Todas', value: '' },
      { label: 'Niterói', value: 'Niterói', state: 'RJ' },
      { label: 'Maricá', value: 'Maricá', state: 'RJ' },
      { label: 'Rio de Janeiro', value: 'Rio de Janeiro', state: 'RJ' },
      { label: 'São Gonçalo', value: 'São Gonçalo', state: 'RJ' },
      { label: 'São Paulo', value: 'São Paulo', state: 'SP' },
      { label: 'Belo Horizonte', value: 'Belo Horizonte', state: 'MG' },
      { label: 'Curitiba', value: 'Curitiba', state: 'PR' },
      { label: 'Salvador', value: 'Salvador', state: 'BA' },
      { label: 'Brasília', value: 'Brasília', state: 'DF' }
    ];
    const areaChips = [
      { label: 'Todas áreas', value: '' },
      { label: 'Administração', value: 'Administração' },
      { label: 'Atendimento e vendas', value: 'Atendimento e vendas' },
      { label: 'Tecnologia', value: 'Tecnologia' },
      { label: 'Logística', value: 'Logística' },
      { label: 'Educação', value: 'Educação' }
    ];
    const stateChips = [
      { label: 'Todo Brasil', value: '' },
      { label: 'RJ', value: 'RJ' },
      { label: 'SP', value: 'SP' },
      { label: 'MG', value: 'MG' },
      { label: 'PR', value: 'PR' },
      { label: 'BA', value: 'BA' },
      { label: 'RS', value: 'RS' },
      { label: 'PE', value: 'PE' },
      { label: 'DF', value: 'DF' }
    ];
    function makeChipRow(titleText, items, onPick) {
      const wrap = el('div', 'jobs-chip-group');
      const lbl = el('span', 'jobs-chip-label', titleText);
      const track = el('div', 'jobs-chip-row');
      items.forEach(item => {
        const b = el('button', 'jobs-chip', item.label);
        b.type = 'button';
        b.dataset.value = item.value;
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => onPick(item));
        track.append(b);
      });
      wrap.append(lbl, track);
      return { wrap, track };
    }
    const cityRow = makeChipRow('Cidades em destaque', cityChips, item => {
      fields.cidade.value = item.value;
      if (item.state) selectValue(fields.estado, item.state);
      else if (!item.value) selectValue(fields.estado, '');
      updateQuery();
      render();
    });
    const areaRow = makeChipRow('Área', areaChips, item => {
      selectValue(fields.area, item.value);
      updateQuery();
      render();
    });
    const stateRow = makeChipRow('Estado', stateChips, item => {
      selectValue(fields.estado, item.value);
      if (item.value !== 'RJ' && ['Niterói', 'Maricá', 'Rio de Janeiro', 'São Gonçalo'].includes(fields.cidade.value)) {
        fields.cidade.value = '';
      } else if (!item.value) {
        fields.cidade.value = '';
      }
      updateQuery();
      render();
    });
    const pcdChip = el('button', 'jobs-chip jobs-chip--pcd', 'Somente PCD');
    pcdChip.type = 'button';
    pcdChip.setAttribute('aria-pressed', 'false');
    pcdChip.addEventListener('click', () => {
      fields.pcd.checked = !fields.pcd.checked;
      updateQuery();
      render();
    });
    stateRow.track.prepend(pcdChip);
    quickBar.append(cityRow.wrap, areaRow.wrap, stateRow.wrap);
    if (resultsSection) {
      const ctxNote = resultsSection.querySelector('.jobs-result-context');
      if (ctxNote) ctxNote.before(quickBar);
      else list.before(quickBar);
    }

    function syncQuickChips() {
      const f = filters();
      const curCity = normalize(f.cidade);
      const curArea = normalize(f.area);
      const curState = normalize(f.estado);
      cityRow.track.querySelectorAll('.jobs-chip').forEach(b => {
        const active = normalize(b.dataset.value) === curCity;
        b.setAttribute('aria-pressed', String(active));
      });
      areaRow.track.querySelectorAll('.jobs-chip').forEach(b => {
        const active = normalize(b.dataset.value) === curArea;
        b.setAttribute('aria-pressed', String(active));
      });
      stateRow.track.querySelectorAll('.jobs-chip:not(.jobs-chip--pcd)').forEach(b => {
        const active = normalize(b.dataset.value) === curState;
        b.setAttribute('aria-pressed', String(active));
      });
      pcdChip.setAttribute('aria-pressed', String(!!f.pcd));
    }

    function syncMobileFilterLabel() {
      if (!mobileToggle) return;
      const f = filters();
      const activeCount = [f.cidade, f.estado, f.area, f.pcd ? '1' : ''].filter(Boolean).length;
      mobileToggle.textContent = activeCount ? 'Mais filtros (' + activeCount + ')' : 'Mais filtros';
      mobileToggle.dataset.hasActive = activeCount ? 'true' : 'false';
    }
    function render() {
      const matches = filterJobs(jobs, { ...filters(), savedOnly, saved });
      syncMobileFilterLabel();
      syncQuickChips();
      savedFilter.setAttribute('aria-pressed',String(savedOnly));
      document.getElementById('saved-count').textContent = saved.length;
      list.replaceChildren(...matches.map(card));
      document.getElementById('results-count').textContent = matches.length + (matches.length === 1 ? ' vaga encontrada' : ' vagas encontradas');
      document.getElementById('jobs-empty').hidden = matches.length !== 0;
    }
    fields.q.addEventListener('input', () => { updateQuery(); render(); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      updateQuery();
      render();
      if (filtersAside && root.innerWidth <= 700) {
        filtersAside.dataset.mobileCollapsed = 'true';
        if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
      }
    });
    form.addEventListener('change', () => { updateQuery(); render(); });
    document.getElementById('clear-filters').addEventListener('click', () => { form.reset(); savedOnly = false; updateQuery(); render(); });
    root.addEventListener('popstate', () => { readQuery(); render(); });
    readQuery(); render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
