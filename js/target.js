// 担当：たくみ
// 計算②：目安と警告（月の重み、月ごとの目安の配り直し、今月あと何時間、警告）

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
  if (val === 0 || val === "0" || val === "current" || val === "当月" || val === "当月払い") {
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
        : normalizePaymentTiming(job.paymentTiming ?? job.payTiming ?? job.timing),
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

  return formatTargetDate(new Date(payYM.year, payYM.month - 1, actualPayDay));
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

  const [sh, sm] = String(shift.startTime ?? shift.start ?? "09:00").split(":").map(Number);
  const [eh, em] = String(shift.endTime ?? shift.end ?? "17:00").split(":").map(Number);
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

function resolveTargetShiftIncome(shift, job) {
  if (typeof calcShiftIncome === "function") {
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
        transport: job.transport ?? job.transportFee ?? 0,
      };
      return calcShiftIncome(calcShift, calcJob);
    } catch (_) {
      // フォールバック
    }
  }
  const dayPay = resolveTargetDayPay(shift, job);
  const transport = Number(shift.transportFee ?? job.transport ?? job.transportFee ?? 0);
  return dayPay + transport;
}

function getTargetBlockedDateSet(blockedPeriods = []) {
  const set = new Set();
  for (const period of blockedPeriods || []) {
    const startStr = period.startDate ?? period.start;
    const endStr = period.endDate ?? period.end;
    if (!startStr || !endStr) continue;

    const start = parseTargetDate(startStr);
    const end = parseTargetDate(endStr);
    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
      set.add(formatTargetDate(cur));
    }
  }
  return set;
}

