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
  name:'Cognitive-Harness', group:'agents', private:true,
  summary:['Helps an agent recall the right context for its current task.', 'エージェントがタスクに合った記憶を呼び出せるようにします。'],
  note:['The project draws on human memory research. In this simplified example, related notes compete for room in the prompt. Shrink the limit and watch the lower-priority notes drop out.', '人間の記憶研究を参考にしています。例では入力に使えるメモの数を減らすと、優先度の低い情報が外れます。'],
  initial:{task:0, limit:3},
  render({task,limit}) {
    const notes=[t('Nagoya','名古屋'),'Python',t('Rail pass','定期券'),'DuckDB',t('Aichi','愛知'),'Parquet'];
    let edges='',nodes='';
    notes.forEach((note,i)=>{
      const x=i%2?350:70;
      const y=42+Math.floor(i/2)*71;
      const active=i%2===task && Math.floor(i/2)<limit;
      edges+=`<path d="M${x} ${y} Q210 ${y} 210 113" stroke="${active?paper:'#6b86ed'}" stroke-width="${active?3:1}" fill="none" stroke-dasharray="${active?'7 4':'1 3'}" class="${active?'flow':''}"/>`;
      nodes+=box(x-54,y-19,108,38,active?paper:'#122f9e',19)+text(x,y+6,note,16,active?ink:ice);
    });
    return svg(blue,edges+nodes+dot(210,113,58,'#ffffff33')+dot(210,113,49,ink)+dot(210,80,5,orange)+
      text(210,122,limit+' / 6',25,paper)+text(210,143,t('in context','呼び出し'),12,ice));
  },
  controls: s => choices('task',[t('Plan a trip','旅程作り'),t('Build a pipeline','データ処理')],s.task),
  extra: s => slider('limit',s.limit,1,3,1,t('One note','1件'),t('Three notes','3件')),
  result: s => s.task ? t('Recall the project’s technical choices.','プロジェクトの技術選定を参照します。') : t('Recall travel plans and tickets.','旅程と乗車券の情報を参照します。')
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
  name:'Alpha', group:'agents', private:true,
  summary:['A security workflow for following a finding through to a verified fix.', 'セキュリティの指摘から修正の確認までを追うワークフローです。'],
  note:['Try closing a sample dependency alert. The example checks that the library update and the project lockfile agree before it accepts a verification request.', '依存パッケージの更新例です。バージョンとロックファイルが一致してから、確認を完了できます。'],
  initial:{checks:0, verified:0},
  render({checks,verified}) {
    const status=verified?t('Verified','確認済み'):checks===3?t('Ready','準備完了'):t('Open','未解決');
    const versions=[checks&1?'1.2.1':'1.2.0',checks&2?'1.2.1':'1.2.0'];
    return svg(verified?blue:orange,
      `<path d="M28 46h26V36h26V26h52v10h26v10h26v74h-8v18h-9v16h-13v13h-17v13h-16v11H91v-11H75v-13H58v-13H45v-16H36v-18h-8z" fill="${ink}"/>`+
      text(106,135,verified?'✓':checks===3?'↻':'!',88,paper)+
      box(202,39,200,148,paper,12)+text(219,79,status,26,blue,'start')+
      text(219,120,'package',16,ink,'start')+text(383,120,versions[0],17,ink,'end')+
      text(219,157,'lockfile',16,ink,'start')+text(383,157,versions[1],17,ink,'end'));
  },
  controls: s => toggles('checks',[t('Patch','更新'),t('Sync lock','同期')],s.checks).replace('</div>',
    `<button data-key="verified" data-value="1" ${s.checks===3 && !s.verified?'':'disabled'}>${t('Verify','確認')}</button></div>`),
  extra({checks,verified}) {
    const log = [
      'library  1.2.0  →  1.2.1',
      'lockfile 1.2.0  ≠  package 1.2.1',
      'lockfile 1.2.1  ≠  package 1.2.0',
      verified ? '✓  library@1.2.1 · verified' : 'library@1.2.1 · pending'
    ];
    return `<code>${log[checks]}</code>`;
  },
  result: s => [
    t('Update both files to version 1.2.1.','両方のファイルを1.2.1に更新します。'),
    t('The lockfile still pins the old version.','ロックファイルが古いバージョンのままです。'),
    t('The package still needs its patch.','パッケージの更新が必要です。'),
    s.verified?t('Both versions match. Sample alert closed.','バージョン一致。対応完了です。'):t('Versions match. Verify the fix.','バージョンが一致しました。修正を確認できます。')
  ][s.checks]
};

function steps({flags}) {
  return ['plan','build', ...['test','review','report'].filter((name,i)=>flags & (1<<i))];
}
const diy = {
  name:'DIY-harness', group:'agents', public:true,
  summary:['Design a coding agent’s workflow and take the plan with you.', '開発エージェントの工程を設計し、プランを保存できます。'],
  note:['Choose a real repo, switch steps on or off and export a sample plan for /diy-harness with the project’s languages and revision.', '/diy-harness でプロジェクト固有の実行基盤を作成します。ここでは工程を選択し、構成案をJSONで保存できます。'],
  initial:{flags:3, target:0},
  render(s) {
    const tasks=steps(s);
    const positions=[[66,64],[210,64],[354,64],[354,161],[210,161]];
    const ja={plan:'計画',build:'実装',test:'テスト',review:'レビュー',report:'報告'};
    return svg(ink,
      `<polyline points="${positions.slice(0,tasks.length).join(' ')}" class="flow" stroke-dasharray="9 4" fill="none" stroke="${orange}" stroke-width="4"/>`+
      tasks.map((name,i)=>{
        const [x,y]=positions[i];
        return box(x-50,y-26,100,52,i<2?blue:paper,9)+text(x,y+6,t(name,ja[name]),17,i<2?paper:ink);
      }).join('')+text(66,171,'0'+tasks.length,54,orange));
  },
  controls: s=>toggles('flags',[t('Test','テスト'),t('Review','レビュー'),t('Report','報告')],s.flags),
  extra(s) {
    const targets=Object.keys(window.publicProjects);
    const name=targets[s.target];
    const repo=window.publicProjects[name];
    const plan={project:name, revision:repo.sha, languages:Object.keys(repo.languages||{}), steps:steps(s)};
    return `<label>${t('Target repo','対象')} <select data-key="target">${targets.map((target,i)=>
       `<option value="${i}" ${i===s.target?'selected':''}>${target}</option>`).join('')}</select></label>
       <a download="workflow.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(plan,null,2))}">${t('Save JSON','JSON保存')} ↓</a>`;
  },
  result(s) {
    const [name,repo]=Object.entries(window.publicProjects)[s.target];
    return [name,...Object.keys(repo.languages||{}).slice(0,2),t(steps(s).length+' steps',steps(s).length+' 工程')].join(' · ');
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
