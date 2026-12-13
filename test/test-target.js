// 担当：たくみ
// target.js のテスト（書き方は test/test-calc.js と同じ）
// 例：
// test('計算②', 'テストケース1：月の目安が127,374円', () => {
//   return { expected: 127374, actual: /* target.js の関数の結果 */ };
// });
// 担当：たくみ
// target.js のテスト（test.html から読み込まれる）
// 形式：
// test('計算②', 'テストの名前', () => {
//   return { expected: 正解, actual: 関数の結果 };
// });

function makeTargetTestData(overrides = {}) {
  const jobA = {
    id: "A",
    name: "A店",
    hourlyWage: 1100,
    cutoffDay: "end",
    paymentTiming: "next",
    payday: 25,
    transportFee: 0,
  };

  // 3月シフト: 5時間 × 22日 = 121,000円（4/25支給）
  const marchShifts = Array.from({ length: 22 }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return {
      id: `mar-${i + 1}`,
      jobId: "A",
      date: `2027-03-${day}`,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    };
  });

  return {
    today: "2027-04-01",
    limitAmount: 1500000,
    isStrictLessThan: true,
    paidAmountSoFar: 360000,
    paidAmountDate: "2027-04-01",
    jobs: [jobA],
    shifts: marchShifts,
    blockedPeriods: [],
    ...overrides,
  };
}

// テストケース1：通常（4〜11月対象、目安127,374円、今月あと115.5時間、警告なし）
test("計算②", "テストケース1：4月の目安が127,374円", () => {
  const data = makeTargetTestData();
  return {
    expected: 127374,
    actual: targetMonthly(data, data.today)[4],
  };
});

test("計算②", "テストケース1：今月あと115.5時間", () => {
  const data = makeTargetTestData();
  return {
    expected: 115.5,
    actual: targetHoursLeft(data, data.today)[0].hours,
  };
});

test("計算②", "テストケース1：警告なし（none）", () => {
  const data = makeTargetTestData();
  return {
    expected: "none",
    actual: targetWarning(data, data.today).level,
  };
});

// テストケース2：8/10〜8/16を入れない期間にする場合
test("計算②", "テストケース2：8/10〜8/16休止で4月の目安が131,074円", () => {
  const data = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-10", endDate: "2027-08-16" }],
  });
  return {
    expected: 131074,
    actual: targetMonthly(data, data.today)[4],
  };
});

test("計算②", "テストケース2：8/10〜8/16休止で8月の目安が101,477円", () => {
  const data = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-10", endDate: "2027-08-16" }],
  });
  return {
    expected: 101477,
    actual: targetMonthly(data, data.today)[8],
  };
});

test("計算②", "テストケース2：8/10〜8/16休止で今月あと119.0時間", () => {
  const data = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-10", endDate: "2027-08-16" }],
  });
  return {
    expected: 119,
    actual: targetHoursLeft(data, data.today)[0].hours,
  };
});

// テストケース3：No.2に加えて4月に5時間×30日（165,000円）入れると黄の警告
test("計算②", "テストケース3：4月超過で黄の警告が出る", () => {
  const aprilShifts = Array.from({ length: 30 }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return {
      id: `apr-${i + 1}`,
      jobId: "A",
      date: `2027-04-${day}`,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    };
  });
  const base = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-10", endDate: "2027-08-16" }],
  });
  const data = { ...base, shifts: [...base.shifts, ...aprilShifts] };
  return {
    expected: "yellow",
    actual: targetWarning(data, data.today).level,
  };
});

test("計算②", "テストケース3：4月超過で5月の目安が126,066円に下がる", () => {
  const aprilShifts = Array.from({ length: 30 }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return {
      id: `apr-${i + 1}`,
      jobId: "A",
      date: `2027-04-${day}`,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    };
  });
  const base = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-10", endDate: "2027-08-16" }],
  });
  const data = { ...base, shifts: [...base.shifts, ...aprilShifts] };
  return {
    expected: 126066,
    actual: targetMonthly(data, data.today)[5],
  };
});

// テストケース5：4〜11月に毎月165,000円入れると赤の警告
test("計算②", "テストケース5：年間上限超えで赤の警告が出る", () => {
  const extra = [];
  for (let m = 4; m <= 11; m++) {
    const mm = String(m).padStart(2, "0");
    for (let d = 1; d <= 30; d++) {
      const dd = String(d).padStart(2, "0");
      extra.push({
        id: `s-${m}-${d}`,
        jobId: "A",
        date: `2027-${mm}-${dd}`,
        startTime: "10:00",
        endTime: "15:00",
        breakMinutes: 0,
      });
    }
  }
  const base = makeTargetTestData();
  const data = { ...base, shifts: [...base.shifts, ...extra] };
  return {
    expected: "red",
    actual: targetWarning(data, data.today).level,
  };
});

// テストケース9：8/28〜9/3の月またぎ入れない期間
test("計算②", "テストケース9：月またぎ休止で4月の目安が131,128円", () => {
  const data = makeTargetTestData({
    blockedPeriods: [{ startDate: "2027-08-28", endDate: "2027-09-03" }],
  });
  return {
    expected: 131128,
    actual: targetMonthly(data, data.today)[4],
  };
});

