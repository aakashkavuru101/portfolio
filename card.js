const language = document.querySelector('#lang');
const copy = document.querySelectorAll('[data-ja]');
for (const element of copy) element.dataset.en = element.textContent;

const ink = '#102a24';
const green = '#006a41';
const orange = '#f17c5a';
const paper = '#faf8f0';
const mint = '#c4e2cb';
const t = (en, ja) => document.documentElement.lang === 'ja' ? ja : en;

// The illustrations use a shared coordinate system and local, illustrative data.
function label(x, y, value, size = 15, color = ink, anchor = 'middle') {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
}

function box(x, y, width, height, color, radius = 6) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${color}"/>`;
}

function forest(split) {
  let canopy = '';
  let overlay = '';
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 24; col++) {
      const seed = row * 77 + col * 11;
      const x = col * 18 + 5 * Math.sin(seed);
      const y = row * 18 + 4 * Math.cos(seed);
      const cedar = x < 170 + 62 * Math.sin(y / 40) || x > 315 + y / 3;
      const tone = cedar ? ['#105340', green, '#347559'] : ['#779962', '#9cb775', '#539163'];
      const radius = 13 + 3 * Math.cos(seed * 4);
      canopy += `<circle cx="${x}" cy="${y}" r="${radius}" fill="${tone[seed % 3]}" stroke="${ink}" stroke-opacity=".22"/>
        <circle cx="${x - 3}" cy="${y - 4}" r="6" fill="white" opacity=".09"/>`;
      overlay += cedar
        ? `<path d="M${x} ${y - 6}l6 11h-12z" fill="${orange}"/>`
        : `<circle cx="${x}" cy="${y}" r="4" fill="${mint}"/>`;
    }
  }
  const edge = 400 - split * 4;
  return canopy + `<clipPath id="reveal"><rect x="${edge}" width="400" height="214"/></clipPath>
    <g clip-path="url(#reveal)">${box(0, 0, 400, 214, ink, 0)}${overlay}</g>
    <path id="boundary" d="M${edge} 0v214" stroke="white" stroke-width="2"/>` +
    box(78, 169, 244, 33, paper, 16) +
    label(200, 191, t('▲ Cedar     ● Broadleaf', '▲ スギ　　● 広葉樹'), 15);
}

function jobs(priority) {
  const roles = [
    [t('LLM evaluation', 'LLM評価'), 'Tokyo', 96, 48],
    [t('AI engineer', 'AIエンジニア'), 'Nagoya', 82, 98],
    [t('ML platform', 'ML基盤'), 'Osaka', 73, 70]
  ];
  return roles.sort((a, b) => b[priority + 2] - a[priority + 2]).map((role, index) => {
    const y = 36 + index * 64;
    const score = role[priority + 2];
    return label(28, y, role[0], 18, paper, 'start') +
      label(286, y, role[1], 14, mint, 'end') + label(372, y, score, 22, paper, 'end') +
      box(28, y + 12, 344, 10, '#376153') + box(28, y + 12, score * 3.44, 10, index ? mint : orange);
  }).join('');
}

function workflow(step) {
  const stages = [t('Spec', '仕様'), t('Tests', 'テスト'), t('Review', 'レビュー'), 'PR'];
  const artifacts = ['search.spec.md', 'search.test.ts', 'review.md', 'PR #24'];
  return box(30, 30, 340, 93, paper) + box(30, 30, 8, 93, green) +
    label(200, 71, artifacts[step], 26) +
    label(200, 101, [t('Requirement added', '要件を追加'), t('Test passed', 'テスト成功'), t('Approved', '承認済み'), t('Ready to merge', 'マージ可能')][step], 16, green) +
    box(50, 153, 300, 4, paper) + box(50, 153, step * 100, 4, ink) +
    stages.map((name, i) => {
      const x = 50 + i * 100;
      return `<circle cx="${x}" cy="155" r="13" fill="${i <= step ? ink : paper}"/>` +
        (i === step ? label(x, 161, '✓', 16, paper) : '') + label(x, 193, name, 15);
    }).join('');
}

