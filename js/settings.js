// 担当：ゆう

const settingsSection = document.getElementById('settings');
settingsSection.innerHTML = `
  <h1>設定</h1>
  <p id="settings-message" class="settings-message" role="status" hidden></p>

  <form id="income-form" class="settings-card">
    <h2>今年もらった給料</h2>
    <label for="current-year-income">今年もらった額（円）</label>
    <p class="field-help">今年すでに受け取った給料の合計を入力します。例：120000</p>
    <div class="settings-input-row">
      <input id="current-year-income" name="currentYearIncome" type="number" min="0" step="1" required>
    </div>
    <label for="other-income">その他の収入（円）</label>
    <p class="field-help">給料以外で今年受け取った収入があれば入力します。なければ0のままで大丈夫です。</p>
    <div class="settings-input-row">
      <input id="other-income" name="otherIncome" type="number" min="0" step="1" value="0" required>
      <button type="submit">保存</button>
    </div>
  </form>

  <div class="settings-card" aria-labelledby="jobs-heading">
    <div class="jobs-heading-row">
      <h2 id="jobs-heading">バイト先</h2>
      <span id="job-count" class="job-count">0件</span>
    </div>
    <ul id="job-list" class="job-list"></ul>

    <button id="job-form-toggle" type="button" class="secondary-button"
      aria-expanded="false" aria-controls="job-form">バイト先追加</button>
    <form id="job-form" hidden>
      <h3 id="job-form-heading">バイト先を追加</h3>
      <label for="job-name">バイト先の名前</label>
      <input id="job-name" name="name" type="text" maxlength="60" autocomplete="organization" required>

      <label for="job-weekday-wage">平日の時給（円）</label>
      <input id="job-weekday-wage" name="hourlyWage" type="number" min="1" step="1" placeholder="例：1100" required>

      <label class="settings-checkbox" for="same-weekday-weekend-wage">
        <input id="same-weekday-weekend-wage" type="checkbox">
        土日祝も同じ時給にする
      </label>
      <label for="job-weekend-wage">土日祝の時給（円）</label>
      <input id="job-weekend-wage" name="weekendHourlyWage" type="number" min="1" step="1" placeholder="例：1200" required>

      <label class="settings-checkbox" for="time-rate-enabled">
        <input id="time-rate-enabled" type="checkbox">
        時間帯別の時給を設定する
      </label>
      <fieldset id="time-rate-fields" class="time-rate-fields" disabled>
        <legend>時間帯別の時給</legend>
        <label for="time-rate-start">開始時刻</label>
        <input id="time-rate-start" name="timeRateStart" type="time" step="1800" value="22:00" required>

        <label for="time-rate-end">終了時刻</label>
        <input id="time-rate-end" name="timeRateEnd" type="time" step="1800" value="05:00" required>
        <p class="field-help">終了時刻が開始時刻より早い場合は、翌日の時刻として扱います。</p>

        <label for="time-rate-weekday-wage">平日の時間帯別時給（円）</label>
        <input id="time-rate-weekday-wage" name="timeRateWeekdayWage" type="number" min="1" step="1" placeholder="例：1400" required>

        <label class="settings-checkbox" for="same-time-rate-weekday-weekend-wage">
          <input id="same-time-rate-weekday-weekend-wage" type="checkbox">
          土日祝も同じ時間帯別時給にする
        </label>
        <label for="time-rate-weekend-wage">土日祝の時間帯別時給（円）</label>
        <input id="time-rate-weekend-wage" name="timeRateWeekendWage" type="number" min="1" step="1" placeholder="例：1600" required>
      </fieldset>

      <label for="job-transportation-cost">1回あたりの交通費（円）</label>
      <input id="job-transportation-cost" name="transportationCost" type="number" min="0" step="1" value="0" placeholder="交通費なしは0" required>

      <div class="settings-actions">
        <button id="job-submit" type="submit">追加</button>
        <button id="cancel-job-edit" type="button" class="secondary-button" hidden>編集をキャンセル</button>
      </div>
    </form>
  </div>

  <div class="settings-card settings-danger-zone">
    <h2>データ管理</h2>
    <p>今年の給料・その他の収入とバイト先の登録を削除します。</p>
    <button id="clear-app-data" type="button" class="danger-button">データを全部消す</button>
  </div>
`;

