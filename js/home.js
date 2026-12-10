// 担当：ゆう

const homeStyles = document.createElement('style');
homeStyles.textContent = `
  .warning {
    margin: 0 0 16px;
    padding: 12px 16px;
    border: 1px solid;
    border-radius: 8px;
    font-weight: bold;
  }
  .warning-yellow {
    border-color: #e6b800;
    background: #fff8d6;
    color: #705600;
  }
  .warning-red {
    border-color: #c62828;
    background: #ffebee;
    color: #b71c1c;
  }
  .home-dashboard {
    max-width: 900px;
    margin: 0 auto;
  }
  .home-dashboard h1 {
    margin: 0 0 16px;
  }
  .home-primary-grid {
    display: grid;
    grid-template-columns: minmax(280px, 1.2fr) minmax(240px, 0.8fr);
    gap: 16px;
    align-items: stretch;
  }
  .home-income-card,
  .home-summary-card,
  .home-section {
    padding: 18px;
    border: 1px solid #e1e5eb;
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 2px 8px rgba(20, 38, 63, 0.05);
  }
  .home-income-card {
    display: grid;
    justify-items: center;
    align-content: center;
    text-align: center;
  }
  .home-income-card h2,
  .home-summary-card h2,
  .home-section h2 {
    margin: 0 0 14px;
    font-size: 18px;
  }
  .home-income-chart {
    position: relative;
    width: min(100%, 280px);
    aspect-ratio: 1;
  }
  .home-income-ring {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .home-income-ring circle {
    fill: none;
    stroke-width: 18;
  }
  .home-income-ring-track {
    stroke: #e8edf5;
  }
  .home-income-ring-progress {
    stroke: #3478d4;
    stroke-linecap: round;
    transition: stroke-dashoffset 350ms ease;
  }
  .home-income-chart-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .home-income-chart-center span {
    color: #667085;
    font-size: 14px;
  }
  .home-income-chart-center strong {
    color: #17365d;
    font-size: clamp(24px, 5vw, 34px);
    line-height: 1.1;
  }
  .home-income-progress {
    margin: 8px 0 0;
    color: #475467;
  }
  .home-side-column {
    display: grid;
    gap: 16px;
  }
  .home-summary-card strong {
    color: #17365d;
    font-size: 24px;
  }
  .home-summary-card p {
    margin: 8px 0 0;
    color: #667085;
  }
  .home-hours-list {
    margin: 0;
    padding-left: 20px;
    line-height: 1.8;
  }
  .home-section {
    margin-top: 16px;
  }
  .home-month-progress-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .home-sample-badge {
    padding: 4px 8px;
    border-radius: 999px;
    background: #fff3d6;
    color: #805c00;
    font-size: 12px;
    font-weight: bold;
  }
  .home-month-progress-track {
    height: 16px;
    overflow: hidden;
    border-radius: 999px;
    background: #e8edf5;
  }
  .home-month-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: #4a9b70;
    transition: width 350ms ease;
  }
  .home-month-progress-values {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 10px 0 0;
    color: #475467;
  }
  .home-month-progress-values strong {
    color: #17365d;
    font-size: 18px;
  }
  .home-month-progress-note {
    margin: 10px 0 0;
    color: #667085;
    font-size: 13px;
  }
  .home-monthly-table {
    width: 100%;
    border-collapse: collapse;
  }
  .home-monthly-table td {
    padding: 9px 4px;
    border-bottom: 1px solid #edf0f4;
  }
  .home-monthly-table td:last-child {
    text-align: right;
  }
  .home-jobs-list {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .home-jobs-list li {
    display: grid;
    gap: 4px;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: #fff;
  }
  .home-jobs-list span {
    color: #666;
    font-size: 14px;
  }
  @media (max-width: 640px) {
    .home-primary-grid {
      grid-template-columns: 1fr;
    }
    .home-income-card {
      padding: 16px 12px;
    }
    .home-income-chart {
      width: min(100%, 250px);
    }
  }
`;
document.head.appendChild(homeStyles);

