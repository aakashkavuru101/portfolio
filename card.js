'use strict';

const select = selector => document.querySelector(selector);
const menu = select('#menu');
const focusPanel = select('#focus');
const staticCopy = document.querySelectorAll('[data-ja]');
for (const element of staticCopy) element.dataset.en = element.textContent;
let current = projects[0];

const letters = {
  A:['0111110','1110111','1100011','1100011','1111111','1100011','1100011','1100011'],
  K:['1100011','1100111','1101110','1111100','1111100','1101110','1100111','1100011'],
  S:['0111110','1110111','1100000','0111100','0001110','0000011','1110111','0111110'],
  H:['1100011','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
  V:['1100011','1100011','1100011','1100011','1100011','0110110','0111110','0011100'],
  U:['1100011','1100011','1100011','1100011','1100011','1100011','1110111','0111110'],
  R:['1111110','1100111','1100011','1100111','1111110','1101100','1100110','1100011']
};
function nameArt() {
  let paths='';
  for (const [line,word] of ['AAKASH','KAVURU'].entries()) {
    let pixels='';
    for (const [i,letter] of [...word].entries()) {
      letters[letter].forEach((row,y)=>[...row].forEach((bit,x)=>{
        if(bit==='1') pixels+='M'+(i*8+x)+' '+(line*11+y)+'h1v1h-1z';
      }));
    }
    paths+=`<path fill="#243cd4" transform="translate(0 1)" d="${pixels}"/><path fill="#fff3dc" d="${pixels}"/>`;
  }
  return `<svg viewBox="0 0 47 20" shape-rendering="crispEdges" aria-hidden="true">${paths}</svg>`;
}
select('h1').setAttribute('aria-label','Aakash Kavuru');
select('h1').innerHTML=nameArt();

const sprites = {
  'agent-fast':['....aa....','...aa.....','..aaa.....','.aaa......','aaaaaa....','..aaaaa...','..aaa.....','.aaa......','.aa.......','a.........'],
  'resume-agent':['...ooo....','..o...o...','.ooooooo..','owwwwwwwo.','ooooooooo.','aaawwwaaa.','aaaawaaaa.','aaaaaaaaa.','aaaaaaaaa.','..........'],
  katsuo:['..........','..ww......','...wbb...o','.bbbbbb.oo','bbwbwbbboo','wwwwwwwwwo','.wwwwww.oo','...aaa...o','..........','..........'],
  'diy-harness':['......w..w','.....ww..w','.....wwwww','.....wwwww','....wwwww.','...bbww...','..bbb.....','.bbb......','bob.......','bb........'],
  'cedar-llm':['....a.....','...aaa....','..aaaaa...','...ooo....','..ooooo...','.ooooooo..','..aaaaa...','.aaaaaaa..','....w.....','....w.....'],
  'cognitive-harness':['..w.w.w...','.bbbbbbb..','wbwwwwwbw.','.bwpppwb..','wbwpppwbw.','.bwpppwb..','wbwwwwwbw.','.bbbbbbb..','..w.w.w...','..........'],
  alpha:['...aaa....','..a...a...','..a...a...','.ooooooo..','.ooowooo..','.oowwwoo..','.ooowooo..','.ooowooo..','.ooooooo..','..........'],
  'aichi-transit':['..wwwww...','.wwwwwww..','.wbbpbbw..','.wbbpbbw..','.ooooooo..','.wawwwaw..','.wwwwwww..','..w...w...','.wwwwwww..','w.......w.']
};
function sprite(id) {
  const palette={w:'#f9f4db',b:'#69cfff',p:'#3731a0',o:'#ff693d',a:'#ffcb58'};
  let pixels='';
  sprites[id].forEach((row,y)=>[...row].forEach((color,x)=>{
    if(palette[color]) pixels+=box(x,y,1,1,palette[color]);
  }));
  return `<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges">${pixels}</svg>`;
}
function updateClock() {
  select('#clock').textContent = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Asia/Tokyo', hour:'2-digit', minute:'2-digit'
  }).format(new Date()) + ' JST';
}
updateClock();
setInterval(updateClock, 30000);