const settingsStyles = document.createElement('style');
settingsStyles.textContent = `
  #settings {
    max-width: 760px;
    margin: 0 auto;
    color: #252a30;
    line-height: 1.55;
  }
  #settings > h1 {
    margin: 0 0 20px;
    color: #252a30;
    font-size: clamp(26px, 5vw, 32px);
  }
  .settings-card {
    margin-bottom: 14px;
    padding: 16px;
    border: 1px solid #d8dce1;
    border-radius: 5px;
    background: #fff;
  }
  .settings-card h2,
  .settings-card h3 {
    margin-top: 0;
    color: #303740;
  }
  .settings-card h2 {
    margin-bottom: 14px;
    font-size: 19px;
  }
  .settings-card h3 {
    margin-bottom: 12px;
    font-size: 17px;
  }
  .settings-card label {
    display: block;
    margin: 16px 0 7px;
    color: #303740;
    font-weight: bold;
  }
  .settings-card label.settings-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 12px 0 6px;
    padding: 7px 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }
  .settings-card label.settings-checkbox input {
    width: 18px;
    height: 18px;
    min-height: auto;
    accent-color: #1a73e8;
  }
  #job-form {
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid #edf0f4;
  }
  .time-rate-fields {
    margin: 14px 0 18px;
    padding: 12px;
    border: 1px solid #d8dce1;
    border-radius: 4px;
    background: #f8f8f8;
  }
  .time-rate-fields legend {
    padding: 0 8px;
    color: #303740;
    font-weight: bold;
  }
  .field-help {
    margin: 6px 0 10px;
    color: #667085;
    font-size: 14px;
    line-height: 1.5;
  }
  .settings-card input {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    padding: 9px 11px;
    border: 1px solid #b9c0c8;
    border-radius: 4px;
    background: #fff;
    font: inherit;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .settings-card input::placeholder {
    color: #98a2b3;
  }
  .settings-card input:focus {
    border-color: #3478d4;
    box-shadow: 0 0 0 3px rgba(52, 120, 212, 0.12);
    outline: none;
  }
  .settings-input-row {
    display: flex;
    align-items: stretch;
    gap: 10px;
  }
  .settings-input-row input {
    flex: 1;
    min-width: 0;
  }
  .settings-card button {
    min-height: 44px;
    padding: 9px 15px;
    border: 0;
    border-radius: 4px;
    background: #1a73e8;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease;
  }
  .settings-card button:hover {
    background: #155fbd;
  }
  .settings-card button.secondary-button {
    border: 1px solid #b9c0c8;
    background: #fff;
    color: #303740;
  }
  .settings-card button.danger-button {
    background: #b71c1c;
  }
  .settings-card button.danger-button:hover {
    background: #941616;
  }
  .settings-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 16px;
  }
  .job-list {
    display: grid;
    gap: 12px;
    margin: 0 0 18px;
    padding: 0;
    list-style: none;
  }
  .jobs-heading-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .job-count {
    padding: 2px 7px;
    border: 1px solid #d8dce1;
    border-radius: 3px;
    background: #f5f6f7;
    color: #505a66;
    font-size: 14px;
    font-weight: 600;
  }
  .job-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 6px;
    border: 0;
    border-bottom: 1px solid #e0e3e6;
    border-radius: 0;
    background: #fff;
  }
  .job-details {
    display: grid;
    gap: 6px;
  }
  .job-details strong {
    color: #273746;
    font-size: 16px;
  }
  .job-empty,
  .job-details span,
  .settings-danger-zone p {
    color: #667085;
  }
  .settings-danger-zone {
    border-color: #d8dce1;
  }
  .settings-message {
    margin: 0 0 16px;
    padding: 12px 14px;
    border: 1px solid #d1dfd5;
    border-radius: 4px;
    background: #f1f6f2;
    color: #315b3c;
    line-height: 1.5;
  }
  .settings-message.settings-error {
    border-color: #e4c8c8;
    background: #faf2f2;
    color: #8d2929;
  }
  .settings-card input:focus-visible,
  .settings-card button:focus-visible {
    outline: 3px solid #9bc2f5;
    outline-offset: 2px;
  }
  @media (max-width: 480px) {
    .settings-card {
      padding: 14px;
    }
    .job-item {
      align-items: flex-start;
      flex-direction: column;
    }
    .job-item .settings-actions {
      width: 100%;
    }
    .settings-input-row {
      flex-direction: column;
    }
    .settings-input-row button {
      width: 100%;
    }
  }
`;
document.head.appendChild(settingsStyles);