function memory(topic) {
  const notes = [t('Nagoya', '名古屋'), 'Python', t('Rail pass', '定期券'), 'DuckDB', t('Aichi', '愛知'), 'Parquet'];
  return notes.map((note, i) => {
    const x = i % 2 ? 331 : 69;
    const y = 43 + Math.floor(i / 2) * 64;
    const active = i % 2 === topic;
    return `<path d="M${x} ${y} Q200 ${y} 200 107" stroke="${active ? green : '#9bbba6'}" stroke-width="${active ? 3 : 1}" fill="none"/>` +
      box(x - 49, y - 18, 98, 36, active ? green : paper, 18) + label(x, y + 5, note, 15, active ? paper : ink);
  }).join('') + `<circle cx="200" cy="107" r="47" fill="${ink}"/>` +
    label(200, 105, t('Recall', '想起'), 16, mint) + label(200, 129, '3 / 6', 18, paper);
}

function browser(action) {
  const stops = [t('Nagoya', '名古屋'), t('Kanayama', '金山'), t('Atsuta', '熱田')];
  const shown = action === 1 ? [1] : [0, 1, 2];
  return box(35, 19, 330, 176, paper, 12) +
    label(55, 46, '●  ●  ●', 13, green, 'start') + label(330, 46, 'local / transit', 14, ink, 'end') +
    box(52, 60, 296, 34, mint) + label(65, 82, action === 1 ? stops[1] : t('All stations', 'すべての駅'), 15, green, 'start') +
    shown.map((i, row) => label(65, 119 + row * 27, stops[i], 16, ink, 'start') +
      label(332, 119 + row * 27, ['09:05', '09:11', '09:16'][i], 16, ink, 'end')).join('') +
    (action === 2 ? box(127, 98, 222, 86, ink) + label(238, 135, '09:05 → 09:16', 22, paper) +
      label(238, 163, t('11 minutes', '11分'), 18, orange) : '');
}

function remediation(step) {
  const items = [t('Flagged', '検出'), t('Updated', '更新'), t('Verified', '確認')];
  return `<path d="M34 40L111 16L188 40V102Q188 156 111 195Q34 156 34 102Z" fill="${step === 2 ? mint : orange}"/>` +
    label(111, 130, ['!', '↻', '✓'][step], 82) +
    items.map((name, i) => box(215, 36 + i * 53, 159, 39, step >= i ? paper : '#315147', 20) +
      label(294, 61 + i * 53, name, 16, step >= i ? ink : mint)).join('');
}

function harness(flags) {
  const steps = [t('Plan', '計画'), t('Build', '実装')];
  if (flags & 1) steps.push(t('Test', 'テスト'));
  if (flags & 2) steps.push(t('Review', 'レビュー'));
  if (flags & 4) steps.push(t('Report', '報告'));
  const positions = [[70, 61], [200, 61], [330, 61], [330, 153], [200, 153]];
  return `<polyline points="${positions.slice(0, steps.length).join(' ')}" stroke="${green}" stroke-width="5" fill="none"/>` +
    steps.map((name, i) => {
      const [x, y] = positions[i];
      return box(x - 52, y - 25, 104, 50, i < 2 ? ink : green, 10) + label(x, y + 6, name, 16, paper);
    }).join('') + label(70, 163, String(steps.length).padStart(2, '0'), 44, green);
}

function timetable(minutes) {
  const hours = Math.floor(minutes / 60);
  const time = hour => String(hour).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  return label(100, 57, t('Friday service', '金曜ダイヤ'), 16) +
    label(300, 57, hours >= 24 ? t('Saturday', '土曜日') : t('Friday', '金曜日'), 16) +
    label(100, 124, time(hours), 47) + label(200, 118, '→', 25) + label(300, 124, time(hours % 24), 47) +
    box(34, 164, 332, 4, paper) + [0, 1, 2, 3, 4].map(i => `<circle cx="${34 + i * 83}" cy="166" r="5" fill="${ink}"/>`).join('') +
    `<circle cx="${34 + (minutes - 1320) * 332 / 240}" cy="166" r="11" fill="${green}" stroke="${paper}" stroke-width="3"/>`;
}

