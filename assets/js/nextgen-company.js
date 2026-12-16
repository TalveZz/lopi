(()=>{'use strict';
const JOB_KEY='nextgen.company.drafts.v1', PROFILE_KEY='nextgen.company.demo.v1';
const $=s=>document.querySelector(s);
const status=$('#company-status');
const say=(message,error=false)=>{if(status){status.textContent=message;status.dataset.error=String(error);}};
const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
const clean=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const node=(tag,text,cls)=>{const element=document.createElement(tag);if(text!==undefined)element.textContent=text;if(cls)element.className=cls;return element;};
const setup=$('#company-setup');
if(setup)setup.addEventListener('submit',event=>{event.preventDefault();const name=clean($('#demo-name').value,80);const out=$('#setup-status');if(name.length<2){out.textContent='Use pelo menos 2 caracteres para o nome da empresa.';out.dataset.error='true';return;}if(!$('#demo-consent').checked)return;if(!write(PROFILE_KEY,{name})){out.textContent='Armazenamento indisponível. Você pode acessar pelo link abaixo.';out.dataset.error='true';return;}location.href='empresa-painel';});
const form=$('#job-form');
if(!form)return;
let raw=read(JOB_KEY,[]);
let drafts=Array.isArray(raw)?raw.filter(j=>j&&typeof j.id==='string'&&j.owned===true&&typeof j.title==='string'&&typeof j.skills==='string').map(j=>({id:j.id,owned:true,title:clean(j.title,100),skills:clean(j.skills,200),city:clean(j.city,80),description:clean(j.description,1200),mode:['Remoto','Híbrido','Presencial'].includes(j.mode)?j.mode:'Remoto',closed:j.closed===true})):[];
let editing=null;
const example={title:'Assistente de operações',mode:'Híbrido',city:'Niterói, RJ',skills:'Excel, Comunicação',description:'Apoio em rotinas operacionais, controle de planilhas e atendimento interno.',closed:false};
const profile=read(PROFILE_KEY,{});if(profile&&typeof profile.name==='string')$('#company-name').textContent=clean(profile.name,80)+' · Painel NextGen';
const reset=()=>{editing=null;form.reset();$('#job-save').textContent='Publicar vaga';$('#job-cancel').hidden=true;};
const persist=next=>{if(!write(JOB_KEY,next)){say('Não foi possível salvar no momento. Tente novamente.',true);return false;}drafts=next;return true;};
function render(){const list=$('#job-list');list.replaceChildren();for(const job of [example,...drafts]){const article=node('article',undefined,'co-job');if(!job.owned)article.dataset.example='true';article.append(node('h3',job.title),node('span',job.owned?(job.closed?'Encerrada':'Vaga ativa'):'Vaga modelo',job.closed?'co-tag co-tag-closed':'co-tag'),node('p',job.mode+(job.city?' · '+job.city:'')),node('p','Competências: '+job.skills));if(job.description)article.append(node('p',job.description));if(job.owned){const actions=node('div',undefined,'co-actions');const button=(label,handler)=>{const b=node('button',label,'co-button');b.type='button';b.addEventListener('click',handler);actions.append(b);};button('Editar',()=>{editing=job.id;for(const name of ['title','mode','city','skills','description'])form.elements.namedItem(name).value=job[name];$('#job-save').textContent='Salvar alterações';$('#job-cancel').hidden=false;$('#job-title').focus();say('Editando vaga. Salve para aplicar as alterações.');});if(!job.closed)button('Encerrar',()=>{if(persist(drafts.map(j=>j.id===job.id?{...j,closed:true}:j))){if(editing===job.id)reset();render();say('Vaga encerrada com sucesso.');}});button('Excluir',()=>{if(persist(drafts.filter(j=>j.id!==job.id))){if(editing===job.id)reset();render();say('Vaga excluída com sucesso.');}});article.append(actions);}list.append(article);}$('#draft-count').textContent=drafts.filter(j=>!j.closed).length;$('#closed-count').textContent=drafts.filter(j=>j.closed).length;}
form.addEventListener('submit',event=>{event.preventDefault();const title=clean(form.elements.title.value,100),skills=clean(form.elements.skills.value,200);if(title.length<3||skills.length<2){say('Informe um título com pelo menos 3 caracteres e uma competência com pelo menos 2 caracteres.',true);return;}const old=drafts.find(j=>j.id===editing);const job={id:old?.id||crypto.randomUUID(),owned:true,title,skills,mode:form.elements.mode.value,city:clean(form.elements.city.value,80),description:clean(form.elements.description.value,1200),closed:old?.closed||false};if(persist(old?drafts.map(j=>j.id===editing?job:j):[...drafts,job])){reset();render();say('Vaga publicada no painel com sucesso.');}});
$('#job-cancel').addEventListener('click',()=>{reset();say('Edição cancelada.');});
const candidates=[
 {name:'Camila Ferreira',role:'Assistente Administrativa · 21 anos',city:'São Paulo, SP',photo:'assets/img/candidates/camila.jpg',score:'92%',skills:['Excel','Comunicação'],pcd:'yes',summary:'Concluiu a trilha de Administração com destaque. Organiza planilhas, relatórios e rotinas administrativas com precisão.'},
 {name:'Lucas Oliveira',role:'Analista de Dados Jr. · 22 anos',city:'Rio de Janeiro, RJ',photo:'assets/img/candidates/lucas.jpg',score:'95%',skills:['SQL','Excel'],pcd:'unknown',summary:'Concluiu a trilha de Tecnologia com Selo NextGen. Cria consultas SQL, painéis de indicadores e análises práticas.'},
 {name:'Beatriz Santos',role:'Atendimento & Vendas · 20 anos',city:'Belo Horizonte, MG',photo:'assets/img/candidates/beatriz.jpg',score:'90%',skills:['Atendimento','Comunicação'],pcd:'yes',summary:'Concluiu a trilha de Atendimento com 90% na avaliação prática. Comunicação empática e resolução ágil de demandas.'}
];
function renderCandidates(){
 const skill=$('#skill-filter').value,pcd=$('#pcd-filter').value;
 const filtered=candidates.filter(c=>(!skill||c.skills.includes(skill))&&(!pcd||c.pcd===pcd));
 const list=$('#candidate-list');list.replaceChildren();
 for(const c of filtered){
  const article=node('article',undefined,'co-candidate');
  const head=node('div',undefined,'co-cand-head');
  const img=document.createElement('img');
  img.className='co-avatar-photo';
  img.src=c.photo;
  img.alt='Foto de '+c.name;
  img.width=64;img.height=64;img.loading='lazy';
  const meta=node('div',undefined,'co-cand-meta');
  meta.append(node('h3',c.name),node('p',c.role,'co-cand-role'),node('p',c.city,'co-cand-city'));
  head.append(img,meta);
  const badges=node('div',undefined,'co-cand-badges');
  badges.append(node('span','✓ Selo NextGen · '+c.score,'co-tag'));
  if(c.pcd==='yes')badges.append(node('span','Inclusão PCD','co-tag co-tag-pcd'));
  const ul=node('ul',undefined,'co-cand-skills');
  for(const s of c.skills)ul.append(node('li',s));
  const invite=node('button','Convidar para entrevista','co-button co-cand-invite');
  invite.type='button';
  invite.addEventListener('click',()=>{
   invite.textContent='✓ Convite enviado';
   invite.disabled=true;
   say('Convite de entrevista enviado para '+c.name+' ('+c.city+').');
  });
  article.append(head,badges,node('p',c.summary,'co-cand-summary'),ul,invite);
  list.append(article);
 }
 if(!filtered.length)list.append(node('p','Nenhum perfil corresponde aos filtros. Experimente outras competências ou todos os perfis.','co-empty'));
 $('#candidate-status').textContent=filtered.length+' de '+candidates.length+' talentos com Selo NextGen exibidos.';
}
$('#skill-filter').addEventListener('change',renderCandidates);$('#pcd-filter').addEventListener('change',renderCandidates);renderCandidates();
render();
})();