const APP_DATA_KEY = 'kashi-app-data';

function loadAppData() {
  const savedData = localStorage.getItem(APP_DATA_KEY);
  if (savedData === null) {
    return { currentYearIncome: 0, otherIncome: 0, jobs: [] };
  }

  let data;
  try {
    data = JSON.parse(savedData);
  } catch (error) {
    throw new Error('保存データを読み込めません。データが壊れている可能性があります。', { cause: error });
  }

  if (data && typeof data === 'object' && data.otherIncome === undefined) {
    data.otherIncome = 0;
  }

  if (data && Array.isArray(data.jobs)) {
    data.jobs = data.jobs.map(job => {
      if (!job) return job;

      if (job.timeRate && job.timeRate.weekdayHourlyWage === undefined) {
        const oldWage = job.timeRate.hourlyWage;
        if (!Number.isSafeInteger(oldWage) || oldWage < 1) {
          throw new Error('以前の時間帯別時給設定を読み込めません。設定を確認してください。');
        }
        job.timeRate.weekdayHourlyWage = oldWage;
        job.timeRate.weekendHourlyWage = oldWage;
        delete job.timeRate.hourlyWage;
      }

      if (job.nightRate && job.timeRate === undefined) {
        const { start, end, multiplier } = job.nightRate;
        if (!Number.isFinite(multiplier) || multiplier < 1 || !Number.isSafeInteger(job.hourlyWage)) {
          throw new Error('以前の時間帯別時給設定を読み込めません。設定を確認してください。');
        }
        job.timeRate = {
          start,
          end,
          weekdayHourlyWage: Math.round(job.hourlyWage * multiplier),
          weekendHourlyWage: Math.round((job.weekendHourlyWage ?? job.hourlyWage) * multiplier)
        };
        delete job.nightRate;
      }
      return job;
    });
  }

  const invalidData =
    data === null ||
    typeof data !== 'object' ||
    !Number.isSafeInteger(data.currentYearIncome) ||
    data.currentYearIncome < 0 ||
    !Number.isSafeInteger(data.otherIncome) ||
    data.otherIncome < 0 ||
    !Array.isArray(data.jobs) ||
    data.jobs.some(job =>
      !job ||
      typeof job.name !== 'string' ||
      !Number.isSafeInteger(job.hourlyWage) ||
      job.hourlyWage < 1 ||
      (
        job.weekendHourlyWage !== undefined &&
        (!Number.isSafeInteger(job.weekendHourlyWage) || job.weekendHourlyWage < 1)
      ) ||
      (
        job.timeRate !== undefined &&
        job.timeRate !== null &&
        (
          typeof job.timeRate.start !== 'string' ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(job.timeRate.start) ||
          typeof job.timeRate.end !== 'string' ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(job.timeRate.end) ||
          job.timeRate.start === job.timeRate.end ||
          !Number.isSafeInteger(job.timeRate.weekdayHourlyWage) ||
          job.timeRate.weekdayHourlyWage < 1 ||
          !Number.isSafeInteger(job.timeRate.weekendHourlyWage) ||
          job.timeRate.weekendHourlyWage < 1
        )
      ) ||
      !Number.isSafeInteger(job.transportationCost) ||
      job.transportationCost < 0
    );
  if (invalidData) {
    throw new Error('保存データの形式が正しくありません。');
  }
  return data;
}