const projects = [
  {
    name: 'Cedar-llm', private: true, draw: forest, background: ink,
    description: ['Maps tree species from aerial imagery in Tottori, Japan.', '鳥取県の航空写真から樹種の分布を地図にします。'],
    control: ['Reveal the species map', '樹種マップを表示'], range: [0, 100, 1], value: 45,
    result: value => t(`${value}% of the map revealed`, `マップの表示範囲 ${value}%`)
  },
  {
    name: 'resume-agent', draw: jobs, background: ink,
    description: ['Finds and ranks jobs in Japan on your computer. Pick a priority to reorder three sample roles.', '日本の求人をローカルで検索・評価します。優先条件で3件の求人例を並べ替えられます。'],
    choices: [['Skills', 'スキル'], ['Near Nagoya', '名古屋周辺']],
    results: [['Top match · LLM evaluation in Tokyo', '第1位　東京のLLM評価職'], ['Top match · AI engineer in Nagoya', '第1位　名古屋のAIエンジニア職']]
  },
  {
    name: 'Katsuo', draw: workflow, background: orange,
    description: ['Takes a coding agent from a spec through test-driven development and independent review to a pull request.', '仕様からテスト駆動開発と独立レビューを経て、プルリクエストを作成します。'],
    choices: [['Spec', '仕様'], ['TDD', 'テスト'], ['Review', 'レビュー'], ['PR', 'PR']],
    results: [
      ['Define what an empty search should return.', '空の検索結果の表示方法を決めます。'],
      ['Write a failing test, then implement the empty state.', '失敗するテストを書き、結果が空の画面を実装します。'],
      ['An independent reviewer checks the change against the spec.', '別のレビュアーが仕様と変更内容を照合します。'],
      ['Submit the change and its tests for approval.', '変更とテストをプルリクエストにまとめます。']
    ]
  },
  {
    name: 'Cognitive-Harness', private: true, draw: memory, background: mint,
    description: ['Helps an agent recall relevant context. Switch tasks to see which memories it brings back.', 'タスクを切り替えると、エージェントが呼び出す記憶が変わります。'],
    choices: [['Plan a trip', '旅程を作る'], ['Build a pipeline', 'データ処理']],
    results: [['Recall destinations and travel documents.', '行き先と乗車券の情報を参照します。'], ['Recall the language, database and file format.', '開発言語、データベース、ファイル形式を参照します。']]
  },
  {
    name: 'agent-fast', draw: browser, background: green,
    description: ['Gives AI agents a local browser with secure defaults. Try a task on this sample station page.', '安全性を重視したローカルブラウザで、駅の案内ページの操作を試せます。'],
    choices: [['Read', '読取'], ['Filter', '絞込'], ['Summarize', '要約']],
    results: [['Read three departures from the page.', '3駅の発車時刻を読み取りました。'], ['Find the Kanayama departure.', '金山駅の発車時刻を抽出しました。'], ['Calculate the time from Nagoya to Atsuta.', '名古屋から熱田までの時間を計算しました。']]
  },
  {
    name: 'Alpha', private: true, draw: remediation, background: ink,
    description: ['Explores what happens after a security alert. Walk through a sample dependency update.', 'セキュリティ通知の後、依存パッケージを更新する流れを体験できます。'],
    choices: [['Alert', '通知'], ['Fix', '修正'], ['Verify', '確認']],
    results: [['A project uses an outdated library.', '古いライブラリが見つかりました。'], ['Apply the patch and refresh the lockfile.', 'パッチを適用し、ロックファイルを更新します。'], ['Recheck the dependency and run the project tests.', '依存関係を再確認し、テストを実行します。']]
  },
  {
    name: 'DIY-harness', draw: harness, background: mint, multiple: true, value: 3,
    description: ['Builds a custom workflow for a coding agent. Toggle the steps your project needs.', 'プロジェクトに必要な工程を選び、エージェントの実行手順を組み立てます。'],
    choices: [['Tests', 'テスト'], ['Review', 'レビュー'], ['Report', '報告']],
    result: flags => {
      const count = 2 + [1, 2, 4].filter(bit => flags & bit).length;
      return t(`${count} steps in your workflow`, `選択した工程は合計${count}ステップです`);
    }
  },
  {
    name: 'Aichi Transit', draw: timetable, background: orange,
    description: ['Preserves late-night times in Japanese transit data. Drag past midnight to try a test case for a planned bilingual LLM benchmark.', '日本の時刻表にある深夜の時刻を保持します。日英のLLM評価に向けた例で、日付の変化を確認できます。'],
    control: ['Friday timetable', '金曜の時刻表'], range: [1320, 1560, 10], value: 1510,
    result: minutes => {
      const time = String(Math.floor(minutes / 60) % 24).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
      return minutes >= 1440 ? t(`Board Saturday at ${time} on Friday’s service.`, `金曜ダイヤの土曜日 ${time} に乗車します。`) :
        t(`Board Friday at ${time}.`, `金曜日 ${time} に乗車します。`);
    }
  }
];