// テストケース11：交通費500円で今月あと104.5時間
test("計算②", "テストケース11：交通費500円で今月あと104.5時間", () => {
  const base = makeTargetTestData();
  const data = makeTargetTestData({
    jobs: [{ ...base.jobs[0], transportFee: 500 }],
  });
  return {
    expected: 104.5,
    actual: targetHoursLeft(data, data.today)[0].hours,
  };
});

// テストケース4：8月に8時間（休憩1時間）×23日（202,400円）で黄の警告・目安116,657円・今月あと106.0時間
test("計算②", "テストケース4：8月超過で目安が116,657円になる", () => {
  const augShifts = Array.from({ length: 23 }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return {
      id: `aug-${i + 1}`,
      jobId: "A",
      date: `2027-08-${day}`,
      startTime: "09:00",
      endTime: "18:00",
      breakMinutes: 60,
    };
  });
  const base = makeTargetTestData();
  const data = { ...base, shifts: [...base.shifts, ...augShifts] };
  return {
    expected: 116657,
    actual: targetMonthly(data, data.today)[4],
  };
});

test("計算②", "テストケース4：8月超過で今月あと106.0時間", () => {
  const augShifts = Array.from({ length: 23 }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    return {
      id: `aug-${i + 1}`,
      jobId: "A",
      date: `2027-08-${day}`,
      startTime: "09:00",
      endTime: "18:00",
      breakMinutes: 60,
    };
  });
  const base = makeTargetTestData();
  const data = { ...base, shifts: [...base.shifts, ...augShifts] };
  return {
    expected: 106,
    actual: targetHoursLeft(data, data.today)[0].hours,
  };
});

// テストケース6：B店（時給1,300円・15日締め・当月25日払い）を追加
test("計算②", "テストケース6：掛け持ちで4月の目安が117,045円", () => {
  const jobB = {
    id: "B",
    name: "B店",
    hourlyWage: 1300,
    cutoffDay: 15,
    paymentTiming: "current",
    payday: 25,
    transportFee: 0,
  };
  const bShifts = ["2027-03-17", "2027-03-20", "2027-03-24", "2027-03-27"].map(
    (date, idx) => ({
      id: `b-${idx}`,
      jobId: "B",
      date,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    })
  );
  const base = makeTargetTestData();
  const data = {
    ...base,
    jobs: [base.jobs[0], jobB],
    shifts: [...base.shifts, ...bShifts],
  };
  return {
    expected: 117045,
    actual: targetMonthly(data, data.today)[4],
  };
});

test("計算②", "テストケース6：掛け持ちで12月の目安が56,634円", () => {
  const jobB = {
    id: "B",
    name: "B店",
    hourlyWage: 1300,
    cutoffDay: 15,
    paymentTiming: "current",
    payday: 25,
    transportFee: 0,
  };
  const bShifts = ["2027-03-17", "2027-03-20", "2027-03-24", "2027-03-27"].map(
    (date, idx) => ({
      id: `b-${idx}`,
      jobId: "B",
      date,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    })
  );
  const base = makeTargetTestData();
  const data = {
    ...base,
    jobs: [base.jobs[0], jobB],
    shifts: [...base.shifts, ...bShifts],
  };
  return {
    expected: 56634,
    actual: targetMonthly(data, data.today)[12],
  };
});

// テストケース12：掛け持ち＋交通費（A店500円・B店300円）
test("計算②", "テストケース12：掛け持ち＋交通費で4月の目安が115,607円", () => {
  const jobA = { ...makeTargetTestData().jobs[0], transportFee: 500 };
  const jobB = {
    id: "B",
    name: "B店",
    hourlyWage: 1300,
    cutoffDay: 15,
    paymentTiming: "current",
    payday: 25,
    transportFee: 300,
  };
  const bShifts = ["2027-03-17", "2027-03-20", "2027-03-24", "2027-03-27"].map(
    (date, idx) => ({
      id: `b-${idx}`,
      jobId: "B",
      date,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    })
  );
  const base = makeTargetTestData();
  const data = {
    ...base,
    jobs: [jobA, jobB],
    shifts: [...base.shifts, ...bShifts],
  };
  return {
    expected: 115607,
    actual: targetMonthly(data, data.today)[4],
  };
});

test("計算②", "テストケース12：掛け持ち＋交通費で今月あとA店96.0時間・B店85.0時間", () => {
  const jobA = { ...makeTargetTestData().jobs[0], transportFee: 500 };
  const jobB = {
    id: "B",
    name: "B店",
    hourlyWage: 1300,
    cutoffDay: 15,
    paymentTiming: "current",
    payday: 25,
    transportFee: 300,
  };
  const bShifts = ["2027-03-17", "2027-03-20", "2027-03-24", "2027-03-27"].map(
    (date, idx) => ({
      id: `b-${idx}`,
      jobId: "B",
      date,
      startTime: "10:00",
      endTime: "15:00",
      breakMinutes: 0,
    })
  );
  const base = makeTargetTestData();
  const data = {
    ...base,
    jobs: [jobA, jobB],
    shifts: [...base.shifts, ...bShifts],
  };
  const hours = targetHoursLeft(data, data.today);
  return {
    expected: [96, 85],
    actual: [
      hours.find((h) => h.jobId === "A").hours,
      hours.find((h) => h.jobId === "B").hours,
    ],
  };
});