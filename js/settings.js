// 担当：ゆう

const settingsSection = document.getElementById('settings');
settingsSection.innerHTML = `
  <h1>設定</h1>
  <p id="settings-message" class="settings-message" role="status" hidden></p>

  <form id="income-form" class="settings-card" novalidate>
    <h2>今年もらった給料</h2>
    <label for="current-year-income">今年もらった額（円）</label>
    <input id="current-year-income" type="number" min="0" step="1" required>
    <label for="other-income">その他の収入（円）</label>
    <input id="other-income" type="number" min="0" step="1" value="0">
    <div class="settings-actions"><button type="submit">保存</button></div>
  </form>

  <div class="settings-card">
    <div class="jobs-heading-row">
      <h2>バイト先</h2>
      <span id="job-count" class="job-count">0件</span>
    </div>
    <ul id="job-list" class="job-list"></ul>
    <button id="job-form-toggle" type="button" class="secondary-button"
      aria-expanded="false" aria-controls="job-form">バイト先追加</button>
    <form id="job-form" hidden>
      <h3 id="job-form-heading">バイト先を追加</h3>
      <label for="job-name">バイト先の名前</label>
      <input id="job-name" type="text" maxlength="60" required>
      <label for="job-money">時給（円）</label>
      <input id="job-money" type="number" min="1" step="1" placeholder="例：1100" required>
      <label for="job-weekend-money">土日祝の時給（円）</label>
      <input id="job-weekend-money" type="number" min="1" step="1" placeholder="平日と同じなら空のまま">
      <label for="job-night-rate">深夜手当（22時〜翌5時）の割合（%）</label>
      <input id="job-night-rate" type="number" min="0" max="100" step="1" value="25" required>
      <label for="job-closing">締め日</label>
      <select id="job-closing" required>
        <option value="end">月末</option>
        ${Array.from({ length: 28 }, (_, index) => `<option value="${index + 1}">${index + 1}日</option>`).join('')}
      </select>
      <label for="job-pay-month">支払い</label>
      <select id="job-pay-month" required>
        <option value="1">翌月払い</option>
        <option value="0">当月払い</option>
      </select>
      <label for="job-pay-day">給料日</label>
      <select id="job-pay-day" required>
        <option value="end">月末</option>
        ${Array.from({ length: 31 }, (_, index) => `<option value="${index + 1}">${index + 1}日</option>`).join('')}
      </select>
      <label for="job-transport-type">交通費の種類</label>
      <select id="job-transport-type" required>
        <option value="shift">1回ごと</option>
        <option value="month">1か月ごと</option>
        <option value="none">なし</option>
      </select>
      <label id="job-transport-label" for="job-transport">1回あたりの交通費（円）</label>
      <input id="job-transport" type="number" min="0" step="1" value="0" required>
      <div class="settings-actions">
        <button id="job-submit" type="submit">追加</button>
        <button id="cancel-job-edit" type="button" class="secondary-button" hidden>編集をキャンセル</button>
      </div>
    </form>
  </div>

  <div class="settings-card settings-danger-zone">
    <h2>データ管理</h2>
    <p>給料・その他の収入・バイト先・シフト・入れない期間をすべて削除します。</p>
    <button id="clear-app-data" type="button" class="danger-button">データを全部消す</button>
  </div>
`;

