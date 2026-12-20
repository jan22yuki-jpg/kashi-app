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
  .home-estimate-year-label {
    margin: 0 0 4px;
    color: #667085;
    font-size: 13px;
  }
  .home-estimate-year {
    width: fit-content;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid #b9c0c8;
    border-radius: 4px;
    background: #fff;
    color: #303740;
    font: inherit;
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
  .home-monthly-table th {
    padding: 8px;
    border-bottom: 1px solid #edf0f4;
    color: #667085;
    font-size: 12px;
    font-weight: 600;
    text-align: left;
  }
  .home-monthly-table th:not(:first-child),
  .home-monthly-table td:not(:first-child) {
    text-align: right;
  }
  .home-monthly-table tr.is-over td {
    color: #b71c1c;
    font-weight: 600;
  }
  .home-over-note {
    display: block;
    font-size: 12px;
    font-weight: 400;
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
  /* 可読性を優先した表示調整（ホーム画面内だけに適用） */
  .home-dashboard {
    max-width: 980px;
  }
  .home-dashboard h1 {
    margin-bottom: 20px;
  }
  .home-data-note {
    margin-bottom: 18px;
    border: 1px solid #dde3e8;
    border-left: 4px solid #3478d4;
    border-radius: 8px;
    background: #f7f9fb;
  }
  .home-income-card,
  .home-summary-card,
  .home-section {
    border: 1px solid #dde2e7;
    border-radius: 12px;
    box-shadow: 0 3px 14px rgba(38, 48, 60, 0.055);
  }
  .home-income-card {
    min-height: 330px;
  }
  .home-income-card h2,
  .home-summary-card h2,
  .home-section h2 {
    color: #1f2935;
  }
  .home-estimate-year-label {
    margin-top: 2px;
  }
  .home-estimate-year {
    min-height: 38px;
    border-radius: 8px;
  }
  .home-income-chart {
    width: min(100%, 250px);
  }
  .home-income-chart-center strong {
    font-size: clamp(28px, 5vw, 34px);
  }
  .home-income-breakdown {
    width: 100%;
    max-width: 420px;
    padding: 9px 12px;
    border-radius: 8px;
    background: #f6f8fa;
    text-align: center;
  }
  .home-summary-card {
    min-height: 158px;
  }
  .home-summary-card strong {
    font-size: clamp(26px, 4vw, 32px);
  }
  .home-section {
    margin-top: 16px;
  }
  .home-month-progress-track {
    height: 14px;
  }
  .home-month-progress-values strong {
    font-size: 20px;
  }
  .home-monthly-table td {
    padding: 14px 10px;
  }
  .home-jobs-list li {
    grid-template-columns: minmax(120px, 0.7fr) minmax(180px, 1.3fr);
    align-items: center;
    min-height: 58px;
    padding: 10px 12px;
    border: 1px solid #e5e9ed;
    border-radius: 8px;
  }
  .home-jobs-list li span {
    text-align: right;
  }
  .home-monthly-toggle {
    border-radius: 8px;
  }
  @media (max-width: 640px) {
    .home-dashboard {
      padding: 0;
    }
    .home-dashboard h1 {
      margin: 4px 0 14px;
    }
    .home-primary-grid {
      gap: 12px;
    }
    .home-income-card {
      min-height: 310px;
    }
    .home-income-chart {
      width: 220px;
    }
    .home-income-breakdown {
      font-size: 12px;
      line-height: 1.8;
    }
    .home-side-column {
      grid-template-columns: 1fr;
    }
    .home-summary-card {
      min-height: 120px;
    }
    .home-section {
      padding: 16px 14px;
    }
    .home-jobs-list li {
      grid-template-columns: 1fr;
      gap: 4px;
    }
    .home-jobs-list li span {
      text-align: left;
    }
  }
`;
document.head.appendChild(homeStyles);

const homeDummy = {};
const homeAnnualLimit = 1500000;

let homeSelectedYear = null;

function homeRender() {
  const yen = n => n.toLocaleString() + '円';   // 519200 → 519,200円
  let savedJobs = [];
  let currentYearIncome = 0;
  let otherIncome = 0;
  let expectedIncome = 0;
  let expectedIncomeError = '';
  let selectedYearShiftIncome = 0;
  let jobsLoadError = '';
  let targetResult = null;
  let hoursLeftByJob = [];
  let paidApplies = true;   // 「今年もらった額」を表示する年の収入に入れるか
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const todayStr = getDefaultTodayStr();
  const monthName = `${currentMonth}月`;
  let monthly = [];
  let monthProgress = null;
  let warning = null;

  try {
    const savedData = loadData();
    savedJobs = Array.isArray(savedData.jobs) ? savedData.jobs : [];
    currentYearIncome = savedData.settings.paidSoFar ?? 0;
    otherIncome = savedData.settings.otherIncome ?? 0;
  } catch (error) {
    jobsLoadError = `登録済みバイト先を読み込めませんでした: ${error.message}`;
  }

  if (!jobsLoadError) {
    try {
      const savedData = loadData();
      const targetData = {
        ...savedData,
        limit: homeAnnualLimit,
        settings: {
          ...savedData.settings,
          limit: homeAnnualLimit,
          paidSoFar: currentYearIncome + otherIncome
        }
      };
      if (homeSelectedYear === null) {
        homeSelectedYear = computeTargetForYear(targetData, todayStr).targetYear;
      }
      targetResult = computeTargetForYear(
        targetData,
        todayStr,
        homeSelectedYear
      );
      hoursLeftByJob = targetHoursLeft(targetData, todayStr);
      expectedIncome = targetResult.estimatedAnnualIncome;

      // 入力日の年が表示する年より前なら、もらった額は入らない（target.js と同じルール）
      const paidInputDate = savedData.settings.paidInputDate;
      const paidYear = paidInputDate ? Number(paidInputDate.slice(0, 4)) : homeSelectedYear;
      paidApplies = paidYear >= homeSelectedYear;
      selectedYearShiftIncome = targetResult.normalizedShifts
        .filter(s => s.payYear === homeSelectedYear && targetResult.isAfterInputDate(s.payday))
        .reduce((sum, s) => sum + s.amount, 0);

      const currentMonthData = targetResult.monthList.find(month =>
        month.year === currentYear && month.month === currentMonth
      );
      monthProgress = currentMonthData
        ? { target: currentMonthData.target, earned: currentMonthData.registeredAmount }
        : null;
      monthly = targetResult.monthList.map(m => ({
        month: `${m.year}年${m.month}月`,
        target: m.target,
        earned: m.registeredAmount
      }));

      if (targetResult.warningLevel === 'red') {
        warning = {
          className: 'warning-red',
          message: expectedIncome > homeAnnualLimit
            ? `見込み年収が上限を${yen(expectedIncome - homeAnnualLimit)}超える見込みです`
            : `見込み年収が上限の${yen(homeAnnualLimit)}に達する見込みです`
        };
      } else if (targetResult.warningLevel === 'yellow') {
        warning = {
          className: 'warning-yellow',
          message: monthly
            .filter(m => m.earned > m.target)
            .map(m => `${m.month}は目安を${yen(m.earned - m.target)}超えています`)
            .join(' / ')
        };
      }
    } catch (error) {
      expectedIncomeError = `見込み年収を計算できませんでした: ${error.message}`;
    }
  }
  if (homeSelectedYear === null) {
    homeSelectedYear = currentYear;
  }

  const displayedSalary = paidApplies ? currentYearIncome : 0;
  const displayedOtherIncome = paidApplies ? otherIncome : 0;
  const shiftIncome = selectedYearShiftIncome;
  const totalIncome = displayedSalary + shiftIncome + displayedOtherIncome;
  const ratio = totalIncome / homeAnnualLimit;
  const visibleRatio = Math.min(Math.max(ratio, 0), 1);
  const circleLength = 2 * Math.PI * 88;
  const circleOffset = circleLength * (1 - visibleRatio);
  const remainingIncome = Math.max(0, homeAnnualLimit - 1 - expectedIncome);
  const monthTarget = monthProgress ? monthProgress.target : 0;
  const monthEarned = monthProgress ? monthProgress.earned : 0;
  const monthRatio = monthTarget > 0 ? monthEarned / monthTarget : 0;
  const monthBarPercent = Math.min(Math.max(monthRatio * 100, 0), 100);
  const monthPercent = Math.round(monthRatio * 100);
  const incomeProgressClass = ratio >= 1
    ? 'is-over-limit'
    : ratio >= 0.8
      ? 'is-near-limit'
      : '';

  const warningHtml = warning
    ? `<p class="warning ${warning.className}" role="alert">⚠ ${warning.message}</p>`
    : '';
  const currentYearForOptions = new Date().getFullYear();
  const yearOptions = Array.from({ length: 6 }, (_, index) => currentYearForOptions + index);
  if (!yearOptions.includes(homeSelectedYear)) yearOptions.push(homeSelectedYear);
  yearOptions.sort((a, b) => a - b);
  const yearOptionsHtml = yearOptions
    .map(year => `<option value="${year}"${year === homeSelectedYear ? ' selected' : ''}>${year}年</option>`)
    .join('');

  const monthlyRowsHtml = monthly
    .map((m, index) => {
      const over = Math.max(0, m.earned - m.target);
      // 目安が0円で登録がある月は、割合が出せないので「超過」だけ出す
      const rateText = m.target > 0 ? `${Math.round((m.earned / m.target) * 100)}%` : (m.earned > 0 ? '―' : '0%');
      const overNote = over > 0 ? `<span class="home-over-note">${yen(over)}超過</span>` : '';
      return `<tr${over > 0 ? ' class="is-over"' : ''}${index >= 3 ? ' hidden' : ''}>` +
        `<td>${m.month}</td><td>${yen(m.target)}</td><td>${yen(m.earned)}</td>` +
        `<td>${rateText}${overNote}</td></tr>`;
    })
    .join('');
  const monthlyHtml = monthly.length > 0
    ? `<table class="home-monthly-table">
        <thead><tr><th>月</th><th>目安</th><th>登録額</th><th>達成率</th></tr></thead>
        <tbody id="home-monthly-table-body">${monthlyRowsHtml}</tbody></table>
      ${monthly.length > 3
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
      <p class="home-data-note">表示する年の収入合計と見込み年収を表示します。見込み年収は登録済みシフトと計算ルールから計算します。</p>
      <div class="home-primary-grid">
        <section class="home-income-card" aria-labelledby="home-income-heading">
          <h2 id="home-income-heading">${homeSelectedYear}年の収入</h2>
          <label class="home-estimate-year-label" for="home-estimate-year">表示する年</label>
          <select id="home-estimate-year" class="home-estimate-year">${yearOptionsHtml}</select>
          <div class="home-income-chart" role="img" aria-label="${homeSelectedYear}年の収入合計 ${yen(totalIncome)}、年収上限 ${yen(homeAnnualLimit)}">
            <svg class="home-income-ring" viewBox="0 0 240 240" aria-hidden="true">
              <circle class="home-income-ring-track" cx="120" cy="120" r="88"></circle>
              <circle class="home-income-ring-progress ${incomeProgressClass}" cx="120" cy="120" r="88"
                stroke-dasharray="${circleLength}"
                stroke-dashoffset="${circleOffset}"
                transform="rotate(-90 120 120)"></circle>
            </svg>
            <div class="home-income-chart-center">
              <span>${homeSelectedYear}年の収入合計</span>
              <strong>${yen(totalIncome)}</strong>
              <span>年収上限 ${yen(homeAnnualLimit)}</span>
            </div>
          </div>
          <p class="home-income-breakdown">給料 ${yen(displayedSalary)} ＋ シフト ${yen(shiftIncome)} ＋ その他 ${yen(displayedOtherIncome)}</p>
        </section>

        <div class="home-side-column">
          <section class="home-summary-card">
            <h2>${homeSelectedYear}年の見込み年収</h2>
            <strong>${yen(expectedIncome)}</strong>
            <p>${expectedIncomeError || `月平均 ${yen(Math.floor(expectedIncome / 12))}`}</p>
          </section>
          <section class="home-summary-card">
            <h2>上限まで</h2>
            <strong>${expectedIncomeError ? '—' : yen(remainingIncome)}</strong>
            <p>あと何時間（職場ごと）</p>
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

  document.getElementById('home-estimate-year').addEventListener('change', event => {
    homeSelectedYear = Number(event.target.value);
    homeRender(homeDummy);
  });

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

  savedJobs.forEach((job, index) => {
    const jobId = job.id ?? job.jobId ?? `job-${index}`;
    const jobHours = hoursLeftByJob.find(hours =>
      String(hours.jobId) === String(jobId)
    );
    const hoursItem = document.createElement('li');
    // 給料日が来年になるバイト先は「2027年分」のように年を添える
    const targetYearLabel = jobHours && jobHours.targetYear !== currentYear
      ? `（${jobHours.targetYear}年分）`
      : '';
    hoursItem.textContent = jobHours
      ? `${job.name}：あと${jobHours.hours.toFixed(1)}時間${targetYearLabel}`
      : `${job.name}：今月の目安を計算できませんでした`;
    hoursList.appendChild(hoursItem);

    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = job.name;
    const details = document.createElement('span');
    details.textContent =
      `時給 ${yen(job.money)}・交通費 ${yen(job.transport ?? 0)}／回`;
    item.append(name, details);
    jobsList.appendChild(item);
  });
}

window.addEventListener('storage', event => {
  if (event.key === 'kashiApp' || event.key === null) {
    const homeSection = document.getElementById('home');
    if (homeSection && !homeSection.hidden) {
      homeRender(homeDummy);
    }
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => homeRender(homeDummy), { once: true });
} else {
  homeRender(homeDummy);
}