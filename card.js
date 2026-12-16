'use strict';
const select = selector => document.querySelector(selector);
const viewer = select('#viewer');
const gallery = select('#projects');
const staticCopy = document.querySelectorAll('[data-ja]');
for (const element of staticCopy) element.dataset.en = element.textContent;
let category = 'all';
let current = null;

function updateClock() {
  select('#clock').textContent = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Asia/Tokyo', hour:'2-digit', minute:'2-digit'
  }).format(new Date()) + ' JST';
}
updateClock();
setInterval(updateClock, 30000);

function setLanguage(locale) {
  document.documentElement.lang=locale;
  for (const node of staticCopy) node.textContent=node.dataset[locale];
  for (const button of [select('#lang'), select('#switch-lang')]) {
    button.lang=locale==='ja'?'en':'ja';
    button.textContent=t('日本語','English');
  }
  renderGallery();
  if (current) showProject(current);
}

function renderGallery() {
  const labels={
    all:t('All work','すべて'), agents:t('Agents','エージェント'),
    evaluation:t('Evals','評価'), data:t('Mapping','地図')
  };
  select('#filters').innerHTML=Object.entries(labels).map(([key,label])=>
    `<button data-filter="${key}" aria-pressed="${category===key}">${label}</button>`
  ).join('');
  gallery.replaceChildren(...projects.map(project=>createCard(project,false)));
  filterProjects(category);
}

function filterProjects(key) {
  category=key;
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter===key));
  }
  for (const article of gallery.children) {
    article.hidden=key!=='all' && article.project.group!==key;
  }
}

function sourceLink(project) {
  if (project.private) return `<small>${t('Private','非公開')}</small>`;
  if (!project.public) return '';
  const benchmark=project===browserAgent;
  const url='https://github.com/aakashkavuru101/'+project.name+(benchmark?'#benchmarks':'');
  return `<a class="source" href="${url}" aria-label="${project.name} GitHub">${benchmark?t('Benchmark','測定結果'):'GitHub'} ↗</a>`;
}

function createCard(project, expanded) {
  const card=document.createElement('article');
  card.project=project;
  card.className=expanded?'expanded':'preview';
  const title=expanded ? `<h2 id="project-name">${project.name}</h2>` :
    `<h3><a href="#${project.slug}">${project.name}</a></h3>`;
  card.innerHTML=`
    <div class="caption">
      <div class="project-title">${title}${sourceLink(project)}</div>
      <p>${t(...project.summary)}</p>
    </div>
    <div class="experiment">
      <div class="scene"></div>
      <div class="controls" role="group" aria-label="${project.name}"></div>
      <output aria-live="polite"></output>
      ${expanded?'<div class="extra"></div>':''}
    </div>
    ${expanded?`<div class="notes">
      <p>${t(...project.note)}</p>
      <div class="utilities">
        <button data-reset>${t('Reset','リセット')} ↺</button>
        <button data-share>${t('Share project','共有')} ↗</button>
      </div>
    </div>`:`<a class="open" href="#${project.slug}" aria-label="${project.name} · ${t('Explore','詳細')}">${t('Explore','詳しく見る')} <span>↗</span></a>`}`;
  drawCard(card);
  return card;
}

function drawCard(card, inputKey) {
  const project=card.project;
  const state=project.state;
  const scene=card.querySelector('.scene');
  if (inputKey==='reveal') {
    const edge=(100-state.reveal)+'%';
    scene.querySelector('.overlay').style.clipPath='inset(0 0 0 '+edge+')';
    scene.querySelector('.divider').style.left=edge;
    return;
  }
  scene.innerHTML=project.render(state);
  if (!inputKey || inputKey==='minutes') card.querySelector('.controls').innerHTML=project.controls(state);
  card.querySelector('output').textContent=project.result(state);
  const extra=card.querySelector('.extra');
  if (extra && project.extra && !inputKey) extra.innerHTML=project.extra(state);
}

function adjust(card, key, value, fromInput=false) {
  const s=card.project.state;
  s[key]=value;
  if (key==='patch') s.approved=0;
  if (key==='checks') s.verified=0;
  if (key==='minutes') s.answer=-1;
  drawCard(card,fromInput?key:null);
}

document.addEventListener('input', event=>{
  const control=event.target;
  const key=control.dataset.key;
  if (!key) return;
  const value=Number(control.value);
  adjust(control.closest('article'),key,key==='reveal'?100-value:value,true);
});

document.addEventListener('click', async event=>{
  const button=event.target.closest('button');
  if (!button) return;
  const card=button.closest('article');
  const data=button.dataset;
  if (data.filter) filterProjects(data.filter);
  if (!card) return;
  const project=card.project;
  if (data.key || data.toggle) {
    const key=data.key || data.toggle;
    const value=data.toggle ? project.state[key] ^ Number(data.bit) : Number(data.value);
    adjust(card,key,value);
    const selector=data.toggle?'[data-bit="'+data.bit+'"]':'[data-key="'+key+'"][data-value="'+value+'"]';
    const replacement=card.querySelector(selector);
    if (replacement && !replacement.disabled) replacement.focus({preventScroll:true});
  }
  if (button.hasAttribute('data-reset')) {
    project.state={...project.initial};
    drawCard(card);
  }
  if (button.hasAttribute('data-share')) {
    const url='https://aakashkavuru101.github.io/portfolio/#'+project.slug;
    try {
      if (navigator.share) await navigator.share({title:project.name+' · Aakash Kavuru',url});
      else {
        await navigator.clipboard.writeText(url);
        button.textContent=t('Link copied','コピーしました');
      }
    } catch(error) {
      if (error.name!=='AbortError') window.prompt(t('Copy link','リンクをコピー'),url);
    }
  }
});

function syncPreview() {
  if (!current) return;
  const preview=Array.from(gallery.children).find(card=>card.project===current);
  if (preview) drawCard(preview);
}

function showProject(project) {
  syncPreview();
  current=project;
  select('#focus').replaceChildren(createCard(project,true));
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop=0;
  document.title=project.name+' · Aakash Kavuru';
}

function handleHash() {
  const project=projects.find(item=>location.hash==='#'+item.slug);
  if (project) showProject(project);
  else if (viewer.open) viewer.close();
}

viewer.addEventListener('close',()=>{
  syncPreview();
  if (current && location.hash==='#'+current.slug) {
    history.replaceState(null,'',location.href.split('#')[0]);
  }
  current=null;
  document.title='Aakash Kavuru · AI Engineering · Nagoya';
});
function navigate(direction) {
  const index=(projects.indexOf(current)+direction+projects.length)%projects.length;
  history.replaceState(null,'','#'+projects[index].slug);
  showProject(projects[index]);
}

select('#previous').onclick=()=>navigate(-1);
select('#next').onclick=()=>navigate(1);
select('#close').onclick=()=>viewer.close();
select('#show').onclick=()=>select('#contact').showModal();
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
select('#lang').onclick=select('#switch-lang').onclick=()=>setLanguage(select('#lang').lang);
window.addEventListener('hashchange',handleHash);
setLanguage(navigator.language.startsWith('ja')?'ja':'en');
handleHash();
