// 担当：山形

const APP_DATA_KEY = 'kashi-app-data';

function loadAppData() {
  const savedData = localStorage.getItem(APP_DATA_KEY);
  if (savedData === null) {
    return {
      currentYearIncome: 0,
      jobs: []
    };
  }

  let data;
  try {
    data = JSON.parse(savedData);
  } catch (error) {
    throw new Error('保存データを読み込めません。データが壊れている可能性があります。', { cause: error });
  }

  if (
    data === null ||
    typeof data !== 'object' ||
    !Number.isSafeInteger(data.currentYearIncome) ||
    data.currentYearIncome < 0 ||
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
        job.nightRate !== undefined &&
        job.nightRate !== null &&
        (
          typeof job.nightRate.start !== 'string' ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(job.nightRate.start) ||
          typeof job.nightRate.end !== 'string' ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(job.nightRate.end) ||
          job.nightRate.start === job.nightRate.end ||
          !Number.isFinite(job.nightRate.multiplier) ||
          job.nightRate.multiplier < 1
        )
      ) ||
      !Number.isSafeInteger(job.transportationCost) ||
      job.transportationCost < 0
    )
  ) {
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

