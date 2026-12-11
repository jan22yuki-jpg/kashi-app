// 担当：ゆう

const homeStyles = document.createElement('style');
homeStyles.textContent = `
  .warning {
    margin: 0 0 14px;
    padding: 10px 12px;
    border: 1px solid;
    border-radius: 4px;
    font-weight: 600;
    line-height: 1.5;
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
  .home-data-note {
    margin: 0 0 16px;
    padding: 8px 10px;
    border-left: 3px solid #9aa8b8;
    background: #f5f6f7;
    color: #505a66;
    font-size: 14px;
    line-height: 1.6;
  }
  .home-dashboard {
    max-width: 900px;
    margin: 0 auto;
    color: #252a30;
    line-height: 1.55;
  }
  .home-dashboard h1 {
    margin: 0 0 16px;
    color: #252a30;
    font-size: clamp(26px, 5vw, 32px);
  }
  .home-primary-grid {
    display: grid;
    grid-template-columns: minmax(280px, 1.15fr) minmax(240px, 0.85fr);
    gap: 14px;
    align-items: stretch;
  }
  .home-income-card,
  .home-summary-card,
  .home-section {
    padding: 18px;
    border: 1px solid #d8dce1;
    border-radius: 5px;
    background: #fff;
  }
  .home-income-card {
    display: grid;
    justify-items: center;
    align-content: center;
    text-align: center;
    min-height: 300px;
  }
  .home-income-card h2,
  .home-summary-card h2,
  .home-section h2 {
    margin: 0 0 16px;
    color: #303740;
    font-size: 18px;
    line-height: 1.4;
  }
  .home-income-chart {
    position: relative;
    width: min(100%, 290px);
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
    stroke: #e2e5e8;
  }
  .home-income-ring-progress {
    stroke: #3478d4;
    stroke-linecap: round;
    transition: stroke-dashoffset 350ms ease;
  }
  .home-income-ring-progress.is-near-limit {
    stroke: #d99716;
  }
  .home-income-ring-progress.is-over-limit {
    stroke: #c62828;
  }
  .home-income-chart-center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .home-income-chart-center span {
    color: #667085;
    font-size: 15px;
  }
  .home-income-chart-center strong {
    color: #273746;
    font-size: clamp(25px, 5vw, 36px);
    line-height: 1.1;
  }
  .home-income-progress {
    margin: 10px 0 0;
    color: #475467;
    font-weight: 600;
  }
  .home-income-breakdown {
    margin: 6px 0 0;
    color: #667085;
    font-size: 13px;
  }
  .home-side-column {
    display: grid;
    gap: 14px;
  }
  .home-summary-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 130px;
  }
  .home-summary-card h2 {
    margin-bottom: 8px;
  }
  .home-summary-card strong {
    color: #273746;
    font-size: clamp(24px, 4vw, 30px);
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .home-summary-card p {
    margin: 6px 0 0;
    color: #667085;
    font-size: 14px;
  }
  .home-hours-list {
    display: grid;
    gap: 6px;
    margin: 8px 0 0;
    padding: 0;
    color: #475467;
    font-size: 14px;
    list-style: none;
  }
  .home-section {
    margin-top: 14px;
  }
  .home-month-progress-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .home-month-progress-track {
    height: 12px;
    overflow: hidden;
    border-radius: 999px;
    background: #e8edf5;
  }
  .home-month-progress-fill {
    height: 100%;
    border-radius: inherit;
    background: #587a68;
    transition: width 350ms ease;
  }
  .home-month-progress-values {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 12px 0 0;
    color: #475467;
    align-items: baseline;
  }
  .home-month-progress-values strong {
    color: #273746;
    font-size: 18px;
  }
  .home-month-progress-note {
    margin: 12px 0 0;
    color: #667085;
    font-size: 13px;
    line-height: 1.5;
  }
  .home-monthly-table {
    width: 100%;
    border-collapse: collapse;
  }
  .home-monthly-table td {
    padding: 12px 8px;
    border-bottom: 1px solid #edf0f4;
  }
  .home-monthly-table tr:last-child td {
    border-bottom: 0;
  }
  .home-monthly-table tr:nth-child(even) {
    background: #f8fafc;
  }
  .home-monthly-table td:last-child {
    text-align: right;
  }
  .home-monthly-toggle {
    margin-top: 12px;
    padding: 8px 12px;
    border: 1px solid #cbd2d9;
    border-radius: 4px;
    background: #fff;
    color: #303740;
    font: inherit;
    cursor: pointer;
  }
  .home-monthly-toggle:hover {
    background: #f5f6f7;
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
    gap: 6px;
    padding: 11px 8px;
    border-bottom: 1px solid #e0e3e6;
    background: #fff;
  }
  .home-jobs-list span {
    color: #596579;
    font-size: 14px;
    line-height: 1.5;
  }
  @media (max-width: 640px) {
    .home-dashboard {
      padding: 0 2px;
    }
    .home-primary-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .home-income-card {
      min-height: auto;
      padding: 16px 12px;
    }
    .home-income-chart {
      width: min(100%, 250px);
    }
    .home-side-column {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .home-summary-card,
    .home-section {
      padding: 16px;
    }
    .home-summary-card {
      min-height: 145px;
    }
    .home-summary-card strong {
      font-size: clamp(20px, 6vw, 26px);
    }
    .home-month-progress-values {
      flex-direction: column;
      gap: 4px;
    }
  }
  @media (max-width: 380px) {
    .home-side-column {
      grid-template-columns: 1fr;
    }
    .home-summary-card {
      min-height: auto;
    }
  }
`;
document.head.appendChild(homeStyles);

