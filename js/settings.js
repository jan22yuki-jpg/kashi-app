// 担当：ゆう

let editingJobIndex = null;

const settingsMessage = document.getElementById('settings-message');
const incomeForm = document.getElementById('income-form');
const incomeInput = document.getElementById('current-year-income');
const jobForm = document.getElementById('job-form');
const jobList = document.getElementById('job-list');
const jobNameInput = document.getElementById('job-name');
const jobWeekdayWageInput = document.getElementById('job-weekday-wage');
const jobWeekendWageInput = document.getElementById('job-weekend-wage');
const nightRateEnabledInput = document.getElementById('night-rate-enabled');
const nightRateFields = document.getElementById('night-rate-fields');
const nightRateStartInput = document.getElementById('night-rate-start');
const nightRateEndInput = document.getElementById('night-rate-end');
const nightRateMultiplierInput = document.getElementById('night-rate-multiplier');
const jobTransportationCostInput = document.getElementById('job-transportation-cost');
const jobCount = document.getElementById('job-count');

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
    if (job.nightRate) {
      const nightRate = document.createElement('span');
      nightRate.textContent =
        `${job.nightRate.start}〜${job.nightRate.end} ${job.nightRate.multiplier}倍`;
      details.appendChild(nightRate);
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
  nightRateFields.disabled = true;
  document.getElementById('job-form-heading').textContent = 'バイト先を追加';
  document.getElementById('job-submit').textContent = '追加';
  document.getElementById('cancel-job-edit').hidden = true;
}

function settingsRender() {
  const data = settingsGetData();
  if (!data) {
    return;
  }

  incomeInput.value = String(data.currentYearIncome);
  settingsRenderJobs(data.jobs);
}

incomeForm.addEventListener('submit', event => {
  event.preventDefault();
  const amount = Number(incomeInput.value);
  if (!Number.isSafeInteger(amount) || amount < 0) {
    settingsShowMessage('今年もらった額は0以上の整数で入力してください。', true);
    return;
  }

  const data = settingsGetData();
  if (!data) {
    return;
  }

  data.currentYearIncome = amount;
  settingsSaveData(data);
});

jobForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!jobForm.reportValidity()) {
    return;
  }

  const name = jobNameInput.value.trim();
  const hourlyWage = Number(jobWeekdayWageInput.value);
  const weekendHourlyWage = Number(jobWeekendWageInput.value);
  const transportationCost = Number(jobTransportationCostInput.value);
  const nightRate = nightRateEnabledInput.checked
    ? {
        start: nightRateStartInput.value,
        end: nightRateEndInput.value,
        multiplier: Number(nightRateMultiplierInput.value)
      }
    : null;
  if (
    !name ||
    !Number.isSafeInteger(hourlyWage) ||
    hourlyWage < 1 ||
    !Number.isSafeInteger(weekendHourlyWage) ||
    weekendHourlyWage < 1 ||
    (nightRate && (
      !nightRate.start ||
      !nightRate.end ||
      nightRate.start === nightRate.end ||
      !Number.isFinite(nightRate.multiplier) ||
      nightRate.multiplier < 1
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

  const job = { name, hourlyWage, weekendHourlyWage, nightRate, transportationCost };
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
    nightRateEnabledInput.checked = Boolean(job.nightRate);
    nightRateFields.disabled = !job.nightRate;
    if (job.nightRate) {
      nightRateStartInput.value = job.nightRate.start;
      nightRateEndInput.value = job.nightRate.end;
      nightRateMultiplierInput.value = String(job.nightRate.multiplier);
    }
    jobTransportationCostInput.value = String(job.transportationCost);
    document.getElementById('job-form-heading').textContent = 'バイト先を編集';
    document.getElementById('job-submit').textContent = '変更を保存';
    document.getElementById('cancel-job-edit').hidden = false;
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

nightRateEnabledInput.addEventListener('change', () => {
  nightRateFields.disabled = !nightRateEnabledInput.checked;
});

document.getElementById('clear-app-data').addEventListener('click', () => {
  if (!window.confirm('今年もらった額とバイト先の登録をすべて削除しますか？')) {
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

document.querySelector('[data-tab="settings"]').addEventListener('click', settingsRender);
settingsRender();