// 仮の数字（あとで calc.js の計算結果に入れ替える）
const homeDummy = {
  warning: 'yellow',       // 'none'＝なし、'yellow'＝黄、'red'＝赤
  hoursLeft: [             // 今月あと何時間（バイト先ごと）
    { name: 'バイト先A', hours: 96.0 },
    { name: 'バイト先B', hours: 85.0 }
  ],
  expectedIncome: 519200,  // 見込み年収（円）
  limit: 1500000,          // 上限（円）
  monthProgress: {         // 仮データ（シフト実績の保存後に置き換える）
    earned: 42000,
    target: 115607
  },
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
  let currentYearIncome = 0;
  let jobsLoadError = '';

  try {
    const savedData = loadAppData();
    savedJobs = savedData.jobs;
    currentYearIncome = savedData.currentYearIncome;
  } catch (error) {
    jobsLoadError = `登録済みバイト先を読み込めませんでした: ${error.message}`;
  }

  const limit = data.limit;
  const ratio = limit > 0 ? currentYearIncome / limit : 0;
  const visibleRatio = Math.min(Math.max(ratio, 0), 1);
  const progressPercent = Math.round(ratio * 100);
  const circleLength = 2 * Math.PI * 88;
  const circleOffset = circleLength * (1 - visibleRatio);
  const remainingIncome = Math.max(limit - currentYearIncome, 0);
  const monthTarget = data.monthProgress.target;
  const monthEarned = data.monthProgress.earned;
  const monthRatio = monthTarget > 0 ? monthEarned / monthTarget : 0;
  const monthBarPercent = Math.min(Math.max(monthRatio * 100, 0), 100);
  const monthPercent = Math.round(monthRatio * 100);
  const monthName = `${new Date().getMonth() + 1}月`;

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
    <div class="home-dashboard">
      <h1>ホーム</h1>
      ${warningHtml}
      <div class="home-primary-grid">
        <section class="home-income-card" aria-labelledby="home-income-heading">
          <h2 id="home-income-heading">今年の収入</h2>
          <div class="home-income-chart" role="img" aria-label="今年もらった額 ${yen(currentYearIncome)}、上限 ${yen(limit)}、上限の${progressPercent}パーセント">
            <svg class="home-income-ring" viewBox="0 0 240 240" aria-hidden="true">
              <circle class="home-income-ring-track" cx="120" cy="120" r="88"></circle>
              <circle class="home-income-ring-progress" cx="120" cy="120" r="88"
                stroke-dasharray="${circleLength}"
                stroke-dashoffset="${circleOffset}"
                transform="rotate(-90 120 120)"></circle>
            </svg>
            <div class="home-income-chart-center">
              <span>今年もらった額</span>
              <strong>${yen(currentYearIncome)}</strong>
              <span>上限 ${yen(limit)}</span>
            </div>
          </div>
          <p class="home-income-progress">上限の ${progressPercent}%</p>
        </section>

        <div class="home-side-column">
          <section class="home-summary-card">
            <h2>見込み年収</h2>
            <strong>${yen(data.expectedIncome)}</strong>
            <p>上限 ${yen(limit)}</p>
          </section>
          <section class="home-summary-card">
            <h2>上限まで</h2>
            <strong>${yen(remainingIncome)}</strong>
            <p>今月あと何時間</p>
            <ul class="home-hours-list">${hoursHtml}</ul>
          </section>
        </div>
      </div>

      <section class="home-section">
        <div class="home-month-progress-heading">
          <h2>${monthName}の達成状況</h2>
          <span class="home-sample-badge">仮データ</span>
        </div>
        <div class="home-month-progress-track" role="progressbar"
          aria-label="${monthName}の目安に対する達成率"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${monthPercent}">
          <div class="home-month-progress-fill" style="width: ${monthBarPercent}%"></div>
        </div>
        <p class="home-month-progress-values">
          <strong>${yen(monthEarned)}</strong>
          <span>目安 ${yen(monthTarget)}（${monthPercent}%）</span>
        </p>
        <p class="home-month-progress-note">シフト実績が保存できるようになったら、実際の金額に切り替えます。</p>
      </section>

      <section class="home-section">
        <h2>登録済みバイト先</h2>
        <p id="home-jobs-error" class="settings-message settings-error" role="alert" hidden></p>
        <ul id="home-jobs-list" class="home-jobs-list"></ul>
      </section>

      <section class="home-section">
        <h2>月ごとの目安</h2>
        <table class="home-monthly-table"><tbody>${monthlyHtml}</tbody></table>
      </section>
    </div>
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
      (job.timeRate
        ? `・${job.timeRate.start}〜${job.timeRate.end} 平日 ${yen(job.timeRate.weekdayHourlyWage)}` +
          ` / 土日祝 ${yen(job.timeRate.weekendHourlyWage)}`
        : '') +
      `・交通費 ${yen(job.transportationCost)}／回`;
    item.append(name, details);
    jobsList.appendChild(item);
  });
}