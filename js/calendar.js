// 担当：かし
 
const calendarStyles = document.createElement('style');
calendarStyles.textContent = `
  body.calendar-sheet-open {
    overflow: hidden;
  }
  #calendar {
    max-width: 900px;
    margin: 0 auto;
  }
  .calendar-wrap {
    overflow: hidden;
  }
  .calendar-heading {
    display: grid;
    grid-template-columns: 48px 1fr 48px;
    align-items: center;
    margin-bottom: 12px;
  }
  .calendar-heading h1 {
    margin: 0;
    text-align: center;
    font-size: clamp(22px, 5vw, 28px);
  }
  .calendar-heading select {
    min-height: 44px;
    padding: 2px 6px;
    border: 1px solid #cbd2d9;
    border-radius: 4px;
    background: #fff;
    color: inherit;
    font: inherit;
    font-size: clamp(18px, 5vw, 24px);
    cursor: pointer;
  }
  .calendar-wrap {
    touch-action: pan-y;   /* 縦スクロールはそのまま、横の動きはスワイプに使う */
  }
  .calendar-nav-button {
    width: 48px;
    height: 48px;
    border: 1px solid #cbd2d9;
    border-radius: 4px;
    background: #fff;
    color: #303740;
    font-size: 20px;
    cursor: pointer;
  }
  .calendar-nav-button:hover {
    background: #f5f6f7;
  }
  .calendar-nav-button:focus-visible {
    outline: 3px solid #9bc2f5;
    outline-offset: 2px;
  }
  .calendar-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    border: 1px solid #d8dce1;
  }
  .calendar-table th {
    height: 42px;
    border-right: 1px solid #d8dce1;
    border-bottom: 1px solid #d8dce1;
    background: #f5f6f7;
    color: #505a66;
    font-size: clamp(13px, 3vw, 16px);
  }
  .calendar-table th:last-child,
  .calendar-table td:last-child {
    border-right: 0;
  }
  .calendar-table td {
    height: clamp(72px, 12vw, 110px);
    padding: 8px;
    border-right: 1px solid #d8dce1;
    border-bottom: 1px solid #d8dce1;
    vertical-align: top;
    background: #fff;
    font-size: clamp(16px, 4vw, 20px);
  }
  .calendar-table tr:last-child td {
    border-bottom: 0;
  }
  .calendar-table th:first-child,
  .calendar-table td.calendar-sunday {
    color: #b71c1c;
  }
  .calendar-table th:last-child,
  .calendar-table td.calendar-saturday {
    color: #1a73e8;
  }
  .calendar-table td.calendar-outside {
    background: #fafafa;
  }
  .calendar-table td.calendar-today {
    background: #edf4ff;
  }
  .calendar-table td.calendar-unavailable {
    background: #d5d9de;
  }
  .calendar-period {
    margin-top: 20px;
  }
  .calendar-period h2 {
    margin: 0 0 10px;
    font-size: 18px;
  }
  .calendar-period form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 10px;
    margin-bottom: 10px;
  }
  .calendar-period label {
    display: grid;
    gap: 5px;
    font-weight: bold;
  }
  .calendar-period input,
  .calendar-period button {
    box-sizing: border-box;
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid #b9c0c8;
    border-radius: 4px;
    background: #fff;
    color: #303740;
    font: inherit;
  }
  .calendar-nextyear-mark {
    display: block;
    width: fit-content;
    margin-top: 3px;
    padding: 1px 3px;
    border-radius: 3px;
    background: #8a4b00;
    color: #fff;
    font-size: 10px;
    font-weight: bold;
    white-space: nowrap;
  }
  .calendar-nextyear-note {
    margin: 8px 0 0;
    font-size: 13px;
  }
  .calendar-today-mark {
    display: inline-grid;
    width: 32px;
    height: 32px;
    place-items: center;
    border-radius: 50%;
    background: #3478d4;
    color: #fff;
    font-weight: bold;
  }
  .calendar-day-button {
    display: block;
    width: 100%;
    min-height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .calendar-shift-list {
    display: grid;
    gap: 3px;
    margin-top: 6px;
  }
  .calendar-day-total {
    display: block;
    margin-top: 4px;
    color: #1f2933;
    max-width: 100%;
    overflow: hidden;
    font-size: clamp(8px, 2.8vw, 11px);   /* 画面の幅に合わせて小さくし、折り返さない */
    font-weight: bold;
    line-height: 1.3;
    white-space: nowrap;
  }
  .calendar-day-total-long {
    font-size: clamp(7px, 2.3vw, 10px);   /* 桁が多いとき（例: 100,000円） */
  }
  .calendar-shift-chip {
    display: block;
    overflow: hidden;
    padding: 3px 5px;
    border-left: 3px solid #3478d4;
    background: #edf4ff;
    color: #2f5f99;
    font-size: 11px;
    line-height: 1.25;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .calendar-sheet-backdrop {
    position: fixed;
    z-index: 20;
    inset: 0;
    display: grid;
    align-items: end;
    background: rgba(37, 42, 48, 0.35);
    overscroll-behavior: contain;
  }
  .calendar-sheet-backdrop[hidden] {
    display: none;
  }
  .calendar-sheet {
    max-height: 82vh;
    width: 300px;
    max-width: calc(100% - 32px);
    margin: 0 auto;
    padding: 14px 16px 18px;
    border-radius: 8px 8px 0 0;
    background: #fff;
    overflow-y: auto;
    overscroll-behavior: contain;
    animation: calendar-sheet-up 0.25s ease-out;
  }
  @keyframes calendar-sheet-up {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .calendar-sheet {
      animation: none;
    }
  }
  .calendar-sheet-heading {
    position: sticky;
    z-index: 2;
    top: -14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: -14px -16px 0;
    padding: 14px 16px 10px;
    background: #fff;
  }
  .calendar-sheet h2 {
    margin: 0;
    font-size: 20px;
  }
  .calendar-sheet-close {
    width: 44px;
    height: 44px;
    border: 1px solid #cbd2d9;
    border-radius: 4px;
    background: #fff;
    color: #303740;
    font-size: 20px;
  }
  .calendar-sheet form {
    display: grid;
    gap: 10px;
    margin-top: 12px;
  }
  .calendar-sheet form label {
    gap: 7px;
  }
  .calendar-sheet label {
    display: grid;
    gap: 5px;
    color: #303740;
    font-weight: bold;
  }
  .calendar-sheet input,
  .calendar-sheet select {
    box-sizing: border-box;
    width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid #b9c0c8;
    border-radius: 4px;
    background: #fff;
    font: inherit;
  }
  .calendar-sheet-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .calendar-sheet-actions button {
    min-height: 48px;
    padding: 11px 16px;
    border: 1px solid #1a73e8;
    border-radius: 4px;
    background: #1a73e8;
    color: #fff;
    font: inherit;
    font-weight: bold;
  }
  .calendar-sheet-actions button.secondary {
    border-color: #cbd2d9;
    background: #fff;
    color: #303740;
  }
  .calendar-shift-edit-list {
    display: grid;
    gap: 8px;
    margin: 14px 0 0;
    min-height: 0;
  }
  .calendar-shift-edit-item {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 8px;
    padding: 10px;
    border: 1px solid #d8dce1;
    border-radius: 4px;
  }
  .calendar-shift-actions {
    display: grid;
    gap: 6px;
  }
  .calendar-shift-edit-item button {
    min-height: 40px;
  }
  @media (max-width: 480px) {
    main {
      padding-right: 8px;
      padding-left: 8px;
    }
    .calendar-heading {
      grid-template-columns: 44px 1fr 44px;
    }
    .calendar-nav-button {
      width: 44px;
      height: 44px;
    }
    .calendar-table td {
      height: clamp(62px, 17vw, 82px);
      padding: 5px 2px;
    }
  }
`;
document.head.appendChild(calendarStyles);