// 仮の数字（あとで calc.js の計算結果に入れ替える）
const homeDummy = {
  warning: 'none',         // 'none'＝なし、'yellow'＝黄、'red'＝赤
  expectedIncome: 519200,  // 見込み年収（円）
  limit: 1360000,          // 上限（円）
  monthProgress: null,
  monthly: Array.from({ length: 12 }, (_, index) => ({
    month: `${index + 1}月`
  }))
};

// データを受け取って、ホームの画面を作る
function homeRender(data) {
  const yen = n => n.toLocaleString() + '円';   // 519200 → 519,200円
  let savedJobs = [];
  let currentYearIncome = 0;
  let otherIncome = 0;
  let jobsLoadError = '';

  try {
    const savedData = loadAppData();
    savedJobs = savedData.jobs;
    currentYearIncome = savedData.currentYearIncome;
    otherIncome = savedData.otherIncome ?? 0;
  } catch (error) {
    jobsLoadError = `登録済みバイト先を読み込めませんでした: ${error.message}`;
  }

  const totalIncome = currentYearIncome + otherIncome;
  const limit = data.limit;
  const ratio = limit > 0 ? totalIncome / limit : 0;
  const visibleRatio = Math.min(Math.max(ratio, 0), 1);
  const progressPercent = Math.round(ratio * 100);
  const circleLength = 2 * Math.PI * 88;
  const circleOffset = circleLength * (1 - visibleRatio);
  const remainingIncome = Math.max(limit - totalIncome, 0);
  const monthProgress = data.monthProgress;
  const monthTarget = monthProgress ? monthProgress.target : 0;
  const monthEarned = monthProgress ? monthProgress.earned : 0;
  const monthRatio = monthTarget > 0 ? monthEarned / monthTarget : 0;
  const monthBarPercent = Math.min(Math.max(monthRatio * 100, 0), 100);
  const monthPercent = Math.round(monthRatio * 100);
  const monthName = `${new Date().getMonth() + 1}月`;
  const incomeProgressClass = ratio >= 1
    ? 'is-over-limit'
    : ratio >= 0.8
      ? 'is-near-limit'
      : '';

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

  const monthlyRowsHtml = data.monthly
    .map((m, index) => `<tr${index >= 3 ? ' hidden' : ''}><td>${m.month}</td><td>${Number.isFinite(m.target) ? yen(m.target) : '円'}</td></tr>`)
    .join('');
  const monthlyHtml = data.monthly.length > 0
    ? `<table class="home-monthly-table"><tbody id="home-monthly-table-body">${monthlyRowsHtml}</tbody></table>
      ${data.monthly.length > 3
        ? `<button id="home-monthly-toggle" class="home-monthly-toggle"
            type="button" aria-expanded="false" aria-controls="home-monthly-table-body">残りの月を表示</button>`
        : ''}`
    : '<p class="home-month-progress-note">シフトを入力すると月ごとの目安が表示されます。</p>';
  const monthProgressHtml = monthProgress
    ? `<div class="home-month-progress-track" role="progressbar"
        aria-label="${monthName}の目安に対する達成率"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="${monthPercent}">
        <div class="home-month-progress-fill" style="width: ${monthBarPercent}%"></div>
      </div>
      <p class="home-month-progress-values">
        <strong>${yen(monthEarned)}</strong>
        <span>目安 ${yen(monthTarget)}（${monthPercent}%）</span>
      </p>`
    : '<p class="home-month-progress-note">シフトを入力すると今月の達成状況が表示されます。</p>';

  document.getElementById('home').innerHTML = `
    <div class="home-dashboard">
      <h1>ホーム</h1>
      ${warningHtml}
      <p class="home-data-note">今年の収入合計は設定した給料とその他の収入です。見込み年収・残り時間は仮データです。月ごとの金額はシフト入力後に表示します。</p>
      <div class="home-primary-grid">
        <section class="home-income-card" aria-labelledby="home-income-heading">
          <h2 id="home-income-heading">今年の収入</h2>
          <div class="home-income-chart" role="img" aria-label="今年の収入合計 ${yen(totalIncome)}、上限 ${yen(limit)}、上限の${progressPercent}パーセント">
            <svg class="home-income-ring" viewBox="0 0 240 240" aria-hidden="true">
              <circle class="home-income-ring-track" cx="120" cy="120" r="88"></circle>
              <circle class="home-income-ring-progress ${incomeProgressClass}" cx="120" cy="120" r="88"
                stroke-dasharray="${circleLength}"
                stroke-dashoffset="${circleOffset}"
                transform="rotate(-90 120 120)"></circle>
            </svg>
            <div class="home-income-chart-center">
              <span>今年の収入合計</span>
              <strong>${yen(totalIncome)}</strong>
              <span>上限 ${yen(limit)}</span>
            </div>
          </div>
          <p class="home-income-progress">上限の ${progressPercent}%</p>
          <p class="home-income-breakdown">給料 ${yen(currentYearIncome)} ＋ その他 ${yen(otherIncome)}</p>
        </section>

        <div class="home-side-column">
          <section class="home-summary-card">
            <h2>見込み年収</h2>
            <strong>${yen(data.expectedIncome)}</strong>
            <p>仮の計算値・上限 ${yen(limit)}</p>
          </section>
          <section class="home-summary-card">
            <h2>上限まで</h2>
            <strong>${yen(remainingIncome)}</strong>
            <p>今月あと何時間（職場ごと）</p>
            <ul id="home-hours-list" class="home-hours-list"></ul>
          </section>
        </div>
      </div>

      <section class="home-section">
        <div class="home-month-progress-heading">
          <h2>${monthName}の達成状況</h2>
        </div>
        ${monthProgressHtml}
      </section>

      <section class="home-section">
        <h2>登録済みバイト先</h2>
        <p id="home-jobs-error" class="settings-message settings-error" role="alert" hidden></p>
        <ul id="home-jobs-list" class="home-jobs-list"></ul>
      </section>

      <section class="home-section">
        <h2>月ごとの目安</h2>
        ${monthlyHtml}
      </section>
    </div>
  `;

  const monthlyRows = document.querySelectorAll('#home-monthly-table-body tr');
  const monthlyToggle = document.getElementById('home-monthly-toggle');
  if (monthlyToggle) {
    monthlyToggle.addEventListener('click', () => {
      const isExpanded = monthlyToggle.getAttribute('aria-expanded') === 'true';
      monthlyRows.forEach((row, index) => {
        if (index >= 3) row.hidden = isExpanded;
      });
      monthlyToggle.setAttribute('aria-expanded', String(!isExpanded));
      monthlyToggle.textContent = isExpanded ? '残りの月を表示' : '閉じる';
    });
  }

  const jobsList = document.getElementById('home-jobs-list');
  const hoursList = document.getElementById('home-hours-list');
  if (jobsLoadError) {
    const errorMessage = document.getElementById('home-jobs-error');
    errorMessage.textContent = jobsLoadError;
    errorMessage.hidden = false;
    const hoursError = document.createElement('li');
    hoursError.textContent = 'バイト先を読み込めません。設定を確認してください。';
    hoursList.appendChild(hoursError);
    return;
  }

  if (savedJobs.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = '登録がありません。設定からバイト先を追加できます。';
    jobsList.appendChild(emptyMessage);
    const emptyHours = document.createElement('li');
    emptyHours.textContent = '設定からバイト先を登録してください。';
    hoursList.appendChild(emptyHours);
    return;
  }

  savedJobs.forEach(job => {
    const hoursItem = document.createElement('li');
    hoursItem.textContent = `${job.name}：シフト連携後に表示`;
    hoursList.appendChild(hoursItem);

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