function projectCard(project) {
  const article = document.createElement('article');
  const {name, draw, range, choices} = project;
  const source = project.private ? `<small>${t('Private', '非公開')}</small>` :
    draw === timetable ? '' : `<a href="https://github.com/aakashkavuru101/${name}" aria-label="${name} GitHub">GitHub ↗</a>`;
  const controls = range
    ? `<label>${t(...project.control)}<input type="range" min="${range[0]}" max="${range[1]}" step="${range[2]}" value="${project.value}"></label>`
    : choices.map(choice => `<button type="button">${t(...choice)}</button>`).join('');
  article.innerHTML = `
    <div class="project-title"><h3>${name}</h3>${source}</div>
    <p>${t(...project.description)}</p>
    <svg class="scene" viewBox="0 0 400 214" aria-hidden="true" style="background:${project.background}"></svg>
    <div class="controls" role="group" aria-label="${name}">${controls}</div>
    <output aria-live="polite"></output>`;
  const buttons = article.querySelectorAll('button');
  const slider = article.querySelector('input');
  const scene = article.querySelector('.scene');
  const output = article.querySelector('output');
  function update(value) {
    project.value = value;
    // Keep the hundreds of tree shapes in place while dragging the map divider.
    const reveal = draw === forest && scene.querySelector('#reveal rect');
    if (reveal) {
      const edge = 400 - value * 4;
      reveal.setAttribute('x', edge);
      scene.querySelector('#boundary').setAttribute('d', `M${edge} 0v214`);
    } else {
      scene.innerHTML = draw(value);
    }
    buttons.forEach((button, i) => {
      const selected = project.multiple ? Boolean(value & (1 << i)) : value === i;
      button.setAttribute('aria-pressed', String(selected));
    });
    output.textContent = project.result ? project.result(value) : t(...project.results[value]);
    if (slider) slider.setAttribute('aria-valuetext', output.textContent);
  }
  if (slider) slider.addEventListener('input', () => update(slider.valueAsNumber));
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => update(project.multiple ? project.value ^ (1 << i) : i));
  });
  update(project.value ?? 0);
  return article;
}

function setLanguage(locale) {
  document.documentElement.lang = locale;
  for (const element of copy) element.textContent = element.dataset[locale];
  language.lang = locale === 'ja' ? 'en' : 'ja';
  language.textContent = locale === 'ja' ? 'English' : '日本語';
  document.querySelector('#projects').replaceChildren(...projects.map(projectCard));
}

setLanguage(navigator.language.startsWith('ja') ? 'ja' : 'en');
language.addEventListener('click', () => setLanguage(language.lang));
const dialog = document.querySelector('dialog');
document.querySelector('#show').addEventListener('click', () => dialog.showModal());