// 今表示している年と月（最初は今月）
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth() + 1;   // 1〜12

// 表示している月のカレンダーを作る
function calRender() {
  const firstDay = new Date(calYear, calMonth - 1, 1);
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();  // その月の日数
  const startWeekday = firstDay.getDay();                         // 1日の曜日（0＝日曜）
 
  const today = new Date();
  const isToday = (year, month, day) =>
    year === today.getFullYear() &&
    month === today.getMonth() + 1 &&
    day === today.getDate();
  const data = loadData();
  const shiftByDate = new Map();
  data.shifts.forEach((shift, index) => {
    if (!shiftByDate.has(shift.date)) shiftByDate.set(shift.date, []);
    shiftByDate.get(shift.date).push({ ...shift, index });
  });

  const periods = calendarLoadPeriods();

  const payJobs = loadData().jobs;
  const nextYearJobs = new Set();   // この月に「来年分」の日があるバイト先

  let rows = '';
  let day = 1;
  for (let week = 0; week < 6 && day <= daysInMonth; week++) {
    let cells = '';
    for (let weekday = 0; weekday < 7; weekday++) {
      if ((week === 0 && weekday < startWeekday) || day > daysInMonth) {
        cells += '<td class="calendar-outside"></td>';
      } else {
        const dateKey =
          `${calYear}-${String(calMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const shifts = (shiftByDate.get(dateKey) || []).sort(calendarCompareStart);
        const shiftHtml = shifts.length
          ? `<span class="calendar-shift-list">${shifts.map(shift => {
              const name = calendarGetJobName(shift.jobId);
              return `<span class="calendar-shift-chip">${calendarEscapeHtml(name)} ${calendarEscapeHtml(shift.start)}-${calendarEscapeHtml(shift.end)}</span>`;
            }).join('')}</span>`
          : '';
        // その日の合計金額
        const pays = shifts.map(calendarGetShiftPay);
        const dayTotal = pays.includes(null) ? null : pays.reduce((sum, pay) => sum + pay, 0);
        const totalText = calendarFormatPay(dayTotal);
        const totalHtml = shifts.length
          ? `<span class="calendar-day-total${totalText.length >= 8 ? ' calendar-day-total-long' : ''}">${totalText}</span>`
          : '';
        const isHoliday = calendarIsHoliday(dateKey);
        // 祝日は、土曜でも日曜と同じ赤にする
        const weekdayClass =
          weekday === 0 || isHoliday ? ' calendar-sunday'
          : weekday === 6 ? ' calendar-saturday'
          : '';
        const todayClass = isToday(calYear, calMonth, day) ? ' calendar-today' : '';
        const dayHtml = isToday(calYear, calMonth, day)
          ? `<span class="calendar-today-mark">${day}</span>`
          : day;
        // 入れない期間（開始日と終了日も含む）
        const unavailable = periods.some(p => p.start <= dateKey && dateKey <= p.end);
        const unavailableClass = unavailable ? ' calendar-unavailable' : '';
        // この日に働くと、給料日が翌年になるバイト先
        const nextYearNames = payJobs
          .filter(job => calendarIsPaidNextYear(dateKey, job))
          .map(job => job.name);
        nextYearNames.forEach(name => nextYearJobs.add(name));
        const nextYearHtml = nextYearNames.length
          ? '<span class="calendar-nextyear-mark">来年分</span>'
          : '';
        cells += `<td class="${weekdayClass}${todayClass}${unavailableClass}" aria-label="${calYear}年${calMonth}月${day}日${isHoliday ? '（祝日）' : ''}${unavailable ? '（入れない日）' : ''}">
          <button class="calendar-day-button" type="button" data-calendar-date="${dateKey}">
            ${dayHtml}${nextYearHtml}${totalHtml}${shiftHtml}
          </button>
        </td>`;
        day++;
      }
    }
    rows += `<tr>${cells}</tr>`;
  }
 
  document.getElementById('calendar').innerHTML = `
<div class="calendar-wrap">
  <div class="calendar-heading">
    <button id="calPrev" class="calendar-nav-button" type="button" aria-label="前の月">＜</button>
    <h1>
      <select id="calYearSelect" aria-label="年">${calendarYearOptions()}</select>年
      <select id="calMonthSelect" aria-label="月">${calendarMonthOptions()}</select>月
    </h1>
    <button id="calNext" class="calendar-nav-button" type="button" aria-label="次の月">＞</button>
  </div>
  <table class="calendar-table" aria-label="${calYear}年${calMonth}月のカレンダー">
    <thead>
      <tr><th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  ${nextYearJobs.size
    ? `<p class="calendar-nextyear-note">来年分：給料日が翌年になる日（${[...nextYearJobs].map(calendarEscapeHtml).join('、')}）</p>`
    : ''}
</div>
<section class="calendar-period">
  <h2>入れない期間</h2>
  <form id="calendar-period-form">
    <label>開始日<input id="calendar-period-start" type="date" required></label>
    <label>終了日<input id="calendar-period-end" type="date" required></label>
    <button type="submit">登録</button>
  </form>
  <div id="calendar-period-list" class="calendar-shift-edit-list"></div>
</section>
<div id="calendar-sheet-backdrop" class="calendar-sheet-backdrop" hidden>
  <div class="calendar-sheet" role="dialog" aria-modal="true" aria-labelledby="calendar-sheet-title">
    <div class="calendar-sheet-heading">
      <h2 id="calendar-sheet-title">シフトを登録</h2>
      <button id="calendar-sheet-close" class="calendar-sheet-close" type="button" aria-label="閉じる">×</button>
    </div>
    <form id="calendar-shift-form">
      <label for="calendar-job">バイト先
        <select id="calendar-job" required></select>
      </label>
      <label for="calendar-start">開始時刻
        <input id="calendar-start" type="time" step="60" required>
      </label>
      <label for="calendar-end">終了時刻
        <input id="calendar-end" type="time" step="60" required>
      </label>
      <label for="calendar-break">休憩（分）
        <input id="calendar-break" type="number" min="0" step="1" inputmode="numeric" required>
      </label>
      <div class="calendar-sheet-actions">
        <button type="submit">保存</button>
        <button id="calendar-form-cancel" class="secondary" type="button">キャンセル</button>
      </div>
    </form>
    <div id="calendar-shift-edit-list" class="calendar-shift-edit-list"></div>
  </div>
</div>
  `;
 
  document.querySelectorAll('[data-calendar-date]').forEach(button => {
    button.addEventListener('click', () => calendarOpenShiftSheet(button.dataset.calendarDate));
  });
  document.getElementById('calendar-sheet-close').addEventListener('click', calendarCloseShiftSheet);
  document.getElementById('calendar-form-cancel').addEventListener('click', calendarCloseShiftSheet);
  document.getElementById('calendar-sheet-backdrop').addEventListener('click', event => {
    if (event.target.id === 'calendar-sheet-backdrop') calendarCloseShiftSheet();
  });
  // 時刻や休憩を選び直したらエラー表示を解除する
  ['calendar-start', 'calendar-end', 'calendar-break'].forEach(id => {
    document.getElementById(id).addEventListener('input', () => {
      document.getElementById('calendar-end').setCustomValidity('');
    });
  });
  document.getElementById('calendar-shift-form').addEventListener('submit', event => {
    event.preventDefault();
    const jobSelect = document.getElementById('calendar-job');
    const startInput = document.getElementById('calendar-start');
    const endInput = document.getElementById('calendar-end');
    const breakInput = document.getElementById('calendar-break');

    if (!calendarSelectedDate || !jobSelect.value) return;
    try {
      calcWorkMinutes({
        start: startInput.value,
        end: endInput.value,
        breakMin: Number(breakInput.value)
      });
    } catch (error) {
      endInput.setCustomValidity(error.message);
      endInput.reportValidity();
      return;
    }

    const data = loadData();
    const shift = {
      date: calendarSelectedDate,
      start: startInput.value,
      end: endInput.value,
      breakMin: Number(breakInput.value),
      jobId: jobSelect.value
    };
    // 気になる点があれば、保存前に確認する（OKならそのまま登録）
    const warnings = [];
    const isUnavailable = calendarLoadPeriods().some(
      p => p.start <= calendarSelectedDate && calendarSelectedDate <= p.end
    );
    if (isUnavailable) warnings.push('この日は入れない期間です。');
    const overlaps = calendarFindOverlaps(shift, data.shifts, calendarEditingIndex);
    if (overlaps.length) {
      const list = overlaps.map(o => `${o.date.replaceAll('-', '/')} ${o.start}-${o.end}`).join('、');
      warnings.push(`同じバイト先で、時間が重なるシフトがあります（${list}）。`);
    }
    if (warnings.length &&
        !window.confirm(`${warnings.join('\n')}\nこのまま保存しますか？`)) {
      return;
    }

    if (calendarEditingIndex === null) {
      data.shifts.push(shift);
    } else {
      // 編集中のシフトを置き換える（ほかの項目は残す）
      data.shifts[calendarEditingIndex] = { ...data.shifts[calendarEditingIndex], ...shift };
    }
    saveData(data);
    calendarCloseShiftSheet();
    calRender();
  });

  calendarSetupPeriods();

  // 年・月のダイヤル（スマホでは回して選ぶ形で開く）
  document.getElementById('calYearSelect').addEventListener('change', event => {
    calYear = Number(event.target.value);
    calRender();
  });
  document.getElementById('calMonthSelect').addEventListener('change', event => {
    calMonth = Number(event.target.value);
    calRender();
  });

  // 前の月・次の月
  document.getElementById('calPrev').onclick = () => calendarShiftMonth(-1);
  document.getElementById('calNext').onclick = () => calendarShiftMonth(1);

  // 横スワイプで月を変える（左へ → 次の月、右へ → 前の月）
  const wrap = document.querySelector('.calendar-wrap');
  let touchStart = null;
  wrap.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  wrap.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    // 横に50px以上、かつ縦より十分大きく動いたときだけ
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      calendarShiftMonth(dx < 0 ? 1 : -1);
    }
  });
}
 
// ---- 祝日 ----
// holidays.js の一覧にある年（2026・2027年など）は、その一覧（内閣府の表）を使う。
// 一覧にない年は、祝日法のルールから計算した祝日を使う。
function calendarIsHoliday(dateKey) {
  const year = Number(dateKey.slice(0, 4));
  const listed = typeof HOLIDAY_DATES !== 'undefined' &&
    HOLIDAY_DATES.some(date => date.startsWith(`${year}-`));
  if (listed) return holidayIs(dateKey);
  return calendarGetHolidays(year).has(dateKey);
}

const calendarHolidayCache = new Map();

// その年の祝日（振替休日・国民の休日を含む）を 'YYYY-MM-DD' の集まりで返す
// （2007年以降の祝日法に合わせた計算。2019〜2021年の特例にも対応）
function calendarGetHolidays(year) {
  if (calendarHolidayCache.has(year)) return calendarHolidayCache.get(year);

  const pad = n => String(n).padStart(2, '0');
  const key = (month, day) => `${year}-${pad(month)}-${pad(day)}`;
  const shift = (month, day, n) => {
    const date = new Date(year, month - 1, day + n);
    return key(date.getMonth() + 1, date.getDate());
  };
  // month月の第n月曜日の日にち
  const nthMonday = (month, n) =>
    1 + ((8 - new Date(year, month - 1, 1).getDay()) % 7) + 7 * (n - 1);

  const holidays = new Set();
  const add = (month, day) => holidays.add(key(month, day));

  add(1, 1);                                   // 元日
  add(1, nthMonday(1, 2));                     // 成人の日
  add(2, 11);                                  // 建国記念の日
  if (year >= 2020) add(2, 23);                // 天皇誕生日
  add(3, Math.floor(20.8431 + 0.242194 * (year - 1980)) - Math.floor((year - 1980) / 4));   // 春分の日
  add(4, 29);                                  // 昭和の日
  add(5, 3); add(5, 4); add(5, 5);             // 憲法記念日・みどりの日・こどもの日
  if (year === 2019) { add(5, 1); add(10, 22); }   // 即位に伴う祝日
  // 海の日・山の日・スポーツの日（2020・2021年はオリンピックのため移動）
  if (year === 2020) { add(7, 23); add(7, 24); add(8, 10); }
  else if (year === 2021) { add(7, 22); add(7, 23); add(8, 8); }
  else { add(7, nthMonday(7, 3)); add(8, 11); add(10, nthMonday(10, 2)); }
  add(9, nthMonday(9, 3));                     // 敬老の日
  add(9, Math.floor(23.2488 + 0.242194 * (year - 1980)) - Math.floor((year - 1980) / 4));   // 秋分の日
  add(11, 3);                                  // 文化の日
  add(11, 23);                                 // 勤労感謝の日
  if (year <= 2018) add(12, 23);               // 天皇誕生日（平成）

  // 国民の休日：前日と翌日がどちらも祝日の平日（日曜を除く）
  for (let month = 1; month <= 12; month++) {
    const last = new Date(year, month, 0).getDate();
    for (let day = 1; day <= last; day++) {
      if (holidays.has(key(month, day)) || new Date(year, month - 1, day).getDay() === 0) continue;
      if (holidays.has(shift(month, day, -1)) && holidays.has(shift(month, day, 1))) add(month, day);
    }
  }

  // 振替休日：日曜が祝日なら、次の祝日でない日
  [...holidays].sort().forEach(k => {
    const [y, m, d] = k.split('-').map(Number);
    if (new Date(y, m - 1, d).getDay() !== 0) return;
    let n = 1;
    while (holidays.has(shift(m, d, n))) n++;
    const date = new Date(y, m - 1, d + n);
    if (date.getFullYear() === year) add(date.getMonth() + 1, date.getDate());
  });

  calendarHolidayCache.set(year, holidays);
  return holidays;
}

// 月を n か月ずらす（年をまたいでもよい）
function calendarShiftMonth(n) {
  const index = calYear * 12 + (calMonth - 1) + n;
  calYear = Math.floor(index / 12);
  calMonth = (index % 12) + 1;
  calRender();
}

// 年のダイヤルの選択肢（今年の前後5年と、表示中の年の前後5年）
function calendarYearOptions() {
  const thisYear = new Date().getFullYear();
  const from = Math.min(thisYear, calYear) - 5;
  const to = Math.max(thisYear, calYear) + 5;
  let html = '';
  for (let year = from; year <= to; year++) {
    html += `<option value="${year}"${year === calYear ? ' selected' : ''}>${year}</option>`;
  }
  return html;
}

function calendarMonthOptions() {
  let html = '';
  for (let month = 1; month <= 12; month++) {
    html += `<option value="${month}"${month === calMonth ? ' selected' : ''}>${month}</option>`;
  }
  return html;
}

let calendarSelectedDate = null;
let calendarEditingIndex = null;   // 編集中のシフト（新規登録なら null）

// 入れない期間は loadData() の blockedPeriods に {start, end} の形で保存する
function calendarLoadPeriods() {
  const periods = loadData().blockedPeriods;
  return Array.isArray(periods) ? periods : [];
}

function calendarSavePeriods(periods) {
  const data = loadData();
  data.blockedPeriods = periods;
  saveData(data);
}

// 以前の保存先（kashi-calendar-unavailable）の期間を blockedPeriods へ移す
function calendarMigratePeriods() {
  const oldKey = 'kashi-calendar-unavailable';
  try {
    const old = JSON.parse(localStorage.getItem(oldKey) || 'null');
    if (!Array.isArray(old)) return;
    const merged = new Map();
    [...calendarLoadPeriods(), ...old].forEach(({ start, end }) => {
      merged.set(`${start}_${end}`, { start, end });
    });
    calendarSavePeriods([...merged.values()].sort((a, b) => a.start.localeCompare(b.start)));
    // 保存できたことを確かめてから、古いデータを消す
    const saved = new Set(calendarLoadPeriods().map(p => `${p.start}_${p.end}`));
    if ([...merged.keys()].every(key => saved.has(key))) {
      localStorage.removeItem(oldKey);
    } else {
      console.warn('blockedPeriods に保存できていません。storage.js を確認してください');
    }
  } catch (error) {
    console.warn('以前の入れない期間を移せませんでした', error);
  }
}

// 入れない期間の登録と一覧
function calendarSetupPeriods() {
  const startInput = document.getElementById('calendar-period-start');
  const endInput = document.getElementById('calendar-period-end');
  [startInput, endInput].forEach(input => {
    input.addEventListener('input', () => endInput.setCustomValidity(''));
  });

  document.getElementById('calendar-period-form').addEventListener('submit', event => {
    event.preventDefault();
    if (endInput.value < startInput.value) {
      endInput.setCustomValidity('終了日は開始日以降にしてください。');
      endInput.reportValidity();
      return;
    }
    const periods = calendarLoadPeriods();
    periods.push({ start: startInput.value, end: endInput.value });
    periods.sort((a, b) => a.start.localeCompare(b.start));
    calendarSavePeriods(periods);
    calRender();
  });

  const list = document.getElementById('calendar-period-list');
  calendarLoadPeriods().forEach((period, index) => {
    const item = document.createElement('div');
    item.className = 'calendar-shift-edit-item';
    const text = document.createElement('span');
    text.textContent = `${period.start.replaceAll('-', '/')} 〜 ${period.end.replaceAll('-', '/')}`;
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      const latest = calendarLoadPeriods();
      latest.splice(index, 1);
      calendarSavePeriods(latest);
      calRender();
    });
    item.append(text, deleteButton);
    list.appendChild(item);
  });
}

// シフトの時間帯を、基準日からの分で表す（日またぎは終了を翌日にする）
function calendarShiftRange(shift) {
  const [year, month, day] = shift.date.split('-').map(Number);
  const base = Date.UTC(year, month - 1, day) / 60000;
  const start = calcToMinutes(shift.start);
  let end = calcToMinutes(shift.end);
  if (end <= start) end += 24 * 60;
  return { start: base + start, end: base + end };
}

// 同じバイト先で、時間が重なる登録済みのシフトを探す
// （ちょうど続いているだけ、例: 9-12 と 12-15 は重なりに数えない）
function calendarFindOverlaps(newShift, shifts, ignoreIndex) {
  try {
    const range = calendarShiftRange(newShift);
    return shifts.filter((shift, index) => {
      if (index === ignoreIndex || String(shift.jobId) !== String(newShift.jobId)) return false;
      try {
        const other = calendarShiftRange(shift);
        return range.start < other.end && other.start < range.end;
      } catch (error) {
        return false;
      }
    });
  } catch (error) {
    return [];
  }
}

// 開始時刻が早い順に並べる（'9:00' の形でも正しく比べる）
function calendarCompareStart(a, b) {
  return String(a.start).padStart(5, '0').localeCompare(String(b.start).padStart(5, '0'));
}

function calendarEscapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function calendarGetJob(jobId) {
  return loadData().jobs.find(job => String(job.id) === String(jobId));
}

function calendarGetJobName(jobId) {
  const job = calendarGetJob(jobId);
  return job ? job.name : 'バイト先';
}

// この日の勤務の給料日が翌年なら true（締め日などが未設定のバイト先は false）
function calendarIsPaidNextYear(dateKey, job) {
  try {
    return calcPayDate(dateKey, job).slice(0, 4) > dateKey.slice(0, 4);
  } catch (error) {
    return false;
  }
}

// シフト1件の日給（交通費は含まない）。計算できないときは null
function calendarGetShiftPay(shift) {
  try {
    const job = calendarGetJob(shift.jobId);
    return job ? calcDayPay(shift, job) : null;
  } catch (error) {
    console.warn('日給を計算できませんでした', shift, error);
    return null;
  }
}

function calendarFormatPay(pay) {
  return pay === null ? '金額未計算' : `${pay.toLocaleString('ja-JP')}円`;
}

function calendarOpenShiftSheet(dateKey) {
  calendarSelectedDate = dateKey;
  calendarEditingIndex = null;
  document.querySelector('#calendar-shift-form [type="submit"]').textContent = '保存';
  const backdrop = document.getElementById('calendar-sheet-backdrop');
  const title = document.getElementById('calendar-sheet-title');
  const jobSelect = document.getElementById('calendar-job');
  const startInput = document.getElementById('calendar-start');
  const endInput = document.getElementById('calendar-end');
  const editList = document.getElementById('calendar-shift-edit-list');

  const [year, month, day] = dateKey.split('-').map(Number);
  title.textContent = `${year}年${month}月${day}日のシフト`;

  const data = loadData();
  const options = new Map();
  data.jobs.forEach(job => options.set(String(job.id), job.name));

  jobSelect.replaceChildren();
  if (options.size === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = '設定でバイト先を登録してください';
    jobSelect.appendChild(option);
  } else {
    options.forEach((name, id) => {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = name;
      jobSelect.appendChild(option);
    });
  }
  jobSelect.disabled = options.size === 0;
  startInput.value = '09:00';
  endInput.value = '17:00';
  endInput.setCustomValidity('');
  document.getElementById('calendar-break').value = '0';

  editList.replaceChildren();
  data.shifts
    .map((shift, index) => ({ shift, index }))
    .filter(({ shift }) => shift.date === dateKey)
    .sort((a, b) => calendarCompareStart(a.shift, b.shift))
    .forEach(({ shift, index }) => {
      const item = document.createElement('div');
      item.className = 'calendar-shift-edit-item';
      const text = document.createElement('span');
      const pay = calendarGetShiftPay(shift);
      text.textContent =
        `${calendarGetJobName(shift.jobId)} ${shift.start}-${shift.end}（休憩${shift.breakMin}分） ${calendarFormatPay(pay)}`;
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'secondary';
      deleteButton.textContent = '削除';
      deleteButton.addEventListener('click', () => {
        const latest = loadData();
        latest.shifts.splice(index, 1);
        saveData(latest);
        calendarCloseShiftSheet();
        calRender();
      });
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'secondary';
      editButton.textContent = '編集';
      editButton.addEventListener('click', () => {
        calendarEditingIndex = index;
        jobSelect.value = String(shift.jobId);
        startInput.value = shift.start;
        endInput.value = shift.end;
        endInput.setCustomValidity('');
        document.getElementById('calendar-break').value = String(shift.breakMin ?? 0);
        title.textContent = `${year}年${month}月${day}日のシフトを編集`;
        document.querySelector('#calendar-shift-form [type="submit"]').textContent = '変更を保存';
        startInput.focus();
        backdrop.querySelector('.calendar-sheet').scrollTop = 0;
      });
      const actions = document.createElement('div');
      actions.className = 'calendar-shift-actions';
      actions.append(editButton, deleteButton);
      item.append(text, actions);
      editList.appendChild(item);
    });

  backdrop.hidden = false;
  document.body.classList.add('calendar-sheet-open');
  startInput.focus();
}

function calendarCloseShiftSheet() {
  calendarSelectedDate = null;
  document.getElementById('calendar-sheet-backdrop').hidden = true;
  document.body.classList.remove('calendar-sheet-open');
}

calendarMigratePeriods();
calRender();