function saveAppData(data) {
  localStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
}

function clearAppData() {
  localStorage.removeItem(APP_DATA_KEY);
}

let editingJobIndex = null;

const settingsMessage = document.getElementById('settings-message');
const incomeForm = document.getElementById('income-form');
const incomeInput = document.getElementById('current-year-income');
const otherIncomeInput = document.getElementById('other-income');
const jobForm = document.getElementById('job-form');
const jobFormToggle = document.getElementById('job-form-toggle');
const jobList = document.getElementById('job-list');
const jobNameInput = document.getElementById('job-name');
const jobWeekdayWageInput = document.getElementById('job-weekday-wage');
const jobWeekendWageInput = document.getElementById('job-weekend-wage');
const sameWeekdayWeekendWageInput = document.getElementById('same-weekday-weekend-wage');
const timeRateEnabledInput = document.getElementById('time-rate-enabled');
const timeRateFields = document.getElementById('time-rate-fields');
const timeRateStartInput = document.getElementById('time-rate-start');
const timeRateEndInput = document.getElementById('time-rate-end');
const timeRateWeekdayWageInput = document.getElementById('time-rate-weekday-wage');
const timeRateWeekendWageInput = document.getElementById('time-rate-weekend-wage');
const sameTimeRateWeekdayWeekendWageInput = document.getElementById('same-time-rate-weekday-weekend-wage');
const jobTransportationCostInput = document.getElementById('job-transportation-cost');
const jobCount = document.getElementById('job-count');

function settingsSetFieldError(input, message) {
  input.setCustomValidity(message);
}

function settingsClearFieldErrors() {
  [
    incomeInput,
    otherIncomeInput,
    jobNameInput,
    jobWeekdayWageInput,
    jobWeekendWageInput,
    timeRateStartInput,
    timeRateEndInput,
    timeRateWeekdayWageInput,
    timeRateWeekendWageInput,
    jobTransportationCostInput
  ].forEach(input => settingsSetFieldError(input, ''));
}

function settingsShowMessage(message, isError) {
  settingsMessage.textContent = message;
  settingsMessage.hidden = !message;
  settingsMessage.classList.toggle('settings-error', Boolean(isError));
}

function settingsGetData() {
  try {
    return loadAppData();
  } catch (error) {
    settingsShowMessage(error.message, true);
    return null;
  }
}

function settingsSaveData(data) {
  try {
    saveAppData(data);
    settingsShowMessage('保存しました。', false);
    settingsRenderJobs(data.jobs);
    homeRender(homeDummy);
    return true;
  } catch (error) {
    settingsShowMessage(`保存できませんでした: ${error.message}`, true);
    return false;
  }
}