function setLanguage(locale) {
  document.documentElement.lang=locale;
  for(const node of staticCopy) node.textContent=node.dataset[locale];
  select('#lang').lang=locale==='ja'?'en':'ja';
  select('#lang').textContent=t('日本語','English');
  showProject(current);
}

function link(label,href) {
  const a=document.createElement('a');
  a.textContent=label+' ↗';
  a.href=href;
  a.target='_blank';
  a.rel='noopener';
  return a;
}

// GitHub text stays in text nodes, including filenames and commit subjects.
function showRepository(project) {
  const repo=window.publicProjects[project.name];
  const base='https://github.com/aakashkavuru101/'+project.name;
  const data=select('#repo');
  const description=document.createElement('p');
  description.textContent=repo.description;
  data.append(description);
  if (!repo.sha) {
    data.append(link(t('Browse files on GitHub','GitHubで見る'),base));
    return;
  }
  const revision=document.createElement('p');
  revision.append(link(repo.date+' · '+repo.sha.slice(0,7),base+'/commit/'+repo.sha));
  revision.append('  '+repo.message);
  for (const number of repo.pulls||[]) revision.append(' ', link('PR #'+number,base+'/pull/'+number));
  data.append(revision);
  const tags=document.createElement('p');
  tags.textContent=Object.keys(repo.languages).slice(0,5).join(' / ');
  data.append(tags);
  const search=document.createElement('input');
  search.type='search';
  search.placeholder=t('Find a file…','ファイルを検索…');
  search.setAttribute('aria-label',search.placeholder);
  const files=document.createElement('div');
  files.className='paths';
  function filter() {
    const matches=repo.paths.filter(path=>path.toLowerCase().includes(search.value.toLowerCase()));
    files.replaceChildren();
    for(const path of matches) {
      const url=base+'/blob/'+repo.sha+'/'+path.split('/').map(encodeURIComponent).join('/');
      files.append(link(path,url));
    }
    if(!matches.length) files.textContent=t('No matching files.','該当なし');
  }
  data.append(search,files);
  if(repo.partial) data.append(t('Partial file index.','一部のファイルを表示。'));
  search.oninput=filter;
  filter();
}

function showProject(project) {
  current=project;
  focusPanel.dataset.project=project.slug;
  const index=projects.indexOf(project);
  select('#counter').textContent='0'+(index+1)+' / 08';
  for (const item of menu.children) {
    item.setAttribute('aria-current',String(item.hash==='#'+project.slug));
  }

  const dataLabel=project.private ? t('Private · Test data','非公開・テストデータ') :
    project===browserAgent ? t('Public · Benchmark','公開・測定結果') :
    project===transit ? t('Test fixture','テストケース') : t('Public · Interactive example','公開・操作例');
  focusPanel.innerHTML=`<article>
    <div class="project-details">
      <div class="eyebrow">${dataLabel}</div>
      <h3>${project.title || project.name}</h3>
      <p>${t(...project.summary)}</p>
      <div class="project-links"></div>
    </div>
    <div class="experiment">
      <div class="scene"></div>
      <div class="controls" role="group" aria-label="${project.name}"></div>
      <output aria-live="polite"></output>
      <div class="extra"></div>
    </div>
    <div class="context">
      <p>${t(...project.note)}</p>
      ${project.public?`<details><summary>${t('Explore repository','リポジトリを探索')}</summary><div id="repo"></div></details>`:''}
      <div class="utilities">
        <button data-reset>↺ ${t('Reset','リセット')}</button>
        <button data-share>${t('Share project','共有')} ↗</button>
      </div>
    </div>
  </article>`;
  if (project.public) {
    const data=window.publicProjects[project.name];
    const links=select('.project-links');
    const base='https://github.com/aakashkavuru101/'+project.name;
    links.append(link(project===browserAgent?t('Benchmark','測定結果'):'GitHub',base+(project===browserAgent?'#benchmarks':'')));
    if(data.sha) {
      links.append(link(data.sha.slice(0,7),base+'/commit/'+data.sha));
      const caption=document.createElement('span');
      const languages=Object.keys(data.languages).slice(0,2);
      caption.textContent=[data.date,...languages].join(' · ');
      links.append(caption);
    }
    const details=select('details');
    details.ontoggle=()=>{
      if(details.isConnected && details.open && !select('#repo').childNodes.length) showRepository(project);
    };
  }
  draw();
}

