'use strict';
const t = (english, japanese) => document.documentElement.lang === 'ja' ? japanese : english;
const ink = '#102453';
const blue = '#1c3dd3';
const orange = '#ff5129';
const paper = '#faf8f0';
const ice = '#cedbff';

function text(x, y, value, size = 15, color = ink, anchor = 'middle') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
}
function box(x, y, width, height, fill, radius = 4) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}"/>`;
}
function dot(x, y, r, fill) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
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
      mask += conifer ? `<path fill="${orange}" d="M${x} ${y-5}l5 10h-10z"/>` : dot(x, y, 3.4, ice);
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

function rankJobs({weight, skill}) {
  const rows = [
    ['Tokyo', t('LLM evaluation','LLM評価'), 98, 66, 30],
    ['Nagoya', t('AI engineer','AIエンジニア'), 72, 84, 100],
    ['Osaka', t('ML platform','ML基盤'), 62, 98, 61]
  ];
  return rows.map(([city, role, evals, systems, distance]) => ({
    city, role, score: Math.round(((skill ? systems : evals) * (100 - weight) + distance * weight) / 100)
  })).sort((a,b)=> b.score - a.score);
}
const resume = {
  name: 'resume-agent', group: 'agents', public: true,
  summary: ['A local job search agent that ranks roles in Japan.', '日本の求人を検索し、手元の端末で優先順位を付けます。'],
  note: ['Choose your specialty and weight the commute. This example combines skill fit and proximity to Nagoya into one score out of 100. The jobs and weights are fictional.', '専門分野と通勤の優先度を選びます。架空の求人について、スキルと名古屋への近さを100点満点で合算します。'],
  initial: {weight: 24, skill: 0},
  render(s) {
    return svg(ice, rankJobs(s).map(({city, role, score},i)=>{
      const y = 17 + i*66;
      const fg = i ? ink : paper;
      return box(17,y,386,60,i ? paper : blue,9) +
        text(43,y+36,'0'+(i+1),14,fg) + text(72,y+26,role,17,fg,'start') +
        text(72,y+45,city,12,fg,'start') + box(235,y+27,96,7,i ? ice : '#627ff6') +
        box(235,y+27,score*.96,7,i ? blue : '#ff9378') + text(383,y+39,score,25,fg,'end');
    }).join(''));
  },
  controls: s => slider('weight',s.weight,0,100,1,t('Skill fit','スキル優先'), t('Near Nagoya','名古屋周辺')),
  extra: s => choices('skill',[t('LLM evaluation','LLM評価'),t('ML systems','ML基盤')],s.skill),
  result: s => t(`Ranking by ${100-s.weight}% skills and ${s.weight}% location.`,`スキル ${100-s.weight}%・勤務地 ${s.weight}% で評価`)
};

function searchTests({patch}) {
  const visible = query => patch ? query.trim().length > 0 : query.length > 0;
  return [['"Nagoya"',true],['""',false],['"   "',false]].map(([literal,expected]) =>
    ({literal, passed: visible(JSON.parse(literal)) === expected}));
}
const katsuo = {
  name:'Katsuo', group:'agents', public:true,
  summary:['Takes a coding agent from a spec to an independently reviewed pull request.', '仕様からテスト駆動開発、独立レビューを経てプルリクエストへ。'],
  note:['The spec says a blank query must hide search results. Run both implementations against three inputs. Once they pass, check the diff before approving it in this demo.', '空白の検索では結果を表示しない仕様です。3件の入力で両方の実装を試し、合格後に差分を確認してください。'],
  initial:{patch:0, approved:0},
  render(s) {
    const tests=searchTests(s);
    const passed=tests.filter(test=>test.passed).length;
    return svg(ink, dot(26,24,5,orange)+dot(43,24,5,ice)+dot(60,24,5,blue)+
      text(396,29,'search.test.ts',14,ice,'end')+
      box(18,46,384,43,'#203867')+
      text(32,73,s.patch?'return query.trim().length > 0':'return query.length > 0',17,paper,'start')+
      tests.map(({literal,passed},i)=>text(32,120+i*35,literal==='"   "'?'“␣␣␣”':literal,17,ice,'start')+
        text(175,120+i*35,passed?'✓ PASS':'× FAIL',15,passed?paper:'#ff9275','end')).join('')+
      text(315,164,passed+'/3',62,passed===3?paper:'#ff9275')+
      text(315,192,s.approved?'PR ✓':t('tests passed','テスト合格'),14,ice));
  },
  controls: s => choices('patch',[t('Original','修正前'),t('Trim spaces','空白を削除')],s.patch),
  extra: s => `<code>− query.length &gt; 0
+ query.trim().length &gt; 0</code><br><button data-key="approved"  data-value="1" ${!s.patch || s.approved?'disabled':''}>${t('Approve sample PR','変更を承認')}</button>`,
  result: s => s.approved ? t('Review complete. Sample PR approved.','レビュー完了。変更を承認しました。') : s.patch ?
    t('All three tests pass. Ready for review.','全テスト合格。レビュー可能です。') :
    t('Three spaces slipped through as a search term.','空白だけの入力が検索語になっています。')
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
  note:['All five tools completed ten tasks in this run on one Mac. Switch metrics or choose a comparison tool. The measurements are specific to this setup.', 'Mac 1台で5ツールが10タスクを完了した記録です。測定環境に依存するため、指標や比較対象を切り替えてご覧ください。'],
  initial:{metric:0, baseline:1},
  render({metric,baseline}) {
    const largest=Math.max(...runs.map(row=>row[metric+1]));
    return svg('#e2e9ff',runs.map((row,i)=>{
      const y=16+i*40;
      const value=row[metric+1];
      return text(17,y+22,row[0],14,ink,'start')+box(159,y+5,173*value/largest,23,i===0?blue:i===baseline?orange:'#a6bbf7',2)+
        text(404,y+23,value+[' s','','k'][metric],17,ink,'end');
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
      `<path d="M28 47L106 18L184 47V109Q184 159 106 205Q28 159 28 109Z" fill="${ink}"/>`+
      text(106,141,verified?'✓':checks===3?'↻':'!',88,paper)+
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
  note:['The /diy-harness command creates a project-specific harness. Here, configure the steps and download a JSON outline of your choices.', '/diy-harness でプロジェクト固有の実行基盤を作成します。ここでは工程を選択し、構成案をJSONで保存できます。'],
  initial:{flags:3},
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
  extra: s=>`<a download="workflow.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({steps:steps(s)},null,2))}">${t('Download plan','構成案を保存')} ↓ JSON</a>`,
  result: s=>t(`${steps(s).length} steps · Choose what happens after the build.`,`全${steps(s).length}工程・実装後の処理を選んでください。`)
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

const projects = [cedar,resume,katsuo,memory,browserAgent,alpha,diy,transit];
for (const project of projects) {
  project.slug = project.name.toLowerCase().replaceAll(' ', '-');
  project.state = {...project.initial};
}