function settingsRenderJobs(jobs) {
  jobList.replaceChildren();
  jobCount.textContent = `${jobs.length}件`;

  if (jobs.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.textContent = 'バイト先はまだ登録されていません。';
    emptyMessage.className = 'job-empty';
    jobList.appendChild(emptyMessage);
    return;
  }

  jobs.forEach((job, index) => {
    const item = document.createElement('li');
    item.className = 'job-item';

    const details = document.createElement('div');
    details.className = 'job-details';

    const name = document.createElement('strong');
    name.textContent = job.name;
    const weekdayWage = document.createElement('span');
    weekdayWage.textContent = `平日 ${job.hourlyWage.toLocaleString('ja-JP')}円`;
    const weekendWage = document.createElement('span');
    weekendWage.textContent = `土日祝 ${(job.weekendHourlyWage ?? job.hourlyWage).toLocaleString('ja-JP')}円`;
    const transportation = document.createElement('span');
    transportation.textContent = `交通費 ${job.transportationCost.toLocaleString('ja-JP')}円／回`;
    details.append(name, weekdayWage, weekendWage);
    if (job.timeRate) {
      const timeRate = document.createElement('span');
      timeRate.textContent =
        `${job.timeRate.start}〜${job.timeRate.end} ` +
        `平日 ${job.timeRate.weekdayHourlyWage.toLocaleString('ja-JP')}円 / ` +
        `土日祝 ${job.timeRate.weekendHourlyWage.toLocaleString('ja-JP')}円`;
      details.appendChild(timeRate);
    }
    details.appendChild(transportation);

    const actions = document.createElement('div');
    actions.className = 'settings-actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'secondary-button';
    editButton.dataset.action = 'edit';
    editButton.dataset.index = String(index);
    editButton.textContent = '編集';
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger-button';
    deleteButton.dataset.action = 'delete';
    deleteButton.dataset.index = String(index);
    deleteButton.textContent = '削除';
    actions.append(editButton, deleteButton);

    item.append(details, actions);
    jobList.appendChild(item);
  });
}

function settingsResetJobForm() {
  editingJobIndex = null;
  jobForm.reset();
  settingsSetJobFormOpen(false);
  jobWeekendWageInput.disabled = false;
  timeRateWeekendWageInput.disabled = false;
  timeRateFields.disabled = true;
  document.getElementById('job-form-heading').textContent = 'バイト先を追加';
  document.getElementById('job-submit').textContent = '追加';
  document.getElementById('cancel-job-edit').hidden = true;
}

function settingsSetJobFormOpen(isOpen) {
  jobForm.hidden = !isOpen;
  jobFormToggle.setAttribute('aria-expanded', String(isOpen));
  jobFormToggle.textContent = isOpen ? 'フォームを閉じる' : 'バイト先追加';
}

function settingsRender() {
  const data = settingsGetData();
  if (!data) {
    return;
  }

  incomeInput.value = String(data.currentYearIncome);
  otherIncomeInput.value = String(data.otherIncome);
  settingsRenderJobs(data.jobs);
}

jobFormToggle.addEventListener('click', () => {
  const isOpen = jobForm.hidden;
  settingsSetJobFormOpen(isOpen);
  if (isOpen) {
    jobNameInput.focus();
  }
});

incomeForm.addEventListener('submit', event => {
  event.preventDefault();
  settingsClearFieldErrors();
  const salary = Number(incomeInput.value);
  const otherIncome = Number(otherIncomeInput.value);
  const invalidInput = !Number.isSafeInteger(salary) || salary < 0
    ? incomeInput
    : !Number.isSafeInteger(otherIncome) || otherIncome < 0
      ? otherIncomeInput
      : null;
  if (invalidInput) {
    settingsSetFieldError(invalidInput, '0以上の整数を入力してください。');
    invalidInput.reportValidity();
    settingsShowMessage(`${invalidInput.labels[0].textContent}は0以上の整数で入力してください。`, true);
    return;
  }

  const data = settingsGetData();
  if (!data) {
    return;
  }

  data.currentYearIncome = salary;
  data.otherIncome = otherIncome;
  settingsSaveData(data);
});