function draw(inputKey) {
  const state=current.state;
  const scene=select('.scene');
  if(inputKey==='reveal') {
    const edge=(100-state.reveal)+'%';
    scene.querySelector('.overlay').style.clipPath='inset(0 0 0 '+edge+')';
    scene.querySelector('.divider').style.left=edge;
    return;
  }
  scene.innerHTML=current.render(state);
  if(!inputKey || inputKey==='minutes') select('.controls').innerHTML=current.controls(state);
  select('output').textContent=current.result(state);
  if(current.extra && (!inputKey || inputKey==='target')) {
    select('.extra').innerHTML=current.extra(state);
    if(inputKey==='target') select('.extra select').focus({preventScroll:true});
  }
}
focusPanel.addEventListener('input',event=>{
  const key=event.target.dataset.key;
  if(!key) return;
  const value=Number(event.target.value);
  current.state[key]=key==='reveal'?100-value:value;
  if(key==='minutes') current.state.answer=-1;
  draw(key);
});
focusPanel.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button) return;
  const data=button.dataset;
  if (data.key || data.toggle) {
    const key=data.key || data.toggle;
    current.state[key]=data.toggle ? current.state[key] ^ Number(data.bit) : Number(data.value);
    draw();
    const selector=data.toggle?'[data-bit="'+data.bit+'"]':'button[data-key="'+key+'"][data-value="'+data.value+'"]';
    const replacement=focusPanel.querySelector(selector);
    if(replacement && !replacement.disabled) replacement.focus({preventScroll:true});
  }
  if(button.hasAttribute('data-reset')) {
    current.state={...current.initial};
    draw();
  }
  if(button.hasAttribute('data-share')) {
    const url='https://aakashkavuru101.github.io/portfolio/#'+current.slug;
    try {
      if(navigator.share) await navigator.share({title:current.name+' · Aakash Kavuru',url});
      else {
        await navigator.clipboard.writeText(url);
        button.textContent=t('Link copied','コピーしました');
      }
    } catch(error) {
      if(error.name!=='AbortError') window.prompt(t('Copy link','リンクをコピー'),url);
    }
  }
});

for(const project of projects) {
  const item=document.createElement('a');
  item.href='#'+project.slug;
  item.innerHTML=sprite(project.slug)+'<span>'+(project.title || project.name)+'</span>';
  menu.append(item);
  item.setAttribute("aria-label",project.name);
  item.title=project.name;
}

function choose(project) {
  history.replaceState(null,'','#'+project.slug);
  showProject(project);
}
function navigate(direction) {
  const index=(projects.indexOf(current)+direction+projects.length)%projects.length;
  choose(projects[index]);
}
menu.onclick=event=>{
  const item=event.target.closest('a');
  if(!item || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  choose(projects.find(p=>item.hash==='#'+p.slug));
};

select('#previous').onclick=()=>navigate(-1);
select('#next').onclick=()=>navigate(1);
select('#work').onkeydown=event=>{
  if(event.target.closest('input,select,details')) return;
  if(event.key==='ArrowLeft' || event.key==='ArrowRight') {
    event.preventDefault();
    navigate(event.key==='ArrowLeft'?-1:1);
    select('[aria-current="true"]').focus({preventScroll:true});
  }
};
select('#show').onclick=select('#save').onclick=()=>select('#contact').showModal();
select('#lang').onclick=()=>setLanguage(select('#lang').lang);
function handleHash() {
  const project=projects.find(p=>location.hash==='#'+p.slug);
  if(project) {
    showProject(project);
    select('#work').scrollIntoView();
  }
}
window.addEventListener('hashchange',handleHash);
setLanguage(navigator.language.startsWith('ja')?'ja':'en');
handleHash();