const settingsStyles = document.createElement('style');
settingsStyles.textContent = `
  #settings { max-width: 760px; margin: 0 auto; color: #252a30; line-height: 1.55; }
  #settings > h1 { margin: 0 0 20px; font-size: clamp(26px, 5vw, 32px); }
  .settings-card { margin-bottom: 14px; padding: 16px; border: 1px solid #d8dce1; border-radius: 5px; background: #fff; }
  .settings-card h2, .settings-card h3 { margin-top: 0; color: #303740; }
  .settings-card h2 { margin-bottom: 14px; font-size: 19px; }
  .settings-card h3 { margin-bottom: 12px; font-size: 17px; }
  .settings-card label { display: block; margin: 16px 0 7px; color: #303740; font-weight: bold; }
  .settings-card input, .settings-card select { box-sizing: border-box; width: 100%; min-height: 44px; padding: 9px 11px; border: 1px solid #b9c0c8; border-radius: 4px; background: #fff; font: inherit; }
  .settings-card input:focus, .settings-card select:focus { border-color: #3478d4; box-shadow: 0 0 0 3px rgba(52, 120, 212, 0.12); outline: none; }
  #job-form { margin-top: 14px; padding-top: 14px; border-top: 1px solid #edf0f4; }
  .settings-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
  .settings-card button { min-height: 44px; padding: 9px 15px; border: 0; border-radius: 4px; background: #1a73e8; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  .settings-card button.secondary-button { border: 1px solid #b9c0c8; background: #fff; color: #303740; }
  .settings-card button.danger-button { background: #b71c1c; }
  .jobs-heading-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .job-count { padding: 2px 7px; border: 1px solid #d8dce1; border-radius: 3px; background: #f5f6f7; color: #505a66; font-size: 14px; }
  .job-list { display: grid; gap: 12px; margin: 0 0 18px; padding: 0; list-style: none; }
  .job-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 6px; border-bottom: 1px solid #e0e3e6; }
  .job-details { display: grid; gap: 6px; }
  .job-details strong { color: #273746; }
  .job-details span, .job-empty, .settings-danger-zone p { color: #667085; }
  .settings-message { margin: 0 0 16px; padding: 12px 14px; border: 1px solid #d1dfd5; border-radius: 4px; background: #f1f6f2; color: #315b3c; }
  .settings-message.settings-error { border-color: #e4c8c8; background: #faf2f2; color: #8d2929; }
  @media (max-width: 480px) {
    .settings-card { padding: 14px; }
    .job-item { align-items: flex-start; flex-direction: column; }
  }
`;
document.head.appendChild(settingsStyles);

let editingJobIndex = null;

const settingsMessage = document.getElementById('settings-message');
const incomeForm = document.getElementById('income-form');
const incomeInput = document.getElementById('current-year-income');
const otherIncomeInput = document.getElementById('other-income');
const jobForm = document.getElementById('job-form');
const jobFormToggle = document.getElementById('job-form-toggle');
const jobList = document.getElementById('job-list');
const jobNameInput = document.getElementById('job-name');
const jobMoneyInput = document.getElementById('job-money');
const jobClosingInput = document.getElementById('job-closing');
const jobPayMonthInput = document.getElementById('job-pay-month');
const jobPayDayInput = document.getElementById('job-pay-day');
const jobTransportInput = document.getElementById('job-transport');
const jobWeekendInput = document.getElementById('job-weekend-money');
const jobNightRateInput = document.getElementById('job-night-rate');
const jobTransportTypeInput = document.getElementById('job-transport-type');
const jobTransportLabel = document.getElementById('job-transport-label');
const jobCount = document.getElementById('job-count');

function settingsShowMessage(message, isError) {
  settingsMessage.textContent = message;
  settingsMessage.hidden = !message;
  settingsMessage.classList.toggle('settings-error', Boolean(isError));
}