jobForm.addEventListener('submit', event => {
  event.preventDefault();
  settingsClearFieldErrors();
  if (!jobForm.reportValidity()) {
    return;
  }

  const name = jobNameInput.value.trim();
  const hourlyWage = Number(jobWeekdayWageInput.value);
  const weekendHourlyWage = sameWeekdayWeekendWageInput.checked
    ? hourlyWage
    : Number(jobWeekendWageInput.value);
  const transportationCost = Number(jobTransportationCostInput.value);
  const timeRate = timeRateEnabledInput.checked
    ? {
        start: timeRateStartInput.value,
        end: timeRateEndInput.value,
        weekdayHourlyWage: Number(timeRateWeekdayWageInput.value),
        weekendHourlyWage: sameTimeRateWeekdayWeekendWageInput.checked
          ? Number(timeRateWeekdayWageInput.value)
          : Number(timeRateWeekendWageInput.value)
      }
    : null;
  let invalidInput = null;
  if (!name) {
    invalidInput = jobNameInput;
    settingsSetFieldError(jobNameInput, 'バイト先の名前を入力してください。');
  } else if (!Number.isSafeInteger(hourlyWage) || hourlyWage < 1) {
    invalidInput = jobWeekdayWageInput;
    settingsSetFieldError(jobWeekdayWageInput, '平日の時給は1円以上の整数を入力してください。');
  } else if (!Number.isSafeInteger(weekendHourlyWage) || weekendHourlyWage < 1) {
    invalidInput = jobWeekendWageInput;
    settingsSetFieldError(jobWeekendWageInput, '土日祝の時給は1円以上の整数を入力してください。');
  } else if (timeRate && (!timeRate.start || timeRate.start === timeRate.end)) {
    invalidInput = !timeRate.start ? timeRateStartInput : timeRateEndInput;
    settingsSetFieldError(invalidInput, '開始時刻と異なる終了時刻を入力してください。');
  } else if (timeRate && (!Number.isSafeInteger(timeRate.weekdayHourlyWage) || timeRate.weekdayHourlyWage < 1)) {
    invalidInput = timeRateWeekdayWageInput;
    settingsSetFieldError(timeRateWeekdayWageInput, '平日の時間帯別時給は1円以上の整数を入力してください。');
  } else if (timeRate && (!Number.isSafeInteger(timeRate.weekendHourlyWage) || timeRate.weekendHourlyWage < 1)) {
    invalidInput = timeRateWeekendWageInput;
    settingsSetFieldError(timeRateWeekendWageInput, '土日祝の時間帯別時給は1円以上の整数を入力してください。');
  } else if (!Number.isSafeInteger(transportationCost) || transportationCost < 0) {
    invalidInput = jobTransportationCostInput;
    settingsSetFieldError(jobTransportationCostInput, '交通費は0以上の整数を入力してください。');
  }

  if (invalidInput) {
    invalidInput.reportValidity();
    invalidInput.focus();
    settingsShowMessage(invalidInput.validationMessage, true);
    return;
  }

  if (
    !name ||
    !Number.isSafeInteger(hourlyWage) ||
    hourlyWage < 1 ||
    !Number.isSafeInteger(weekendHourlyWage) ||
    weekendHourlyWage < 1 ||
    (timeRate && (
      !timeRate.start ||
      !timeRate.end ||
      timeRate.start === timeRate.end ||
      !Number.isSafeInteger(timeRate.weekdayHourlyWage) ||
      timeRate.weekdayHourlyWage < 1 ||
      !Number.isSafeInteger(timeRate.weekendHourlyWage) ||
      timeRate.weekendHourlyWage < 1
    )) ||
    !Number.isSafeInteger(transportationCost) ||
    transportationCost < 0
  ) {
    settingsShowMessage('バイト先の名前、時給、交通費を正しく入力してください。', true);
    return;
  }

  const data = settingsGetData();
  if (!data) {
    return;
  }

  const job = { name, hourlyWage, weekendHourlyWage, timeRate, transportationCost };
  if (editingJobIndex === null) {
    data.jobs.push(job);
  } else if (editingJobIndex >= 0 && editingJobIndex < data.jobs.length) {
    data.jobs[editingJobIndex] = job;
  } else {
    settingsShowMessage('編集対象のバイト先が見つかりません。', true);
    settingsResetJobForm();
    return;
  }

  if (settingsSaveData(data)) {
    settingsResetJobForm();
  }
});

