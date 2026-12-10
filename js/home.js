// 担当：ゆう

// 仮の数字（あとで calc.js の計算結果に入れ替える）
const homeDummy = {
  warning: 'yellow',       // 'none'＝なし、'yellow'＝黄、'red'＝赤
  hoursLeft: [             // 今月あと何時間（バイト先ごと）
    { name: 'バイト先A', hours: 96.0 },
    { name: 'バイト先B', hours: 85.0 }
  ],
  expectedIncome: 519200,  // 見込み年収（円）
  limit: 1500000,          // 上限（円）
  monthly: [               // 月ごとの目安（円）
    { month: '1月', target: 115607 },
    { month: '2月', target: 115607 },
    { month: '3月', target: 115607 }
  ]
};

// データを受け取って、ホームの画面を作る
function homeRender(data) {
  const yen = n => n.toLocaleString() + '円';   // 519200 → 519,200円
  let savedJobs = [];
  let jobsLoadError = '';

  try {
    savedJobs = loadAppData().jobs;
  } catch (error) {
    jobsLoadError = `登録済みバイト先を読み込めませんでした: ${error.message}`;
  }

  const warning = {
    yellow: {
      className: 'warning-yellow',
      message: '今月は目安を超えています'
    },
    red: {
      className: 'warning-red',
      message: 'このままだと年収が上限を超えます'
    }
  }[data.warning];

  const warningHtml = warning
    ? `<p class="warning ${warning.className}" role="alert">⚠ ${warning.message}</p>`
    : '';

  const hoursHtml = data.hoursLeft
    .map(job => `<li>${job.name}：あと ${job.hours} 時間</li>`)
    .join('');

  const monthlyHtml = data.monthly
    .map(m => `<tr><td>${m.month}</td><td>${yen(m.target)}</td></tr>`)
    .join('');

  document.getElementById('home').innerHTML = `
    ${warningHtml}
    <h2>今月あと何時間</h2>
    <ul>${hoursHtml}</ul>
    <h2>登録済みバイト先</h2>
    <p id="home-jobs-error" class="settings-message settings-error" role="alert" hidden></p>
    <ul id="home-jobs-list" class="home-jobs-list"></ul>
    <h2>見込み年収</h2>
    <p>${yen(data.expectedIncome)}（上限 ${yen(data.limit)}未満）</p>
    <h2>月ごとの目安</h2>
    <table>${monthlyHtml}</table>
  `;

  const jobsList = document.getElementById('home-jobs-list');
  if (jobsLoadError) {
    const errorMessage = document.getElementById('home-jobs-error');
    errorMessage.textContent = jobsLoadError;
    errorMessage.hidden = false;
    return;
  }

  if (savedJobs.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = '登録がありません。設定からバイト先を追加できます。';
    jobsList.appendChild(emptyMessage);
    return;
  }

  savedJobs.forEach(job => {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = job.name;
    const details = document.createElement('span');
    details.textContent =
      `平日 ${yen(job.hourlyWage)}・土日祝 ${yen(job.weekendHourlyWage ?? job.hourlyWage)}` +
      (job.nightRate
        ? `・${job.nightRate.start}〜${job.nightRate.end}は${job.nightRate.multiplier}倍`
        : '') +
      `・交通費 ${yen(job.transportationCost)}／回`;
    item.append(name, details);
    jobsList.appendChild(item);
  });
}

homeRender(homeDummy);