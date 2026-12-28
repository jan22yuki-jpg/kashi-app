// 担当：たくみ
// 計算②：目安と警告（home.js 連携・互換維持版）
//   手順1：月の重み（その年に支給され、入れない期間でない日の割合）
//   手順2：targetMonthly（月ごとの目安の配り直し）
//   手順3：targetHoursLeft（今月あと何時間：実質時給・0.5時間切り捨て・バイト先ごと）
//   手順4：targetWarning（黄：月の目安超過、赤：見込み年収が上限以上）
//   手順5：test/test-target.js でテスト検証

// ============================================================
// 共通道具：日付・締め日/給料日・シフト金額・勤務時間の解決
// ============================================================

function parseTargetDate(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatTargetDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTargetDaysInMonth(year, month1Based) {
  return new Date(year, month1Based, 0).getDate();
}

function shiftTargetYearMonth(year, month1Based, diff) {
  const idx = year * 12 + (month1Based - 1) + diff;
  return {
    year: Math.floor(idx / 12),
    month: (idx % 12) + 1,
  };
}

function normalizeCutoffOrPayday(val, fallback) {
  const v = val ?? fallback;
  if (v === "end" || v === 99) return "end";
  const num = Number(v);
  if (Number.isInteger(num) && num >= 1 && num <= 31) return num;
  return fallback;
}

function normalizePaymentTiming(val) {
  if (
    val === 0 ||
    val === "0" ||
    val === "current" ||
    val === "当月" ||
    val === "当月払い"
  ) {
    return "current";
  }
  return "next";
}

function resolveTargetPayDate(workDateStr, job) {
  const normalizedJob = {
    ...job,
    cutoffDay: normalizeCutoffOrPayday(
      job.cutoffDay ?? job.closing ?? job.closingDay ?? job.closeDay,
      "end"
    ),
    paymentTiming:
      job.payMonth !== undefined
        ? normalizePaymentTiming(job.payMonth)
        : normalizePaymentTiming(
            job.paymentTiming ?? job.payTiming ?? job.timing
          ),
    payday: normalizeCutoffOrPayday(
      job.payday ?? job.payDay ?? job.paymentDay,
      25
    ),
  };

  if (typeof calcPayDate === "function") {
    try {
      const calcJob = {
        ...job,
        closing: normalizedJob.cutoffDay,
        payMonth: normalizedJob.paymentTiming === "current" ? 0 : 1,
        payDay: normalizedJob.payday,
      };
      return calcPayDate(workDateStr, calcJob);
    } catch (_) {
      // フォールバック
    }
  }

  const dt = parseTargetDate(workDateStr);
  const year = dt.getFullYear();
  const month = dt.getMonth() + 1;
  const day = dt.getDate();

  const cutoff =
    normalizedJob.cutoffDay === "end"
      ? getTargetDaysInMonth(year, month)
      : Number(normalizedJob.cutoffDay);

  let periodYear = year;
  let periodMonth = month;
  if (day > cutoff) {
    const next = shiftTargetYearMonth(year, month, 1);
    periodYear = next.year;
    periodMonth = next.month;
  }

  const payYM =
    normalizedJob.paymentTiming === "next"
      ? shiftTargetYearMonth(periodYear, periodMonth, 1)
      : { year: periodYear, month: periodMonth };

  const maxPayDay = getTargetDaysInMonth(payYM.year, payYM.month);
  const actualPayDay =
    normalizedJob.payday === "end"
      ? maxPayDay
      : Math.min(Number(normalizedJob.payday), maxPayDay);

  return formatTargetDate(
    new Date(payYM.year, payYM.month - 1, actualPayDay)
  );
}

function resolveTargetWorkHours(shift) {
  if (typeof shift.workHours === "number") return shift.workHours;
  if (typeof calcWorkMinutes === "function" && shift.start && shift.end) {
    try {
      return calcWorkMinutes(shift) / 60;
    } catch (_) {
      // フォールバック
    }
  }
  if (typeof calcWorkHours === "function") {
    return calcWorkHours(
      shift.startTime ?? shift.start,
      shift.endTime ?? shift.end,
      shift.breakMinutes ?? shift.breakMin ?? 0
    );
  }

  const [sh, sm] = String(shift.startTime ?? shift.start ?? "09:00")
    .split(":")
    .map(Number);
  const [eh, em] = String(shift.endTime ?? shift.end ?? "17:00")
    .split(":")
    .map(Number);
  let startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;
  if (endMin <= startMin) endMin += 24 * 60;
  const breakMin = Number(shift.breakMinutes ?? shift.breakMin ?? 0);
  return Math.max(0, endMin - startMin - breakMin) / 60;
}

function resolveTargetDayPay(shift, job) {
  if (typeof shift.dailyWage === "number") return shift.dailyWage;
  if (typeof calcDayPay === "function") {
    try {
      const calcShift = {
        ...shift,
        start: shift.start ?? shift.startTime,
        end: shift.end ?? shift.endTime,
        breakMin: shift.breakMin ?? shift.breakMinutes ?? 0,
      };
      const calcJob = {
        ...job,
        money: job.money ?? job.hourlyWage,
      };
      return calcDayPay(calcShift, calcJob);
    } catch (_) {
      // フォールバック
    }
  }
  const hours = resolveTargetWorkHours(shift);
  const wage = Number(job.money ?? job.hourlyWage ?? 0);
  return Math.floor(hours * wage);
}

// 1回分の金額は calcShiftIncome を優先（自分で計算しない）
function resolveTargetShiftIncome(shift, job) {
  if (typeof calcShiftIncome === "function") {
    const calcShift = {
      ...shift,
      start: shift.start ?? shift.startTime,
      end: shift.end ?? shift.endTime,
      breakMin: shift.breakMin ?? shift.breakMinutes ?? 0,
    };
    const calcJob = {
      ...job,
      money: job.money ?? job.hourlyWage,
      transport: job.transport ?? job.transportFee ?? 0,
    };
    return calcShiftIncome(calcShift, calcJob);
  }
  const dayPay = resolveTargetDayPay(shift, job);
  const transport = Number(
    shift.transportFee ?? job.transport ?? job.transportFee ?? 0
  );
  return dayPay + transport;
}

function floorTargetHalfHour(hours) {
  return Math.floor(Math.max(0, hours) * 2) / 2;
}

function getDefaultTodayStr() {
  return formatTargetDate(new Date());
}

// ============================================================
// 手順1：月の重み（その年に支給され、入れない期間でない日の割合）
// ============================================================

function getTargetBlockedDateSet(blockedPeriods = []) {
  const set = new Set();
  for (const period of blockedPeriods || []) {
    const startStr = period.startDate ?? period.start;
    const endStr = period.endDate ?? period.end;
    if (!startStr || !endStr) continue;

    const start = parseTargetDate(startStr);
    const end = parseTargetDate(endStr);
    for (
      let cur = new Date(start);
      cur <= end;
      cur.setDate(cur.getDate() + 1)
    ) {
      set.add(formatTargetDate(cur));
    }
  }
  return set;
}

function calcTargetMonthWeight(
  year,
  month1Based,
  jobs,
  targetYear,
  blockedSet
) {
  const totalDays = getTargetDaysInMonth(year, month1Based);
  if (!jobs || jobs.length === 0) return 0;

  let validDays = 0;
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = formatTargetDate(new Date(year, month1Based - 1, d));
    if (blockedSet.has(dateStr)) continue;

    const isPaidInTargetYear = jobs.some((job) => {
      const payday = resolveTargetPayDate(dateStr, job);
      return Number(payday.slice(0, 4)) === targetYear;
    });
    if (isPaidInTargetYear) validDays++;
  }

  return validDays / totalDays;
}