function settingsToday() {
  const date = new Date();
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// 交通費の種類に合わせて、金額の欄の名前を変える（「なし」なら金額は入れない）
function settingsUpdateTransportField() {
  const type = jobTransportTypeInput.value;
  jobTransportLabel.textContent =
    type === 'month' ? '1か月あたりの交通費（円）' : '1回あたりの交通費（円）';
  jobTransportInput.disabled = type === 'none';
  if (type === 'none') jobTransportInput.value = '0';
}

function settingsSetJobFormOpen(isOpen) {
  jobForm.hidden = !isOpen;
  jobFormToggle.setAttribute('aria-expanded', String(isOpen));
  jobFormToggle.textContent = isOpen ? 'フォームを閉じる' : 'バイト先追加';
}

function settingsRenderJobs(jobs) {
  jobList.replaceChildren();
  jobCount.textContent = `${jobs.length}件`;
  if (jobs.length === 0) {
    const item = document.createElement('li');
    item.className = 'job-empty';
    item.textContent = 'バイト先はまだ登録されていません。';
    jobList.appendChild(item);
    return;
  }
  jobs.forEach((job, index) => {
    const item = document.createElement('li');
    item.className = 'job-item';
    const details = document.createElement('div');
    details.className = 'job-details';
    const name = document.createElement('strong');
    name.textContent = job.name;
    const money = document.createElement('span');
    money.textContent = `時給 ${job.money.toLocaleString('ja-JP')}円`;
    const payment = document.createElement('span');
    const closing = job.closing ?? 'end';
    const payDay = job.payDay ?? 'end';
    payment.textContent =
      `締め日 ${closing === 'end' ? '月末' : `${closing}日`}・${job.payMonth === 0 ? '当月払い' : '翌月払い'}・給料日 ${payDay === 'end' ? '月末' : `${payDay}日`}`;
    const transport = document.createElement('span');
    transport.textContent = `交通費 ${(job.transport ?? 0).toLocaleString('ja-JP')}円／回`;
    const type = job.transportType ?? 'shift';
    if (type === 'none') {
      transport.textContent = '交通費 なし';
    } else if (type === 'month') {
      transport.textContent = `交通費 ${(job.transport ?? 0).toLocaleString('ja-JP')}円／1か月`;
    }
    const extra = document.createElement('span');
    extra.textContent =
      `土日祝 ${job.weekendMoney == null ? '平日と同じ' : `${job.weekendMoney.toLocaleString('ja-JP')}円`}・深夜手当 ${job.nightRate ?? 25}%`;
    details.append(name, money, extra, payment, transport);
    const actions = document.createElement('div');
    actions.className = 'settings-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'secondary-button';
    edit.dataset.action = 'edit';
    edit.dataset.index = String(index);
    edit.textContent = '編集';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'danger-button';
    remove.dataset.action = 'delete';
    remove.dataset.index = String(index);
    remove.textContent = '削除';
    actions.append(edit, remove);
    item.append(details, actions);
    jobList.appendChild(item);
  });
}

function settingsResetJobForm() {
  editingJobIndex = null;
  jobForm.reset();
  settingsUpdateTransportField();
  settingsSetJobFormOpen(false);
  document.getElementById('job-form-heading').textContent = 'バイト先を追加';
  document.getElementById('job-submit').textContent = '追加';
  document.getElementById('cancel-job-edit').hidden = true;
}

function settingsRender() {
  const data = loadData();
  incomeInput.value = String(data.settings.paidSoFar ?? 0);
  otherIncomeInput.value = String(data.settings.otherIncome ?? 0);
  settingsRenderJobs(data.jobs);
}

function settingsSaveData(data) {
  const serializedData = JSON.stringify(data);
  try {
    saveData(data);
  } catch (error) {
    if (localStorage.getItem(STORAGE_KEY) !== serializedData) {
      settingsShowMessage(`保存できませんでした: ${error.message}`, true);
      return false;
    }
    settingsShowMessage(
      `データは保存されましたが、画面の更新に失敗しました: ${error.message}`,
      true
    );
    settingsRender();
    return true;
  }
  settingsRender();
  settingsShowMessage('保存しました。', false);
  return true;
}

jobFormToggle.addEventListener('click', () => {
  const isOpen = jobForm.hidden;
  settingsSetJobFormOpen(isOpen);
  if (isOpen) jobNameInput.focus();
});

incomeForm.addEventListener('submit', event => {
  event.preventDefault();
  if (incomeInput.validity.badInput || incomeInput.value.trim() === '') {
    settingsShowMessage('今年もらった額を数字で入力してください。', true);
    incomeInput.focus();
    return;
  }
  if (otherIncomeInput.validity.badInput) {
    settingsShowMessage('その他の収入は数字で入力してください。', true);
    otherIncomeInput.focus();
    return;
  }
  const paidSoFar = Number(incomeInput.value);
  const otherIncome = otherIncomeInput.value.trim() === ''
    ? 0
    : Number(otherIncomeInput.value);
  if (!Number.isSafeInteger(paidSoFar) || paidSoFar < 0 ||
      !Number.isSafeInteger(otherIncome) || otherIncome < 0) {
    settingsShowMessage('給料とその他の収入は0以上の整数で入力してください。', true);
    return;
  }
  const data = loadData();
  // 「今年もらった額」を変えたときだけ、入力日を今日にする
  if (paidSoFar !== (data.settings.paidSoFar ?? 0) || !data.settings.paidInputDate) {
    data.settings.paidInputDate = settingsToday();
  }
  data.settings = {
    ...data.settings,
    paidSoFar,
    otherIncome
  };
  settingsSaveData(data);
});

jobForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = jobNameInput.value.trim();
  const money = Number(jobMoneyInput.value);
  const weekendText = jobWeekendInput.value.trim();
  const weekendMoney = weekendText === '' ? null : Number(weekendText);   // 空なら平日と同じ（null）
  const nightRate = Number(jobNightRateInput.value);
  const transportType = jobTransportTypeInput.value;
  const transport = transportType === 'none' ? 0 : Number(jobTransportInput.value);
  if (!name) {
    settingsShowMessage('バイト先の名前を入力してください。', true);
    return;
  }
  if (!Number.isSafeInteger(money) || money < 1) {
    settingsShowMessage('時給は1円以上の整数で入力してください。', true);
    return;
  }
  if (weekendMoney !== null && (!Number.isSafeInteger(weekendMoney) || weekendMoney < 1)) {
    settingsShowMessage('土日祝の時給は1円以上の整数で入力してください（平日と同じなら空のまま）。', true);
    return;
  }
  if (jobNightRateInput.value.trim() === '' || !Number.isInteger(nightRate) || nightRate < 0 || nightRate > 100) {
    settingsShowMessage('深夜手当の割合は0〜100の整数で入力してください（手当がなければ0）。', true);
    return;
  }
  if (!['shift', 'month', 'none'].includes(transportType)) {
    settingsShowMessage('交通費の種類を選んでください。', true);
    return;
  }
  if (!Number.isSafeInteger(transport) || transport < 0) {
    settingsShowMessage('交通費は0以上の整数で入力してください。', true);
    return;
  }
  const data = loadData();
  const duplicate = data.jobs.some((j, i) => j.name === name && i !== editingJobIndex);
  if (duplicate) {
    settingsShowMessage('同じ名前のバイト先がすでにあります。', true);
    return;
  }
  const job = {
    ...(editingJobIndex === null ? {} : data.jobs[editingJobIndex]),   // 編集のとき、ここにない項目も消さない
    id: editingJobIndex === null
      ? `job-${Date.now()}`
      : data.jobs[editingJobIndex].id,
    name,
    money,
    closing: jobClosingInput.value === 'end' ? 'end' : Number(jobClosingInput.value),
    payMonth: Number(jobPayMonthInput.value),
    payDay: jobPayDayInput.value === 'end' ? 'end' : Number(jobPayDayInput.value),
    weekendMoney,
    nightRate,
    transportType,
    transport
  };
  if (editingJobIndex === null) {
    data.jobs.push(job);
  } else {
    data.jobs[editingJobIndex] = job;
  }
  settingsSaveData(data);
  settingsResetJobForm();
});