jobList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const index = Number(button.dataset.index);
  const data = settingsGetData();
  if (!data || !Number.isInteger(index) || index < 0 || index >= data.jobs.length) {
    return;
  }

  if (button.dataset.action === 'edit') {
    const job = data.jobs[index];
    editingJobIndex = index;
    jobNameInput.value = job.name;
    jobWeekdayWageInput.value = String(job.hourlyWage);
    jobWeekendWageInput.value = String(job.weekendHourlyWage ?? job.hourlyWage);
    sameWeekdayWeekendWageInput.checked = jobWeekendWageInput.value === jobWeekdayWageInput.value;
    jobWeekendWageInput.disabled = sameWeekdayWeekendWageInput.checked;
    timeRateEnabledInput.checked = Boolean(job.timeRate);
    timeRateFields.disabled = !job.timeRate;
    if (job.timeRate) {
      timeRateStartInput.value = job.timeRate.start;
      timeRateEndInput.value = job.timeRate.end;
      timeRateWeekdayWageInput.value = String(job.timeRate.weekdayHourlyWage);
      timeRateWeekendWageInput.value = String(job.timeRate.weekendHourlyWage);
      sameTimeRateWeekdayWeekendWageInput.checked =
        job.timeRate.weekdayHourlyWage === job.timeRate.weekendHourlyWage;
      timeRateWeekendWageInput.disabled = sameTimeRateWeekdayWeekendWageInput.checked;
    }
    jobTransportationCostInput.value = String(job.transportationCost);
    document.getElementById('job-form-heading').textContent = 'バイト先を編集';
    document.getElementById('job-submit').textContent = '変更を保存';
    document.getElementById('cancel-job-edit').hidden = false;
    settingsSetJobFormOpen(true);
    jobNameInput.focus();
    return;
  }

  if (button.dataset.action === 'delete') {
    const job = data.jobs[index];
    if (!window.confirm(`「${job.name}」を削除しますか？`)) {
      return;
    }

    data.jobs.splice(index, 1);
    if (settingsSaveData(data)) {
      settingsResetJobForm();
    }
  }
});

document.getElementById('cancel-job-edit').addEventListener('click', settingsResetJobForm);

timeRateEnabledInput.addEventListener('change', () => {
  timeRateFields.disabled = !timeRateEnabledInput.checked;
});

sameWeekdayWeekendWageInput.addEventListener('change', () => {
  const sameWage = sameWeekdayWeekendWageInput.checked;
  jobWeekendWageInput.disabled = sameWage;
  if (sameWage) {
    jobWeekendWageInput.value = jobWeekdayWageInput.value;
  }
});

jobWeekdayWageInput.addEventListener('input', () => {
  if (sameWeekdayWeekendWageInput.checked) {
    jobWeekendWageInput.value = jobWeekdayWageInput.value;
  }
});

sameTimeRateWeekdayWeekendWageInput.addEventListener('change', () => {
  const sameWage = sameTimeRateWeekdayWeekendWageInput.checked;
  timeRateWeekendWageInput.disabled = sameWage;
  if (sameWage) {
    timeRateWeekendWageInput.value = timeRateWeekdayWageInput.value;
  }
});

timeRateWeekdayWageInput.addEventListener('input', () => {
  if (sameTimeRateWeekdayWeekendWageInput.checked) {
    timeRateWeekendWageInput.value = timeRateWeekdayWageInput.value;
  }
});

document.getElementById('clear-app-data').addEventListener('click', () => {
  if (!window.confirm('今年の給料・その他の収入とバイト先の登録をすべて削除しますか？')) {
    return;
  }

  try {
    clearAppData();
    settingsResetJobForm();
    settingsRender();
    homeRender(homeDummy);
    settingsShowMessage('保存データを削除しました。', false);
  } catch (error) {
    settingsShowMessage(`データを削除できませんでした: ${error.message}`, true);
  }
});

document.querySelector('[data-tab="home"]').addEventListener('click', () => {
  homeRender(homeDummy);
});

document.querySelector('[data-tab="settings"]').addEventListener('click', settingsRender);

window.addEventListener('storage', event => {
  if (event.key !== APP_DATA_KEY && event.key !== null) {
    return;
  }

  settingsRender();
  homeRender(homeDummy);
});

settingsRender();
homeRender(homeDummy);