function resolveJobTargetYear(
  job,
  todayDate,
  remainingDatesInMonth,
  blockedSet,
  fallbackYear
) {
  const workableDate =
    remainingDatesInMonth.find((ds) => !blockedSet.has(ds)) ||
    formatTargetDate(todayDate);
  const payday = resolveTargetPayDate(workableDate, job);
  const payYear = Number(payday.slice(0, 4));
  return Number.isFinite(payYear) ? payYear : fallbackYear;
}

// home.js 側で paidSoFar に otherIncome を合算して渡すため、ここでは足さない
function resolvePaidAmountForTarget(settings = {}, data = {}) {
  const basePaid = Number(
    settings.paidSoFar ??
      data.paidAmountSoFar ??
      data.receivedAmount ??
      data.paidIncome ??
      0
  );
  return basePaid;
}

// 1か月ごとの交通費を calcMonthTransport(data, targetYear) から取得
function resolveMonthlyTransportEntries(
  data,
  jobs,
  normalizedShifts,
  targetYear,
  isAfterInputDate
) {
  if (typeof calcMonthTransport !== "function") return [];

  let rawList = [];
  try {
    rawList = calcMonthTransport(data, targetYear) ?? [];
  } catch (_) {
    return [];
  }
  if (!Array.isArray(rawList) || rawList.length === 0) return [];

  const jobMap = new Map(
    (jobs ?? []).map((j, idx) => [j.id ?? j.jobId ?? `job-${idx}`, j])
  );

  // payDate と jobId に一致するシフトがあれば、その勤務年月を優先して紐づける
  const shiftMonthByKey = new Map();
  for (const s of normalizedShifts ?? []) {
    const key = `${s.jobId}|${s.payday}`;
    if (!shiftMonthByKey.has(key)) {
      shiftMonthByKey.set(key, {
        workYear: s.workYear,
        workMonth: s.workMonth,
      });
    }
  }

  const entries = [];
  for (const item of rawList) {
    if (!item || !item.payDate) continue;
    const payDate = String(item.payDate);
    const payYear = Number(payDate.slice(0, 4));
    if (payYear !== targetYear) continue;
    if (!isAfterInputDate(payDate)) continue;

    const amount = Number(item.amount ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    const jobId = item.jobId;
    if (!jobMap.has(jobId)) continue;

    const matchedYM = shiftMonthByKey.get(`${jobId}|${payDate}`);
    const workYear = matchedYM ? matchedYM.workYear : payYear;
    const workMonth = matchedYM
      ? matchedYM.workMonth
      : Number(payDate.slice(5, 7));

    entries.push({
      jobId,
      payDate,
      payYear,
      workYear,
      workMonth,
      amount,
    });
  }
  return entries;
}

// ============================================================
// 指定した対象年（targetYear）の1年分の目安・警告を計算するコア
// ============================================================

function computeTargetForYear(data = {}, todayStr, explicitTargetYear) {
  const today = todayStr || data.today || getDefaultTodayStr();
  const todayDate = parseTargetDate(today);
  const currentYear = todayDate.getFullYear();
  const currentMonth = todayDate.getMonth() + 1;

  const settings = data.settings ?? {};
  const rawLimit = Number(
    settings.limit ??
      settings.limitAmount ??
      settings.annualLimit ??
      data.limit ??
      data.limitAmount ??
      data.annualLimit ??
      1500000
  );
  const isStrictLess =
    settings.isStrictLessThan ??
    settings.isLessThan ??
    data.isStrictLessThan ??
    data.isLessThan ??
    true;
  const effectiveLimit =
    typeof data.effectiveLimit === "number"
      ? data.effectiveLimit
      : isStrictLess
      ? rawLimit - 1
      : rawLimit;

  const paidAmountSoFar = resolvePaidAmountForTarget(settings, data);
  const paidAmountDate =
    settings.paidInputDate ??
    data.paidAmountDate ??
    data.receivedDate ??
    null;

  const jobs = data.jobs ?? data.workplaces ?? [];
  const shifts = data.shifts ?? [];
  const blockedPeriods =
    data.blockedPeriods ?? data.unavailablePeriods ?? [];
  const blockedSet = getTargetBlockedDateSet(blockedPeriods);

  const jobMap = new Map(
    jobs.map((j, idx) => [j.id ?? j.jobId ?? `job-${idx}`, j])
  );

  const todayPayYears = jobs.map((j) =>
    Number(resolveTargetPayDate(today, j).slice(0, 4))
  );
  const earliestYear =
    todayPayYears.length > 0 ? Math.min(...todayPayYears) : currentYear;

  const normalizedShifts = shifts
    .map((s) => {
      const jobId = s.jobId ?? s.workplaceId ?? jobs[0]?.id;
      const job = jobMap.get(jobId);
      if (!job) return null;

      const dateStr = s.date ?? s.workDate;
      const payday = resolveTargetPayDate(dateStr, job);
      const payYear = Number(payday.slice(0, 4));
      const [wy, wm] = String(dateStr).split("-").map(Number);
      const amount = resolveTargetShiftIncome(s, job);
      const workHours = resolveTargetWorkHours(s);

      return {
        ...s,
        jobId,
        job,
        date: dateStr,
        payday,
        payYear,
        workYear: wy,
        workMonth: wm,
        amount,
        workHours,
      };
    })
    .filter(Boolean);

  const isAfterInputDate = (payday) =>
    paidAmountDate === null ||
    paidAmountDate === undefined ||
    payday > paidAmountDate;

  // 1-1. 対象年：今日の勤務の給料日がいちばん早い年（ルールどおり）
  const targetYear =
    explicitTargetYear ?? (jobs.length > 0 ? earliestYear : currentYear);

  // 1-2. 今年もらった額：入力日の年が対象年より前なら入れない
  const paidYear = paidAmountDate
    ? Number(String(paidAmountDate).slice(0, 4))
    : targetYear;
  const paidForTarget = paidYear < targetYear ? 0 : paidAmountSoFar;

  const monthlyTransportEntries = resolveMonthlyTransportEntries(
    data,
    jobs,
    normalizedShifts,
    targetYear,
    isAfterInputDate
  );

  const fallbackAnnualIncome =
    paidForTarget +
    normalizedShifts
      .filter((s) => s.payYear === targetYear && isAfterInputDate(s.payday))
      .reduce((sum, s) => sum + s.amount, 0) +
    monthlyTransportEntries.reduce((sum, e) => sum + e.amount, 0);

  let estimatedAnnualIncome = fallbackAnnualIncome;
  if (typeof calcExpectedIncome === "function") {
    try {
      // home.js 側で paidSoFar に otherIncome を合算して渡す前提にそろえ、二重加算を防ぐ
      const calcData = {
        ...data,
        settings: {
          ...settings,
          paidSoFar: paidAmountSoFar,
          otherIncome: 0,
        },
      };
      estimatedAnnualIncome = calcExpectedIncome(calcData, targetYear);
    } catch (_) {
      estimatedAnnualIncome = fallbackAnnualIncome;
    }
  }

  // --- [手順1 続き] 1-3. 月の一覧を「今年の1月〜対象年の12月」で作る ---
  const months = [];
  for (let y = currentYear; y <= targetYear; y++) {
    for (let m = 1; m <= 12; m++) {
      const weight = calcTargetMonthWeight(y, m, jobs, targetYear, blockedSet);
      const shiftAmount = normalizedShifts
        .filter(
          (s) =>
            s.workYear === y &&
            s.workMonth === m &&
            s.payYear === targetYear &&
            isAfterInputDate(s.payday)
        )
        .reduce((sum, s) => sum + s.amount, 0);
      const transportAmount = monthlyTransportEntries
        .filter(
          (e) =>
            e.workYear === y &&
            e.workMonth === m &&
            e.payYear === targetYear
        )
        .reduce((sum, e) => sum + e.amount, 0);

      const registeredAmount = shiftAmount + transportAmount;
      const isFromThisMonth =
        y > currentYear || (y === currentYear && m >= currentMonth);

      months.push({
        year: y,
        month: m,
        weight,
        registeredAmount,
        isTargetMonth: isFromThisMonth && weight > 0,
      });
    }
  }

  const findMonth = (y, m) =>
    months.find((x) => x.year === y && x.month === m);

  // --- [手順2] 月ごとの目安の配り直し（目安を超えた月を除いて残りを配る） ---
  const fixedTransport = monthlyTransportEntries
    .filter((e) => {
      const mInfo = findMonth(e.workYear, e.workMonth);
      const isPastMonth =
        e.workYear < currentYear ||
        (e.workYear === currentYear && e.workMonth < currentMonth);
      const isZeroWeight = mInfo && mInfo.weight === 0;
      return isPastMonth || isZeroWeight;
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const fixedAmount =
    paidForTarget +
    normalizedShifts
      .filter((s) => {
        if (s.payYear !== targetYear || !isAfterInputDate(s.payday))
          return false;
        const mInfo = findMonth(s.workYear, s.workMonth);
        const isPastMonth =
          s.workYear < currentYear ||
          (s.workYear === currentYear && s.workMonth < currentMonth);
        const isZeroWeight = mInfo && mInfo.weight === 0;
        return isPastMonth || isZeroWeight;
      })
      .reduce((sum, s) => sum + s.amount, 0) +
    fixedTransport;

  const availableBudget = Math.max(0, effectiveLimit - fixedAmount);
  const targetMonths = months.filter((m) => m.isTargetMonth);

  let u = 0;
  const overMonths = new Set();
  const ymKey = (m) => `${m.year}-${m.month}`;

  if (targetMonths.length > 0 && availableBudget > 0) {
    while (true) {
      const activeMonths = targetMonths.filter(
        (m) => !overMonths.has(ymKey(m))
      );
      const activeWeightSum = activeMonths.reduce(
        (sum, m) => sum + m.weight,
        0
      );
      if (activeWeightSum <= 0) {
        u = 0;
        break;
      }

      const overAmountSum = targetMonths
        .filter((m) => overMonths.has(ymKey(m)))
        .reduce((sum, m) => sum + m.registeredAmount, 0);

      u = Math.max(0, (availableBudget - overAmountSum) / activeWeightSum);

      let hasNewOver = false;
      for (const m of activeMonths) {
        const tentative = Math.floor(u * m.weight);
        if (m.registeredAmount > tentative) {
          overMonths.add(ymKey(m));
          hasNewOver = true;
        }
      }
      if (!hasNewOver) break;
    }
  }

  const targetOf = (info) =>
    !info || !info.isTargetMonth || availableBudget <= 0
      ? 0
      : Math.max(0, Math.floor(u * info.weight));

  const monthList = months
    .filter((m) => m.isTargetMonth)
    .map((m) => ({
      ...m,
      target: targetOf(m),
    }));

  const monthlyTargets = {};
  for (let m = 1; m <= 12; m++) {
    monthlyTargets[m] = targetOf(findMonth(targetYear, m));
  }

  const currentMonthInfo = findMonth(currentYear, currentMonth);
  const currentMonthTarget = targetOf(currentMonthInfo);
  const currentMonthRegistered = currentMonthInfo
    ? currentMonthInfo.registeredAmount
    : 0;
  const remainingYen = Math.max(
    0,
    currentMonthTarget - currentMonthRegistered
  );

  // --- [手順4] 警告（黄：月の目安を超えた、赤：見込み年収が上限以上） ---
  const yellowAlerts = [];
  for (const m of targetMonths) {
    const target = targetOf(m);
    if (m.registeredAmount > target) {
      const excessYen = m.registeredAmount - target;
      const otherTargetMonths = targetMonths.filter(
        (x) => ymKey(x) !== ymKey(m)
      );
      const loweredTarget =
        otherTargetMonths.length > 0 ? targetOf(otherTargetMonths[0]) : 0;

      yellowAlerts.push({
        month: m.month,
        excessYen,
        loweredTarget,
        message: `${m.month}月は目安を${excessYen.toLocaleString()}円超えています。ほかの月の目安を${loweredTarget.toLocaleString()}円に下げました`,
      });
    }
  }

  let redAlert = null;
  if (estimatedAnnualIncome > effectiveLimit) {
    const excessYen = estimatedAnnualIncome - rawLimit;
    redAlert = {
      excessYen,
      message: `今のシフトだと、上限を${excessYen.toLocaleString()}円超える見込みです`,
    };
  }

  let warningLevel = "none";
  if (redAlert) {
    warningLevel = "red";
  } else if (yellowAlerts.length > 0) {
    warningLevel = "yellow";
  }

  return {
    targetYear,
    effectiveLimit,
    estimatedAnnualIncome,
    months,
    monthlyTargets,
    monthList,
    currentMonth: currentMonthInfo ? currentMonth : null,
    remainingYen,
    normalizedShifts,
    blockedSet,
    isAfterInputDate,
    warningLevel,
    yellowAlerts,
    redAlert,
  };
}

// ============================================================
// メイン統合：案A「バイト先ごとに年を分ける」
// ============================================================

function computeTargetCore(data = {}, todayStr) {
  const today = todayStr || data.today || getDefaultTodayStr();
  const todayDate = parseTargetDate(today);
  const currentYear = todayDate.getFullYear();
  const currentMonth = todayDate.getMonth() + 1;

  const jobs = data.jobs ?? data.workplaces ?? [];
  const blockedPeriods =
    data.blockedPeriods ?? data.unavailablePeriods ?? [];
  const blockedSet = getTargetBlockedDateSet(blockedPeriods);

  const remainingDatesInMonth = [];
  const daysInCur = getTargetDaysInMonth(currentYear, currentMonth);
  let remBlocked = 0;
  for (let d = todayDate.getDate(); d <= daysInCur; d++) {
    const ds = formatTargetDate(new Date(currentYear, currentMonth - 1, d));
    remainingDatesInMonth.push(ds);
    if (blockedSet.has(ds)) remBlocked++;
  }
  const allRemainingDaysBlocked =
    remainingDatesInMonth.length > 0 &&
    remainingDatesInMonth.length === remBlocked;

  const baseCore = computeTargetForYear(data, today);
  const yearCoreCache = new Map([[baseCore.targetYear, baseCore]]);

  const getYearCore = (yr) => {
    if (!yearCoreCache.has(yr)) {
      yearCoreCache.set(yr, computeTargetForYear(data, today, yr));
    }
    return yearCoreCache.get(yr);
  };

  // --- [手順3] 今月あと何時間（バイト先ごとに年を分けて算出・今回は変更しない） ---
  const hoursLeftByJob = jobs.map((job, idx) => {
    const jobId = job.id ?? job.jobId ?? `job-${idx}`;
    const jobTargetYear = resolveJobTargetYear(
      job,
      todayDate,
      remainingDatesInMonth,
      blockedSet,
      baseCore.targetYear
    );
    const jobCore = getYearCore(jobTargetYear);

    const jobShifts = jobCore.normalizedShifts.filter(
      (s) => String(s.jobId) === String(jobId)
    );
    const avgHours =
      jobShifts.length > 0
        ? jobShifts.reduce((sum, s) => sum + s.workHours, 0) / jobShifts.length
        : 5;
    const transport = Number(job.transport ?? job.transportFee ?? 0);
    const baseWage = Number(job.money ?? job.hourlyWage ?? 0);
    const effectiveHourlyWage =
      baseWage + (avgHours > 0 ? transport / avgHours : 0);

    const hasTargetYearPaydayLeft = remainingDatesInMonth.some((ds) => {
      if (blockedSet.has(ds)) return false;
      const payday = resolveTargetPayDate(ds, job);
      return (
        Number(payday.slice(0, 4)) === jobTargetYear &&
        jobCore.isAfterInputDate(payday)
      );
    });

    const remainingYen = jobCore.remainingYen;
    const hours =
      allRemainingDaysBlocked ||
      !hasTargetYearPaydayLeft ||
      effectiveHourlyWage <= 0
        ? 0
        : floorTargetHalfHour(remainingYen / effectiveHourlyWage);

    return {
      jobId,
      jobName: job.name ?? jobId,
      targetYear: jobTargetYear,
      effectiveHourlyWage,
      remainingYen,
      hours,
      isBlockedAllRemainingDays: allRemainingDaysBlocked,
      hasCurrentYearPaydayLeft: hasTargetYearPaydayLeft,
    };
  });

  return {
    ...baseCore,
    allRemainingDaysBlocked,
    hoursLeftByJob,
  };
}

// ============================================================
// 公開API（手順2・手順3・手順4 のエントリーポイント）
// ============================================================

function targetMonthly(data, today, targetYear) {
  return computeTargetForYear(data, today, targetYear).monthlyTargets;
}

function targetHoursLeft(data, today) {
  return computeTargetCore(data, today).hoursLeftByJob;
}

function targetWarning(data, today, targetYear) {
  const core = computeTargetForYear(data, today, targetYear);
  return {
    level: core.warningLevel,
    yellow: core.yellowAlerts,
    red: core.redAlert,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    targetMonthly,
    targetHoursLeft,
    targetWarning,
    computeTargetCore,
    computeTargetForYear,
    calcTargetMonthWeight,
    resolveTargetPayDate,
    getDefaultTodayStr,
  };
}
