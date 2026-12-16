'use strict';
const t = (english, japanese) => document.documentElement.lang === 'ja' ? japanese : english;
const ink = '#101336';
const blue = '#2946e5';
const orange = '#ff5129';
const paper = '#fff4da';
const ice = '#cedbff';

function text(x, y, value, size = 15, color = ink, anchor = 'middle') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
}
function box(x, y, width, height, fill) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
}
function dot(x, y, r, fill) {
  return `<path fill="${fill}" transform="translate(${x} ${y}) scale(${r/4})" d="M-2-4h4v1h1v1h1v4H3v1H2v1h-4V3h-1V2h-1v-4h1v-1h1z"/>`;
}
function svg(background, contents) {
  return `<svg viewBox="0 0 420 226" aria-hidden="true" style="background:${background}">${contents}</svg>`;
}
function choices(key, names, selected) {
  return `<div class="choices">${names.map((name, index) =>
    `<button data-key="${key}" data-value="${index}" aria-pressed="${index === selected}">${name}</button>`
  ).join('')}</div>`;
}
function slider(key, value, min, max, step, left, right) {
  return `<label class="slider"><span>${left}</span><span>${right}</span>
    <input data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}
function toggles(key, names, flags) {
  return `<div class="choices">${names.map((name, i) =>
    `<button data-toggle="${key}" data-bit="${1 << i}" aria-pressed="${Boolean(flags & (1 << i))}">${flags & (1 << i) ? '✓' : '＋'} ${name}</button>`
  ).join('')}</div>`;
}

// Synthetic forest plots, with a known label for each crown.
function makePlot(offset) {
  let canopy = '';
  let mask = '';
  let cedar = 0;
  let count = 0;
  for (let row = 0; row < 17; row++) {
    for (let col = 0; col < 30; col++) {
      const seed = row * 79 + col * 13 + offset * 17;
      const x = col * 15 + 5 * Math.sin(seed);
      const y = row * 15 + 4 * Math.cos(seed);
      const conifer = x < 130 + offset * 43 + 55 * Math.sin(y / 43 + offset) || x > 374 - y / 4;
      if (x >= 0 && x < 420 && y >= 0 && y < 226) {
        count++;
        if (conifer) cedar++;
      }
      const radius = 10 + 2 * Math.sin(seed * 4);
      const shades = conifer ? ['#163578','#123167','#254da7'] : ['#7191d8','#a0b8ef','#5877c6'];
      canopy += dot(x, y, radius, shades[seed % 3]) + dot(x - 2, y - 3, radius * .66, '#ffffff20');
      mask += conifer ? `<path fill="${orange}" d="M${x-1} ${y-5}h2v3h2v3h2v4h-10v-4h2v-3h2z"/>` : dot(x, y, 3.4, ice);
    }
  }
  return {canopy, mask, cedar, count};
}
const plots = [0, 1, 2].map(makePlot);

const cedar = {
  name: 'Cedar-llm', group: 'data', private: true,
  summary: ['Mapping tree species in Tottori from aerial imagery.', '鳥取県の航空写真を使い、樹種の分布を地図にします。'],
  note: ['Compare three simulated plots. Each crown has a species label, so you can compare the share of cedar across plots. The counts come from this illustration.', '模擬林を3区画用意しました。樹冠ごとのラベルを使って、区画ごとのスギの割合を比較できます。数値はこの図から算出しています。'],
  initial: {reveal: 48, plot: 0},
  render({reveal, plot}) {
    const data = plots[plot];
    return svg(ink, data.canopy) +
      `<div class="overlay" style="clip-path:inset(0 0 0 ${100-reveal}%)">${svg(ink,data.mask)}</div>
       <div class="divider" style="left:${100-reveal}%"><b>↔</b></div>
       <span class="legend">${t('▲ Cedar　● Broadleaf','▲ スギ　● 広葉樹')}</span>
       <input type="range" data-key="reveal" class="wipe" min="0" max="100" value="${100-reveal}" aria-label="${t('Compare canopy and labels','樹冠とラベルの比較')}">`;
  },
  controls: s => choices('plot', ['A','B','C'].map(id=>t('Plot ','区画 ')+id), s.plot),
  extra({plot}) {
    const {cedar,count} = plots[plot];
    return `<div class="stats">
      <span>${t('Cedar','スギ')}<strong>${cedar}</strong></span>
      <span>${t('Broadleaf','広葉樹')}<strong>${count-cedar}</strong></span>
      <span>${t('Total crowns','樹冠の合計')}<strong>${count}</strong></span>
    </div>`;
  },
  result({plot}) {
    const {cedar,count} = plots[plot];
    const percent = Math.round(100 * cedar / count);
    return t(`${percent}% cedar · Drag the divider to compare.`, `スギの割合 ${percent}%・境界線を動かして比較`);
  }
};

// Example vacancies. Each profile takes its skills from one public repository.
const profiles = ['resume-agent', 'DIY-harness', 'agent-fast'];
function profileSkills(profile) {
  return Object.keys(window.publicProjects[profiles[profile]].languages || {}).filter(name=>/^[a-z0-9 +.#-]+$/i.test(name));
}
function rankJobs({profile}) {
  const skills = profileSkills(profile);
  const examples = [
    ['Nagoya', t('Web developer','Web開発'), ['JavaScript','HTML','CSS']],
    ['Osaka', t('Automation engineer','自動化エンジニア'), ['Python','Shell','JavaScript']],
    ['Tokyo', t('Browser engineer','ブラウザ開発'), ['TypeScript','JavaScript','Rust']]
  ];
  return examples.map(([city,title,required]) => ({
    city, title, required, hits:required.filter(skill=>skills.includes(skill))
  })).sort((a,b)=>b.hits.length-a.hits.length);
}
const resume = {
  name:'resume-agent', public:true,
  summary:['A local-first job search assistant that reads multilingual résumés, finds and ranks jobs in Japan, and exports results to Excel.', '多言語の履歴書を読み取り、日本国内の求人を検索・順位付けし、結果をExcelに出力するローカル優先のアプリです。'],
  note:['Choose a sample résumé below the chart. Each uses languages from one public repo. This demo ranks fictional jobs by matching skills and shows how many of three requirements match.', 'グラフの下で履歴書の例を選べます。各リポジトリの使用言語をスキルとし、架空の求人ごとに3つの要件のうち何件が一致するかで並べ替えます。'],
  initial:{profile:0},
  render(s) {
    return svg(ink,rankJobs(s).map(({city,title,hits},i)=>{
      const y=14+i*68;
      return box(14,y,392,60,i?'#222953':blue)+
        text(30,y+26,title,17,paper,'start')+text(30,y+46,city,14,ice,'start')+
        [0,1,2].map(k=>box(276+k*18,y+22,13,17,k<hits.length?'#ffca58':'#444f86')).join('')+
        text(386,y+36,hits.length+'/3',17,paper,'end');
    }).join(''));
  },
  controls:s=>choices('profile',[t('Web','Web'),t('Automation','自動化'),t('Browser','ブラウザ')],s.profile),
  extra:s=>`<span>${t('Skills from ','スキルの出典：')}${profiles[s.profile]} · ${profileSkills(s.profile).join(' / ')}</span>`,
  result(s) {
    const best=rankJobs(s)[0];
    return best.hits.length ? t('Top match · ','最上位・')+best.city+' / '+best.hits.join(' · ') : t('No matching skills.','該当スキルなし');
  }
};

const katsuo = {
  name:'Katsuo', public:true,
  summary:['One command takes a coding agent through a spec, tests, independent review and a pull request.', '1つのコマンドで仕様、テスト、独立レビュー、プルリクエストまで進めます。'],
  note:['Toggle two example merge rules. Check for test changes and a linked PR. Test execution is a separate check.', '最新コミットに2つのチェック条件を適用できます。テストファイルの変更の有無とテストの成否は別です。'],
  initial:{flags:3},
  render(s) {
    const data=window.publicProjects.Katsuo;
    const tests=(data.changes||[]).filter(path=>/(^|[/_.-])(tests?|specs?)([/_.-]|$)/i.test(path)).length;
    const rows=[
      [t('Test files changed','テスト変更'),tests],
      [t('Linked pull requests','関連PR'),(data.pulls||[]).length]
    ];
    if (!data.sha) {
      return svg(ink, ['Spec','TDD','Review','Pull request'].map((label,i)=>{
        const enabled=i===1?s.flags&1:i===3?s.flags&2:true;
        const y=16+i*50;
        return box(24,y,370,39,enabled?blue:'#2e3657')+text(42,y+26,label,17,paper,'start')+
          text(374,y+26,enabled?'ON':'OFF',15,enabled?'#ffde7d':ice,'end');
      }).join(''));
    }
    return svg(ink,text(23,36,'Katsuo / '+data.sha.slice(0,7),19,paper,'start')+
      rows.map(([name,count],i)=>{
        const y=56+77*i;
        const enabled=s.flags & (1<<i);
        const status=!enabled?'OFF':!data.sha?'—':count?'OK':'CHECK';
        return box(18,y,384,62,'#272e62')+
          text(32,y+37,name,16,ice,'start')+
          text(272,y+39,data.sha?count:'—',22,paper)+
          box(303,y+13,87,36,enabled && data.sha && !count?orange:blue)+text(346,y+36,status,15,paper);
      }).join(''));
  },
  controls:s=>toggles('flags',[t('Test changes','テスト変更'),t('PR link','関連PR')],s.flags),
  result(s) {
    const data=window.publicProjects.Katsuo;
    if(!data.sha) return t('Preview · Change the review rules.','プレビュー・レビュー条件を切り替えます。');
    return s.flags ? t('Latest commit · ','最新コミット・')+data.sha.slice(0,7) :
      t('No review rules selected.','チェック条件なし');
  }
};

const memory = {
  name:'Cognitive-Harness', title:'Cognitive Harness', private:true,
  summary:['Give an agent the memories it needs for the task at hand.', '今の作業に必要な記憶を選び、エージェントに渡します。'],
  note:['Inspired by research on human memory. Switch tasks and shrink the context budget to see which notes stay. The demo uses fixed priorities and sample token costs.', '人の記憶研究を参考にした設計です。タスクと予算を変えると、残る記憶が変わります。優先順位とトークン数はデモ用です。'],
  initial:{task:0, limit:90},
  recall({task,limit}) {
    const notes=[
      [t('Nagoya station','名古屋駅'),40,0],['DuckDB',30,1],
      [t('Last bus','最終バス'),32,0],['GTFS-JP',28,1],
      [t('Rail pass','定期券'),24,0],['Parquet',22,1]
    ];
    let used=0;
    return notes.map(([name,cost,topic])=>{
      const kept=topic===task && used+cost<=limit;
      if(kept) used+=cost;
      return {name,cost,kept,used};
    });
  },
  render(s) {
    const notes=this.recall(s);
    const used=notes.at(-1).used;
    let art=text(18,30,'RECALL',17,'#77ecff','start')+text(400,30,used+' / '+s.limit+' tokens',15,paper,'end');
    for(let i=0;i<32;i++) art+=box(18+i*12,45,9,12,i<Math.floor(32*used/s.limit)?'#70e5ff':'#473775');
    notes.forEach(({name,cost,kept},i)=>{
      const x=18+i%2*196,y=74+Math.floor(i/2)*48;
      art+=box(x,y,187,40,kept?'#93e7ff':'#372964')+box(x,y,5,40,kept?'#fff3da':'#69549c')+
        text(x+14,y+26,name,15,kept?ink:ice,'start')+text(x+174,y+26,cost,14,kept?ink:ice,'end');
    });
    return svg('#201442',art);
  },
  controls:s=>choices('task',[t('Plan a trip','旅程を作る'),t('Query transit data','交通データ分析')],s.task),
  extra:s=>slider('limit',s.limit,40,100,5,t('Context budget','トークン予算'),'40 – 100'),
  result(s) {
    const names=this.recall(s).filter(n=>n.kept).map(n=>n.name);
    return t('Sent to the agent · ','渡す記憶・')+names.join(' + ');
  }
};

// Published run from agent-fast v0.4.0, November 12, 2026.
const runs=[
  ['agent-fast',87,22,281],['Playwright MCP',122,31,426],['DevTools MCP',120,31,555],
  ['Claude in Chrome',164,34,644],['agent-browser',192,38,1651]
];
const browserAgent = {
  name:'agent-fast', group:'evaluation', public:true,
  summary:['A local browser for agents. Compare five tools on ten browser tasks.', 'ローカルで動くエージェント用ブラウザ。10タスクで5つのツールを比較。'],
  note:['All five tools finished ten tasks on the same Mac. Switch metrics or change the comparison tool. Results are from the November 2026 benchmark for v0.4.0.', 'Mac 1台で5ツールが10タスクを完了した記録です。測定環境に依存するため、指標や比較対象を切り替えてご覧ください。'],
  initial:{metric:0, baseline:1},
  render({metric,baseline}) {
    const largest=Math.max(...runs.map(row=>row[metric+1]));
    return svg('#0c1132',runs.map((row,i)=>{
      const y=16+i*40;
      const value=row[metric+1];
      const color=i===0?'#76e4ff':i===baseline?'#ff7449':'#7f91ef';
      const width=168*value/largest;
      let meter='';
      for(let j=0;j<168;j+=8) {
        meter+=box(160+j,y+6,6,21,'#272d56');
        if (j<width) meter+=box(160+j,y+6,Math.min(6,width-j),21,color);
      }
      return text(15,y+22,row[0],14,paper,'start')+meter+
        text(404,y+23,value+[' s','','k'][metric],17,color,'end');
    }).join(''));
  },
  controls:s=>choices('metric',[t('Time','時間'),t('Calls','呼出数'),t('Input tokens','入力トークン')],s.metric),
  extra:s=>`<label>${t('Compare with','比較対象')} <select data-key="baseline">${runs.slice(1).map(([name],i)=>`<option value="${i+1}" ${s.baseline===i+1?'selected':''}>${name}</option>`).join('')}</select></label>`,
  result({metric,baseline}) {
    const change=Math.round(100-100*runs[0][metric+1]/runs[baseline][metric+1]);
    return t(`${change}% ${['less time','fewer calls','fewer input tokens'][metric]} than ${runs[baseline][0]} in this run.`,
      `今回の${['所要時間','呼出数','入力トークン'][metric]}は${runs[baseline][0]}より${change}%減。`);
  }
};

const alpha = {
  name:'Alpha', title:'Alpha', private:true,
  summary:['Alpha checks whether a security fix resolves the original problem while preserving normal use.', 'Alphaは、セキュリティ上の問題を修正した後も、通常の操作ができるかを検証します。'],
  note:['Delta reproduces a finding in an authorized sandbox and records evidence. Omega proposes a change for review, then repeats the check and tests normal use. Try both fixes on a fictional shared notebook.', 'Deltaは許可された検証環境で問題を再現し、証拠を記録します。Omegaはレビュー用の修正案を作り、再現テストと通常操作の確認を行います。架空の共有ノートで2つの修正案を比較できます。'],
  initial:{phase:0, replay:0, fix:0},
  render({phase,replay,fix}) {
    const accent=phase?'#80eaff':'#ff8457';
    const mark=phase?['0111110','1100011','1100011','1100011','0100010','0110110','1110111']:['0001000','0011100','0010100','0110110','0100010','1100011','1111111'];
    let art=box(15,19,126,188,'#281f43')+text(78,178,phase?'OMEGA':'DELTA',18,accent);
    mark.forEach((row,y)=>[...row].forEach((bit,x)=>{
      if(bit==='1') art+=box(36+x*12,53+y*12,12,12,accent);
    }));
    const status=phase ? (fix?t('Both checks pass','両方合格'):t('Regression','通常操作に影響')) :
      (replay?t('Reproduced','再現を確認'):t('Reported','報告内容'));
    art+=text(158,47,status,20,accent,'start');
    const rows=[[t('Guest edits','ゲストの編集'),!phase],[t('Owner edits','所有者の編集'),!phase||fix]];
    rows.forEach(([label,allowed],i)=>{
      const y=86+i*65;
      const pass=Boolean(allowed)===Boolean(i);
      art+=text(158,y,label,15,ice,'start')+
        text(158,y+24,allowed?t('Allowed','許可'):t('Blocked','拒否'),17,paper,'start')+
        text(400,y+24,pass?'PASS':'FAIL',15,pass?'#80eaff':'#ff8457','end');
    });
    return svg('#160f2c',art);
  },
  controls:s=>choices('phase',[t('Δ Delta · Replay','Δ Delta・再現'),t('Ω Omega · Retest','Ω Omega・再検証')],s.phase),
  extra(s) {
    if(s.phase) return choices('fix',[t('Block all edits','全員の編集を禁止'),t('Owner only','所有者のみ許可')],s.fix);
    return s.replay ? `<button data-key="phase" data-value="1">${t('Compare fixes in Omega →','Omegaで修正案を比較 →')}</button>` :
      `<button data-key="replay" data-value="1">${t('Replay sample case','サンプルを再現')}</button>`;
  },
  result(s) {
    if(!s.phase) return s.replay ?
      t('Replay confirmed that a guest could change a private note.','ゲストが非公開ノートを編集できることを再現しました。') :
      t('Only the owner should be able to edit this note.','このノートを編集できるのは所有者だけのはずです。');
    return s.fix ? t('Guests are blocked and the owner can still edit.','ゲストの編集を防ぎ、所有者は引き続き編集できます。') :
      t('Blocking everyone also stops the owner. Try the other fix.','全員を拒否すると所有者も編集できません。別の修正案を試してください。');
  }
};

const diy = {
  name:'DIY-harness', title:'DIY Harness', public:true,
  summary:['Build a coding harness for a repository with /diy-harness.', '/diy-harness でリポジトリに合わせた開発環境を組み立てます。'],
  note:['Choose skills from the public repository. The exported plan includes their actual SKILL.md paths and the target revision.', '公開リポジトリのスキルを選択すると、SKILL.md のパスと対象のリビジョンを含む構成案を保存できます。'],
  initial:{flags:3,target:0},
  skills() {
    const files=window.publicProjects[this.name].paths || [];
    return ['tdd','code-review','pr'].filter(id=>files.includes('skills/'+id+'/SKILL.md'));
  },
  render(s) {
    const name=Object.keys(window.publicProjects)[s.target];
    const slots=this.skills();
    let art=text(20,31,'/diy-harness',17,'#ffcf64','start')+text(399,31,name,16,paper,'end')+
      box(24,56,372,5,'#6387ea')+box(24,177,372,5,'#6387ea');
    slots.forEach((id,i)=>{
      const x=24+i*128;
      const enabled=s.flags & (1<<i);
      const color=enabled?'#ffba49':'#516298';
      for(let j=0;j<6;j++) art+=box(x+14+j*16,69,8,100,color);
      art+=box(x,80,116,78,color)+box(x+4,84,108,70,enabled?'#27376d':ink)+
        text(x+58,114,id,15,paper)+text(x+58,140,enabled?'ON':'OFF',14,color);
    });
    return svg('#101a45',art+text(210,210,t('SKILL MODULES','スキル構成'),14,ice));
  },
  controls(s) { return toggles('flags',this.skills(),s.flags); },
  extra(s) {
    const targets=Object.keys(window.publicProjects);
    const name=targets[s.target];
    const repo=window.publicProjects[name];
    const skills=this.skills().filter((id,i)=>s.flags & (1<<i)).map(id=>'skills/'+id+'/SKILL.md');
    const plan={project:name,revision:repo.sha,languages:Object.keys(repo.languages||{}),skills};
    return `<label>${t('Target repo','対象')} <select data-key="target">${targets.map((target,i)=>
      `<option value="${i}" ${i===s.target?'selected':''}>${target}</option>`).join('')}</select></label>
      <a download="harness-plan.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(plan,null,2))}">${t('Save plan','構成を保存')} ↓</a>`;
  },
  result(s) {
    const active=this.skills().filter((id,i)=>s.flags & (1<<i));
    return active.length?active.join(' → '):t('Select a skill to get started.','スキルを選んでください。');
  }
};

function clockTime(minutes) {
  return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
}
const transit = {
  name:'Aichi Transit', group:'evaluation',
  summary:['When does Friday’s last bus actually leave? Try this bilingual evaluation case.', '金曜の最終バスはいつ出発？ 日英の評価例を試せます。'],
  note:['My Python pipeline keeps original GTFS-JP times in DuckDB and past schedules in Parquet. This prototype tests a planned benchmark question. Score the day separately from the time.', 'PythonでGTFS-JPの時刻を保持し、DuckDBで検索、過去の版をParquetで保存します。構想中の評価では曜日と時刻を別々に採点します。'],
  initial:{minutes:1510, answer:-1},
  render({minutes,answer}) {
    const x=30+360*(minutes-1320)/240;
    const day=minutes>=1440?t('Saturday','土曜日'):t('Friday','金曜日');
    return svg(blue,
      text(24,36,t('FRIDAY SERVICE','金曜ダイヤ'),14,ice,'start')+
      text(396,36,'GTFS-JP',14,ice,'end')+
      text(210,133,clockTime(minutes),94,paper)+
      box(30,177,360,5,ice)+dot(210,180,9,paper)+dot(x,180,13,orange)+
      text(210,212,answer<0?t('Midnight','午前0時'):day+' '+clockTime(minutes%1440),15,paper));
  },
  controls: s=>choices('answer',[t('Friday','金曜'),t('Saturday','土曜')],s.answer),
  extra: s=>slider('minutes',s.minutes,1320,1560,10,'22:00','26:00'),
  result({minutes,answer}) {
    if(answer<0) return t('Pick the calendar day you board the bus.','実際に乗車する曜日を選んでください。');
    const correct=Number(minutes>=1440);
    const day=correct?t('Saturday','土曜日'):t('Friday','金曜日');
    const time=clockTime(minutes%1440);
    return t(`${answer===correct?'Correct!':'Check the service day.'} Board ${day} at ${time}.`,
      `${answer===correct?'正解！':'運行日に注意。'}${day}の${time}に乗車します。`);
  }
};

const projects = [browserAgent,resume,katsuo,diy,cedar,memory,alpha,transit];
for (const project of projects) {
  project.slug = project.name.toLowerCase().replaceAll(' ', '-');
  project.state = {...project.initial};
}