function calcTargetMonthWeight(year, month1Based, jobs, targetYear, blockedSet) {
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

function floorTargetHalfHour(hours) {
  return Math.floor(Math.max(0, hours) * 2) / 2;
}

function computeTargetCore(data = {}, todayStr) {
  const today = todayStr || data.today || "2027-04-01";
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

  // settings.paidSoFar / settings.paidInputDate を最優先で読む
  const paidAmountSoFar = Number(
    settings.paidSoFar ??
      data.paidAmountSoFar ??
      data.receivedAmount ??
      data.paidIncome ??
      0
  );
  const paidAmountDate =
    settings.paidInputDate ??
    data.paidAmountDate ??
    data.receivedDate ??
    null;

  const jobs = data.jobs ?? data.workplaces ?? [];
  const shifts = data.shifts ?? [];
  const blockedPeriods = data.blockedPeriods ?? data.unavailablePeriods ?? [];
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
    paidAmountDate === null || paidAmountDate === undefined || payday > paidAmountDate;

  const hasRemainingThisYear = normalizedShifts.some(
    (s) => s.payYear === currentYear && isAfterInputDate(s.payday)
  );
  const targetYear = hasRemainingThisYear
    ? currentYear
    : Math.min(currentYear, earliestYear);

  const estimatedAnnualIncome =
    paidAmountSoFar +
    normalizedShifts
      .filter((s) => s.payYear === targetYear && isAfterInputDate(s.payday))
      .reduce((sum, s) => sum + s.amount, 0);

  const months = [];
  for (let m = 1; m <= 12; m++) {
    const weight = calcTargetMonthWeight(
      targetYear,
      m,
      jobs,
      targetYear,
      blockedSet
    );
    const registeredAmount = normalizedShifts
      .filter(
        (s) =>
          s.workYear === targetYear &&
          s.workMonth === m &&
          s.payYear === targetYear &&
          isAfterInputDate(s.payday)
      )
      .reduce((sum, s) => sum + s.amount, 0);

    months.push({
      year: targetYear,
      month: m,
      weight,
      registeredAmount,
      isTargetMonth:
        (targetYear > currentYear ||
          (targetYear === currentYear && m >= currentMonth)) &&
        weight > 0,
    });
  }

  const fixedAmount =
    paidAmountSoFar +
    normalizedShifts
      .filter((s) => {
        if (s.payYear !== targetYear || !isAfterInputDate(s.payday)) return false;
        const mInfo = months.find((m) => m.month === s.workMonth);
        const isPastMonth =
          s.workYear < currentYear ||
          (s.workYear === currentYear && s.workMonth < currentMonth);
        const isZeroWeight = mInfo && mInfo.weight === 0;
        return isPastMonth || isZeroWeight;
      })
      .reduce((sum, s) => sum + s.amount, 0);

  const availableBudget = Math.max(0, effectiveLimit - fixedAmount);
  const targetMonths = months.filter((m) => m.isTargetMonth);

  let u = 0;
  const overMonths = new Set();

  if (targetMonths.length > 0 && availableBudget > 0) {
    while (true) {
      const activeMonths = targetMonths.filter((m) => !overMonths.has(m.month));
      const activeWeightSum = activeMonths.reduce((sum, m) => sum + m.weight, 0);
      if (activeWeightSum <= 0) {
        u = 0;
        break;
      }

      const overAmountSum = targetMonths
        .filter((m) => overMonths.has(m.month))
        .reduce((sum, m) => sum + m.registeredAmount, 0);

      u = Math.max(0, (availableBudget - overAmountSum) / activeWeightSum);

      let hasNewOver = false;
      for (const m of activeMonths) {
        const tentative = Math.floor(u * m.weight);
        if (m.registeredAmount > tentative) {
          overMonths.add(m.month);
          hasNewOver = true;
        }
      }
      if (!hasNewOver) break;
    }
  }

  const monthlyTargets = {};
  for (let m = 1; m <= 12; m++) {
    const info = months.find((x) => x.month === m);
    if (!info || !info.isTargetMonth || availableBudget <= 0) {
      monthlyTargets[m] = 0;
    } else {
      monthlyTargets[m] = Math.max(0, Math.floor(u * info.weight));
    }
  }

  const currentMonthInfo =
    targetYear === currentYear
      ? months.find((m) => m.month === currentMonth)
      : null;

  let allRemainingDaysBlocked = false;
  if (currentMonthInfo) {
    const daysInCur = getTargetDaysInMonth(currentYear, currentMonth);
    let remDays = 0;
    let remBlocked = 0;
    for (let d = todayDate.getDate(); d <= daysInCur; d++) {
      remDays++;
      const ds = formatTargetDate(new Date(currentYear, currentMonth - 1, d));
      if (blockedSet.has(ds)) remBlocked++;
    }
    if (remDays > 0 && remDays === remBlocked) {
      allRemainingDaysBlocked = true;
    }
  }

  const currentMonthTarget = currentMonthInfo ? monthlyTargets[currentMonth] : 0;
  const currentMonthRegistered = currentMonthInfo
    ? currentMonthInfo.registeredAmount
    : 0;
  const remainingYen = Math.max(0, currentMonthTarget - currentMonthRegistered);

  const hoursLeftByJob = jobs.map((job, idx) => {
    const jobId = job.id ?? job.jobId ?? `job-${idx}`;
    const jobShifts = normalizedShifts.filter((s) => s.jobId === jobId);
    const avgHours =
      jobShifts.length > 0
        ? jobShifts.reduce((sum, s) => sum + s.workHours, 0) / jobShifts.length
        : 5;
    const transport = Number(job.transport ?? job.transportFee ?? 0);
    const baseWage = Number(job.money ?? job.hourlyWage ?? 0);
    const effectiveHourlyWage =
      baseWage + (avgHours > 0 ? transport / avgHours : 0);

    const hours =
      allRemainingDaysBlocked || effectiveHourlyWage <= 0
        ? 0
        : floorTargetHalfHour(remainingYen / effectiveHourlyWage);

    return {
      jobId,
      jobName: job.name ?? jobId,
      effectiveHourlyWage,
      remainingYen,
      hours,
      isBlockedAllRemainingDays: allRemainingDaysBlocked,
    };
  });

  const yellowAlerts = [];
  for (const m of targetMonths) {
    const target = monthlyTargets[m.month];
    if (m.registeredAmount > target) {
      const excessYen = m.registeredAmount - target;
      const otherTargetMonths = targetMonths.filter((x) => x.month !== m.month);
      const loweredTarget =
        otherTargetMonths.length > 0 ? monthlyTargets[otherTargetMonths[0].month] : 0;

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
    const excessYen = estimatedAnnualIncome - effectiveLimit;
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
    currentMonth: currentMonthInfo ? currentMonth : null,
    allRemainingDaysBlocked,
    remainingYen,
    hoursLeftByJob,
    warningLevel,
    yellowAlerts,
    redAlert,
  };
}

function targetMonthly(data, today) {
  return computeTargetCore(data, today).monthlyTargets;
}

function targetHoursLeft(data, today) {
  return computeTargetCore(data, today).hoursLeftByJob;
}

function targetWarning(data, today) {
  const core = computeTargetCore(data, today);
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
    calcTargetMonthWeight,
    resolveTargetPayDate,
  };
}