jobList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const data = loadData();
  if (!Number.isInteger(index) || index < 0 || index >= data.jobs.length) return;
  if (button.dataset.action === 'edit') {
    const job = data.jobs[index];
    editingJobIndex = index;
    jobNameInput.value = job.name;
    jobMoneyInput.value = String(job.money);
    jobClosingInput.value = String(job.closing ?? 'end');
    jobPayMonthInput.value = String(job.payMonth ?? 1);
    jobPayDayInput.value = String(job.payDay ?? 'end');
    jobWeekendInput.value = job.weekendMoney == null ? '' : String(job.weekendMoney);
    jobNightRateInput.value = String(job.nightRate ?? 25);
    jobTransportTypeInput.value = job.transportType ?? 'shift';
    jobTransportInput.value = String(job.transport ?? 0);
    settingsUpdateTransportField();
    document.getElementById('job-form-heading').textContent = 'バイト先を編集';
    document.getElementById('job-submit').textContent = '変更を保存';
    document.getElementById('cancel-job-edit').hidden = false;
    settingsSetJobFormOpen(true);
    jobNameInput.focus();
  } else if (window.confirm(`「${data.jobs[index].name}」を削除しますか？\nこのバイト先のシフトもすべて消えます。`)) {
    const removedJobId = data.jobs[index].id;
    data.jobs.splice(index, 1);
    data.shifts = data.shifts.filter(shift =>
      String(shift.jobId) !== String(removedJobId)
    );
    settingsSaveData(data);
    settingsResetJobForm();
  }
});

jobTransportTypeInput.addEventListener('change', settingsUpdateTransportField);

document.getElementById('cancel-job-edit').addEventListener('click', settingsResetJobForm);

document.getElementById('clear-app-data').addEventListener('click', () => {
  if (!window.confirm('給料・その他の収入・バイト先・シフト・入れない期間をすべて削除しますか？')) return;
  // 保存データを消して読み込み直す。バイト先が0件なので、setup.js が初回設定の画面を出す
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
});

document.querySelector('[data-tab="home"]').addEventListener('click', () => {
  if (typeof homeRender === 'function') homeRender(homeDummy);
});
document.querySelector('[data-tab="settings"]').addEventListener('click', settingsRender);
window.addEventListener('storage', event => {
  if (event.key === 'kashiApp' || event.key === null) {
    settingsRender();
    if (typeof homeRender === 'function') homeRender(homeDummy);
  }
});

settingsRender();