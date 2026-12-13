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
      padding: 5px;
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
        const shifts = shiftByDate.get(dateKey) || [];
        const shiftHtml = shifts.length
          ? `<span class="calendar-shift-list">${shifts.map(shift => {
              const name = calendarGetJobName(shift.jobId);
              const pay = calendarGetShiftPay(shift);
              return `<span class="calendar-shift-chip">${calendarEscapeHtml(name)} ${calendarEscapeHtml(shift.start)}-${calendarEscapeHtml(shift.end)} ${pay.toLocaleString('ja-JP')}円</span>`;
            }).join('')}</span>`
          : '';
        const weekdayClass =
          weekday === 0 ? ' calendar-sunday'
          : weekday === 6 ? ' calendar-saturday'
          : '';
        const todayClass = isToday(calYear, calMonth, day) ? ' calendar-today' : '';
        const dayHtml = isToday(calYear, calMonth, day)
          ? `<span class="calendar-today-mark">${day}</span>`
          : day;
        cells += `<td class="${weekdayClass}${todayClass}" aria-label="${calYear}年${calMonth}月${day}日">
          <button class="calendar-day-button" type="button" data-calendar-date="${dateKey}">
            ${dayHtml}${shiftHtml}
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
    <h1>${calYear}年${calMonth}月</h1>
    <button id="calNext" class="calendar-nav-button" type="button" aria-label="次の月">＞</button>
  </div>
  <table class="calendar-table" aria-label="${calYear}年${calMonth}月のカレンダー">
    <thead>
      <tr><th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</div>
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
        <input id="calendar-start" type="time" step="1800" required>
      </label>
      <label for="calendar-end">終了時刻
        <input id="calendar-end" type="time" step="1800" required>
      </label>
      <label for="calendar-break">休憩（分）
        <select id="calendar-break">
          <option value="0">なし</option>
          <option value="30">30分</option>
          <option value="60">60分</option>
          <option value="90">90分</option>
          <option value="120">120分</option>
        </select>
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
  document.getElementById('calendar-shift-form').addEventListener('submit', event => {
    event.preventDefault();
    const jobSelect = document.getElementById('calendar-job');
    const startInput = document.getElementById('calendar-start');
    const endInput = document.getElementById('calendar-end');
    const breakInput = document.getElementById('calendar-break');

    if (!calendarSelectedDate || !jobSelect.value) return;
    startInput.setCustomValidity('');
    endInput.setCustomValidity('');
    const startMinutes = calendarTimeToMinutes(startInput.value);
    const endMinutes = calendarTimeToMinutes(endInput.value);
    if (!Number.isFinite(startMinutes) || !Number.isFinite(endMinutes) ||
        endMinutes <= startMinutes) {
      endInput.setCustomValidity('終了時刻は開始時刻より後の時間にしてください。');
      endInput.reportValidity();
      return;
    }
    endInput.setCustomValidity('');

    const data = loadData();
    data.shifts.push({
      date: calendarSelectedDate,
      start: startInput.value,
      end: endInput.value,
      breakMin: Number(breakInput.value),
      jobId: jobSelect.value
    });
    saveData(data);
    calendarCloseShiftSheet();
    calRender();
  });

  // 前の月へ
  document.getElementById('calPrev').onclick = () => {
    calMonth--;
    if (calMonth === 0) { calMonth = 12; calYear--; }
    calRender();
  };
 
  // 次の月へ
  document.getElementById('calNext').onclick = () => {
    calMonth++;
    if (calMonth === 13) { calMonth = 1; calYear++; }
    calRender();
  };
}
 
let calendarSelectedDate = null;

function calendarEscapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function calendarGetSettingsJobs() {
  try {
    const saved = JSON.parse(localStorage.getItem('kashi-app-data') || 'null');
    if (saved && Array.isArray(saved.jobs)) {
      return saved.jobs
        .filter(job => job && typeof job.name === 'string')
        .map((job, index) => ({
          id: job.id || `settings-${index}-${job.name}`,
          name: job.name
        }));
    }
  } catch (error) {
    console.warn('バイト先を読み込めませんでした', error);
  }
  return [];
}

function calendarGetJobName(jobId) {
  const settingsJobs = calendarGetSettingsJobs();
  const settingsJob = settingsJobs.find(job => job.id === jobId);
  if (settingsJob) return settingsJob.name;

  const data = loadData();
  const storageJob = data.jobs.find(job => String(job.id) === String(jobId));
  return storageJob ? storageJob.name : 'バイト先';
}

function calendarTimeToMinutes(time) {
  const [hour, minute] = String(time).split(':').map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return 0;
  return hour * 60 + minute;
}

function calendarGetShiftPay(shift) {
  const [year, month, day] = String(shift.date).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

  const settingsJobs = calendarGetSettingsJobs();
  const settingsJob = settingsJobs.find(job => job.id === shift.jobId);
  let hourlyWage = 0;
  let transportationCost = 0;

  if (settingsJob) {
    try {
      const saved = JSON.parse(localStorage.getItem('kashi-app-data') || 'null');
      const index = settingsJobs.findIndex(job => job.id === shift.jobId);
      const job = saved.jobs[index];
      if (job) {
        hourlyWage = isWeekend
          ? (job.weekendHourlyWage ?? job.hourlyWage)
          : job.hourlyWage;
        transportationCost = job.transportationCost ?? 0;
      }
    } catch (error) {
      console.warn('シフト金額を計算できませんでした', error);
    }
  } else {
    const data = loadData();
    const storageJob = data.jobs.find(job => String(job.id) === String(shift.jobId));
    if (storageJob) {
      hourlyWage = storageJob.money ?? 0;
      transportationCost = storageJob.transport ?? 0;
    }
  }

  const workMinutes =
    Math.max(0, calendarTimeToMinutes(shift.end) - calendarTimeToMinutes(shift.start) - (shift.breakMin || 0));
  const dayPay = Math.floor((workMinutes * hourlyWage) / 60);
  return dayPay + transportationCost;
}

function calendarOpenShiftSheet(dateKey) {
  calendarSelectedDate = dateKey;
  const backdrop = document.getElementById('calendar-sheet-backdrop');
  const title = document.getElementById('calendar-sheet-title');
  const jobSelect = document.getElementById('calendar-job');
  const startInput = document.getElementById('calendar-start');
  const endInput = document.getElementById('calendar-end');
  const editList = document.getElementById('calendar-shift-edit-list');

  const [year, month, day] = dateKey.split('-').map(Number);
  title.textContent = `${year}年${month}月${day}日のシフト`;

  const settingsJobs = calendarGetSettingsJobs();
  const data = loadData();
  const options = new Map();
  settingsJobs.forEach(job => options.set(job.id, job.name));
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
  document.getElementById('calendar-break').value = '0';

  editList.replaceChildren();
  data.shifts
    .map((shift, index) => ({ shift, index }))
    .filter(({ shift }) => shift.date === dateKey)
    .forEach(({ shift, index }) => {
      const item = document.createElement('div');
      item.className = 'calendar-shift-edit-item';
      const text = document.createElement('span');
      const pay = calendarGetShiftPay(shift);
      text.textContent =
        `${calendarGetJobName(shift.jobId)} ${shift.start}-${shift.end}（休憩${shift.breakMin}分） ${pay.toLocaleString('ja-JP')}円`;
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'secondary';
      deleteButton.textContent = '削除';
      deleteButton.addEventListener('click', () => {
        const latest = loadData();
        latest.shifts.splice(index, 1);
        saveData(latest);
        calRender();
      });
      item.append(text, deleteButton);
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

calRender();

