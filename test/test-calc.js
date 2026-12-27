// 担当：けんと
// calc.js のテスト
// 書き方：test('計算①', 'テストの名前', () => ({ expected: 正解, actual: 関数の結果 }));
// test.html をブラウザで開くと、結果が表に並ぶ。
// Node.js でも、kashi-app のフォルダで  node test/test-calc.js  と打てば確かめられる。

// Node.js で動かしたときだけ：calc.js を読み込み、test を用意する（ブラウザでは test.html が用意する）
const calcTestInNode = typeof window === 'undefined';
if (calcTestInNode) {
  Object.assign(globalThis, require('../js/calc.js'));
  globalThis.calcTestNodeList = [];
  globalThis.test = (owner, name, fn) => calcTestNodeList.push({ owner, name, fn });
}

// ------------------------------------------------------------
// テストで使うデータ（計算ルールの「共通の条件」）
// 今日と、今年もらった額を入力した日は 2027/4/1。今年もらった額は 360,000円（1〜3月の支給分）。
// A店は時給1,100円・末締め・翌月25日払い。
// 3月のシフトは5時間×22日＝121,000円で、4/25支給のためまだもらっていない。
// ------------------------------------------------------------
function calcTestJobA(transport = 0) {
  return { id: 'A', name: 'A店', money: 1100, closing: 'end', payMonth: 1, payDay: 25, transport };
}

function calcTestJobB(transport = 0) {
  return { id: 'B', name: 'B店', money: 1300, closing: 15, payMonth: 0, payDay: 25, transport };
}

// 5時間（17:00〜22:00、休憩なし）のシフト
function calcTestShift(date, jobId = 'A') {
  return { date, start: '17:00', end: '22:00', breakMin: 0, jobId };
}

// A店の3月1日〜22日のシフト（22日分）
function calcTestMarchShifts() {
  const shifts = [];
  for (let day = 1; day <= 22; day++) {
    shifts.push(calcTestShift(`2027-03-${String(day).padStart(2, '0')}`));
  }
  return shifts;
}

// B店の3/17・20・24・27のシフト（テストケース6・12）
function calcTestBShifts() {
  return ['2027-03-17', '2027-03-20', '2027-03-24', '2027-03-27'].map(d => calcTestShift(d, 'B'));
}

// 共通の条件のデータ（storage.js と同じ形）
function calcTestData(shifts, jobs) {
  return { settings: { paidSoFar: 360000, paidInputDate: '2027-04-01' }, jobs, shifts, blockedPeriods: [] };
}

// ------------------------------------------------------------
// 1. 勤務時間と日給（calcDayPay）
// ------------------------------------------------------------
test('計算①', 'テストケース8：22:00〜2:00、休憩30分、深夜手当なし（0%）で日給3,850円', () => {
  const job = { id: 'A', money: 1100, nightRate: 0, transport: 0 };
  const shift = { date: '2027-03-01', start: '22:00', end: '02:00', breakMin: 30, jobId: 'A' };
  return { expected: 3850, actual: calcDayPay(shift, job) };
});

test('計算①', '日給：17:00〜22:00、休憩なし、時給1,100円で5,500円', () => {
  return { expected: 5500, actual: calcDayPay(calcTestShift('2027-04-03'), calcTestJobA()) };
});

test('計算①', '日給：休憩45分（17:00〜22:00、時給1,100円）で4時間15分、4,675円', () => {
  const shift = { date: '2027-04-03', start: '17:00', end: '22:00', breakMin: 45, jobId: 'A' };
  return { expected: 4675, actual: calcDayPay(shift, calcTestJobA()) };
});

test('計算①', '日給：1分刻みの時刻もOK（17:15〜21:45、休憩なし、時給1,100円）で4時間30分、4,950円', () => {
  const shift = { date: '2027-04-03', start: '17:15', end: '21:45', breakMin: 0, jobId: 'A' };
  return { expected: 4950, actual: calcDayPay(shift, calcTestJobA()) };
});

test('計算①', '日給：17:01〜22:00（4時間59分、時給1,100円）は5,481.66…円なので切り捨てて5,481円', () => {
  const shift = { date: '2027-04-03', start: '17:01', end: '22:00', breakMin: 0, jobId: 'A' };
  return { expected: 5481, actual: calcDayPay(shift, calcTestJobA()) };
});

// ------------------------------------------------------------
// 2. 給料日（calcPayDate）
// ------------------------------------------------------------
test('計算①', 'テストケース7：A店（末締め・翌月25日払い）の2027/12/10勤務は2028/1/25支給（2027年に入らない）', () => {
  return { expected: '2028-01-25', actual: calcPayDate('2027-12-10', calcTestJobA()) };
});

test('計算①', 'テストケース7：B店（15日締め・当月25日払い）の2027/12/10勤務は2027/12/25支給（2027年に入る）', () => {
  return { expected: '2027-12-25', actual: calcPayDate('2027-12-10', calcTestJobB()) };
});

test('計算①', 'テストケース7：B店の2027/12/20勤務は2028/1/25支給（2027年に入らない）', () => {
  return { expected: '2028-01-25', actual: calcPayDate('2027-12-20', calcTestJobB()) };
});

test('計算①', '給料日：20日締め・翌月10日払いの2027/12/10勤務は2028/1/10支給（計算ルールの表）', () => {
  const job = { id: 'C', money: 1000, closing: 20, payMonth: 1, payDay: 10, transport: 0 };
  return { expected: '2028-01-10', actual: calcPayDate('2027-12-10', job) };
});

test('計算①', '給料日：末締め・当月末日払いの2027/2/10勤務は2027/2/28支給（末日は月の最後の日）', () => {
  const job = { id: 'D', money: 1000, closing: 'end', payMonth: 0, payDay: 'end', transport: 0 };
  return { expected: '2027-02-28', actual: calcPayDate('2027-02-10', job) };
});

// ------------------------------------------------------------
// 3. 交通費を足した1回分（calcShiftIncome）
// ------------------------------------------------------------
test('計算①', '1回分：時給1,100円・交通費500円・5時間で6,000円', () => {
  return { expected: 6000, actual: calcShiftIncome(calcTestShift('2027-04-03'), calcTestJobA(500)) };
});

// ------------------------------------------------------------
// 4. 見込み年収（calcExpectedIncome）
// ------------------------------------------------------------
test('計算①', 'テストケース1（共通の条件）：見込み年収481,000円', () => {
  const data = calcTestData(calcTestMarchShifts(), [calcTestJobA()]);
  return { expected: 481000, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', 'テストケース10：8/12に5時間（5,500円）を登録すると見込み年収486,500円', () => {
  const data = calcTestData([...calcTestMarchShifts(), calcTestShift('2027-08-12')], [calcTestJobA()]);
  return { expected: 486500, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', 'テストケース11：A店の交通費500円で見込み年収492,000円', () => {
  const data = calcTestData(calcTestMarchShifts(), [calcTestJobA(500)]);
  return { expected: 492000, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', 'テストケース12：掛け持ち＋交通費（A店500円・B店300円）で見込み年収519,200円', () => {
  const data = calcTestData([...calcTestMarchShifts(), ...calcTestBShifts()], [calcTestJobA(500), calcTestJobB(300)]);
  return { expected: 519200, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', 'テストケース5：4〜11月に毎月165,000円で見込み年収1,801,000円', () => {
  const shifts = calcTestMarchShifts();
  for (let month = 4; month <= 11; month++) {
    for (let day = 1; day <= 30; day++) {
      shifts.push(calcTestShift(`2027-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`));
    }
  }
  return { expected: 1801000, actual: calcExpectedIncome(calcTestData(shifts, [calcTestJobA()]), 2027) };
});

test('計算①', '見込み年収：入力日までに支給の分（2月勤務→3/25支給）と来年支給の分（12月勤務）は足さない', () => {
  const shifts = [...calcTestMarchShifts(), calcTestShift('2027-02-10'), calcTestShift('2027-12-10')];
  return { expected: 481000, actual: calcExpectedIncome(calcTestData(shifts, [calcTestJobA()]), 2027) };
});

// ------------------------------------------------------------
// 5. その他の収入と、年の切り替わり（12/16 会議で担当になった分）
// ------------------------------------------------------------
test('計算①', 'その他の収入：テストケース1＋その他の収入50,000円で見込み年収531,000円', () => {
  const data = calcTestData(calcTestMarchShifts(), [calcTestJobA()]);
  data.settings.otherIncome = 50000;
  return { expected: 531000, actual: calcExpectedIncome(data, 2027) };
});

// 12月のデータ：2026/12/1 に今年もらった額1,200,000円・その他の収入30,000円を入力。
// A店で12/20に5時間（5,500円）。A店は翌月払いなので2027/1/25支給。
function calcTestDecemberData() {
  return {
    settings: { paidSoFar: 1200000, otherIncome: 30000, paidInputDate: '2026-12-01' },
    jobs: [calcTestJobA()],
    shifts: [calcTestShift('2026-12-20')],
    blockedPeriods: []
  };
}

test('計算①', '年の切り替わり：2026年に入力した額は2027年に数えない（2027年の見込み年収5,500円）', () => {
  return { expected: 5500, actual: calcExpectedIncome(calcTestDecemberData(), 2027) };
});

test('計算①', '年の切り替わり：2026年の見込み年収は1,230,000円（12/20の分は2027年に支給）', () => {
  return { expected: 1230000, actual: calcExpectedIncome(calcTestDecemberData(), 2026) };
});

// ------------------------------------------------------------
// 6. 見込み年収がそろうか（calc.js と target.js で同じになるか）
//    target.js は test.html では calc.js の後に読み込まれる。Node.js では calc.js だけなので、このテストは飛ばす。
// ------------------------------------------------------------
if (typeof computeTargetForYear === 'function') {
  test('計算①', 'そろうか：テストケース12の見込み年収が target.js と同じ（519,200円）', () => {
    const data = calcTestData([...calcTestMarchShifts(), ...calcTestBShifts()], [calcTestJobA(500), calcTestJobB(300)]);
    return {
      expected: computeTargetForYear(data, '2027-04-01').estimatedAnnualIncome,
      actual: calcExpectedIncome(data, 2027)
    };
  });

  test('計算①', 'そろうか：12月（入力日が去年）でも target.js と同じ（2027年）', () => {
    const data = calcTestDecemberData();
    data.settings.otherIncome = 0;   // target.js はその他の収入を足さないので、ここでは0でそろえる
    return {
      expected: computeTargetForYear(data, '2026-12-14', 2027).estimatedAnnualIncome,
      actual: calcExpectedIncome(data, 2027)
    };
  });

  test('計算①', 'そろうか：その他の収入50,000円を、ホームと同じ渡し方にすると target.js と同じ', () => {
    const data = calcTestData(calcTestMarchShifts(), [calcTestJobA()]);
    data.settings.otherIncome = 50000;
    // home.js は「今年もらった額＋その他の収入」を paidSoFar にして target.js に渡している
    const homeStyle = { ...data, settings: { ...data.settings, paidSoFar: 360000 + 50000 } };
    return {
      expected: computeTargetForYear(homeStyle, '2027-04-01').estimatedAnnualIncome,
      actual: calcExpectedIncome(data, 2027)
    };
  });
}

// ------------------------------------------------------------
// 7. 土日祝の時給と深夜手当（12/26 会議）
//    計算の例のバイト先：時給1,100円・土日祝の時給1,200円・深夜手当25%。
//    2027/1/8 は金曜、1/9 は土曜、1/10 は日曜、1/11 は成人の日（祝日）、1/12 は火曜。
// ------------------------------------------------------------
function calcTestJobN(changes = {}) {
  return {
    id: 'N', name: '計算の例の店', money: 1100, weekendMoney: 1200, nightRate: 25,
    closing: 'end', payMonth: 1, payDay: 25, transportType: 'shift', transport: 0, ...changes
  };
}

function calcTestShiftN(date, start, end, breakMin = 0) {
  return { date, start, end, breakMin, jobId: 'N' };
}

test('計算①', '計算の例1：2027/1/8（金）17:00〜23:00 は通常300分・深夜60分で6,875円', () => {
  return { expected: 6875, actual: calcDayPay(calcTestShiftN('2027-01-08', '17:00', '23:00'), calcTestJobN()) };
});

test('計算①', '計算の例2：2027/1/9（土）17:00〜23:00 は土日祝の時給1,200円で7,500円', () => {
  return { expected: 7500, actual: calcDayPay(calcTestShiftN('2027-01-09', '17:00', '23:00'), calcTestJobN()) };
});

// 祝日は holidays.js（山形）が読み込まれているときだけ確かめる（Node.js では飛ばす）
if (typeof holidayIs === 'function') {
  test('計算①', '計算の例3：2027/1/11（月・成人の日）17:00〜23:00 は祝日なので7,500円', () => {
    return { expected: 7500, actual: calcDayPay(calcTestShiftN('2027-01-11', '17:00', '23:00'), calcTestJobN()) };
  });
}

test('計算①', '計算の例4：2026/12/22（火）22:00〜02:00、休憩30分は深夜210分で4,812円（4,812.5を切り捨て）', () => {
  return { expected: 4812, actual: calcDayPay(calcTestShiftN('2026-12-22', '22:00', '02:00', 30), calcTestJobN()) };
});

test('計算①', '平日：2027/1/12（火）17:00〜23:00 は祝日の次の日でも平日の時給で6,875円', () => {
  return { expected: 6875, actual: calcDayPay(calcTestShiftN('2027-01-12', '17:00', '23:00'), calcTestJobN()) };
});

test('計算①', '日曜：2027/1/10（日）17:00〜23:00 は7,500円', () => {
  return { expected: 7500, actual: calcDayPay(calcTestShiftN('2027-01-10', '17:00', '23:00'), calcTestJobN()) };
});

test('計算①', '土日祝の時給が空（null）なら、土曜でも平日と同じ6,875円', () => {
  const job = calcTestJobN({ weekendMoney: null });
  return { expected: 6875, actual: calcDayPay(calcTestShiftN('2027-01-09', '17:00', '23:00'), job) };
});

test('計算①', '日をまたぐ：金曜22:00〜土曜02:00 は開始日（金）の時給で、深夜240分で5,500円', () => {
  return { expected: 5500, actual: calcDayPay(calcTestShiftN('2027-01-08', '22:00', '02:00'), calcTestJobN()) };
});

test('計算①', '日をまたぐ：日曜22:00〜月曜02:00 は開始日（日）の土日祝の時給で6,000円', () => {
  return { expected: 6000, actual: calcDayPay(calcTestShiftN('2027-01-10', '22:00', '02:00'), calcTestJobN()) };
});

test('計算①', '早朝：04:00〜09:00 は深夜60分（4〜5時）・通常240分で5,775円', () => {
  return { expected: 5775, actual: calcDayPay(calcTestShiftN('2027-01-12', '04:00', '09:00'), calcTestJobN()) };
});

test('計算①', '夜通し：21:00〜06:00、休憩60分は休憩を通常の分から引き、通常60分・深夜420分で10,725円', () => {
  return { expected: 10725, actual: calcDayPay(calcTestShiftN('2027-01-12', '21:00', '06:00', 60), calcTestJobN()) };
});

test('計算①', '休憩：21:30〜01:00、休憩60分は通常の30分で足りない分を深夜から引き、深夜150分で3,437円', () => {
  return { expected: 3437, actual: calcDayPay(calcTestShiftN('2027-01-12', '21:30', '01:00', 60), calcTestJobN()) };
});

test('計算①', '分け方：22:00〜02:00、休憩30分は { normal: 0, night: 210 }', () => {
  return { expected: { normal: 0, night: 210 }, actual: calcSplitMinutes(calcTestShiftN('2026-12-22', '22:00', '02:00', 30)) };
});

test('計算①', '深夜手当30%のバイト先：22:00〜23:00 は1,100円×1.3で1,430円', () => {
  return { expected: 1430, actual: calcDayPay(calcTestShiftN('2027-01-12', '22:00', '23:00'), calcTestJobN({ nightRate: 30 })) };
});

test('計算①', '1分刻み＋深夜：21:45〜22:15 は通常15分・深夜15分で618円（618.75を切り捨て）', () => {
  return { expected: 618, actual: calcDayPay(calcTestShiftN('2027-01-12', '21:45', '22:15'), calcTestJobN()) };
});

test('計算①', '古いデータ（土日祝の時給・深夜手当・交通費の種類の項目がない）：土曜17:00〜23:00 は平日の時給・深夜25%で6,875円', () => {
  const oldJob = { id: 'A', name: 'A店', money: 1100, closing: 'end', payMonth: 1, payDay: 25, transport: 0 };
  return { expected: 6875, actual: calcDayPay(calcTestShiftN('2027-01-09', '17:00', '23:00'), oldJob) };
});

test('計算①', 'まちがった値：深夜手当の割合が -5 や 25.5、土日祝の時給が 0 ならエラー', () => {
  const shift = calcTestShiftN('2027-01-09', '17:00', '23:00');
  const results = [{ nightRate: -5 }, { nightRate: 25.5 }, { weekendMoney: 0 }].map(changes => {
    try { calcDayPay(shift, calcTestJobN(changes)); return 'エラーにならない'; } catch (e) { return 'エラー'; }
  });
  return { expected: ['エラー', 'エラー', 'エラー'], actual: results };
});

// ------------------------------------------------------------
// 8. 交通費の種類（1回ごと・1か月ごと・なし）（12/26 会議）
//    C店：時給1,100円・末締め・翌月25日払い・交通費1か月8,000円。シフトは 17:00〜22:00（5,500円）。
//    1/9・1/20 の勤務は 2/25 支給、2/3 は 3/25 支給、12/10 は 2028/1/25 支給。
// ------------------------------------------------------------
function calcTestJobC(changes = {}) {
  return {
    id: 'C', name: 'C店', money: 1100, weekendMoney: null, nightRate: 25,
    closing: 'end', payMonth: 1, payDay: 25, transportType: 'month', transport: 8000, ...changes
  };
}

function calcTestMonthData(settings) {
  return {
    settings,
    jobs: [calcTestJobC()],
    shifts: ['2027-01-09', '2027-01-20', '2027-02-03', '2027-12-10'].map(d => calcTestShift(d, 'C')),
    blockedPeriods: []
  };
}

test('計算①', '1回分：交通費が「1か月ごと」なら、1回分は日給だけ（5,500円）', () => {
  return { expected: 5500, actual: calcShiftIncome(calcTestShift('2027-04-05', 'C'), calcTestJobC()) };
});

test('計算①', '1回分：交通費が「なし」なら、金額が残っていても日給だけ（5,500円）', () => {
  return { expected: 5500, actual: calcShiftIncome(calcTestShift('2027-04-05', 'C'), calcTestJobC({ transportType: 'none', transport: 500 })) };
});

test('計算①', '1回分：古いデータ（交通費の種類がない）は「1回ごと」として6,000円', () => {
  return { expected: 6000, actual: calcShiftIncome(calcTestShift('2027-04-05'), calcTestJobA(500)) };
});

test('計算①', '1か月ごとの交通費：シフトのある給料日（2/25・3/25）ごとに8,000円。同じ給料日の2回目と、来年支給の分は出さない', () => {
  const data = calcTestMonthData({ paidSoFar: 0, paidInputDate: '2027-01-01' });
  return {
    expected: [
      { payDate: '2027-02-25', jobId: 'C', amount: 8000 },
      { payDate: '2027-03-25', jobId: 'C', amount: 8000 }
    ],
    actual: calcMonthTransport(data, 2027)
  };
});

test('計算①', '1か月ごとの交通費：2028年には 2028/1/25 の1件だけ', () => {
  const data = calcTestMonthData({ paidSoFar: 0, paidInputDate: '2027-01-01' });
  return { expected: [{ payDate: '2028-01-25', jobId: 'C', amount: 8000 }], actual: calcMonthTransport(data, 2028) };
});

test('計算①', '1か月ごとの交通費：0円のバイト先は一覧に出さない', () => {
  const data = calcTestMonthData({ paidSoFar: 0, paidInputDate: '2027-01-01' });
  data.jobs = [calcTestJobC({ transport: 0 })];
  return { expected: [], actual: calcMonthTransport(data, 2027) };
});

test('計算①', '見込み年収：シフト3回（16,500円）＋1か月ごとの交通費2回（16,000円）で32,500円', () => {
  const data = calcTestMonthData({ paidSoFar: 0, paidInputDate: '2027-01-01' });
  return { expected: 32500, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', '見込み年収：2/25 に「今年もらった額」19,000円（1月分＋交通費）を入れたら、2/25 の交通費は二重に足さず32,500円', () => {
  const data = calcTestMonthData({ paidSoFar: 19000, paidInputDate: '2027-02-25' });
  return { expected: 32500, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', '見込み年収：1回ごと（A店、交通費500円）と1か月ごと（C店）の掛け持ち', () => {
  const data = calcTestMonthData({ paidSoFar: 0, paidInputDate: '2027-01-01' });
  data.jobs.push(calcTestJobA(500));
  data.shifts.push(calcTestShift('2027-01-15'), calcTestShift('2027-01-16')); // A店：各6,000円、2/25 支給
  return { expected: 32500 + 12000, actual: calcExpectedIncome(data, 2027) };
});

test('計算①', 'まちがった値：交通費の種類が \'week\' ならエラー', () => {
  let actual = 'エラーにならない';
  try { calcShiftIncome(calcTestShift('2027-04-05', 'C'), calcTestJobC({ transportType: 'week' })); } catch (e) { actual = 'エラー'; }
  return { expected: 'エラー', actual };
});

// ------------------------------------------------------------
// Node.js で動かしたときだけ：test.html と同じ比べ方で結果を表示する
// ------------------------------------------------------------
if (calcTestInNode) {
  let okCount = 0;
  for (const t of calcTestNodeList) {
    let expected, actual, error = '';
    try {
      ({ expected, actual } = t.fn());
    } catch (e) {
      error = e.message;
    }
    const ok = !error && JSON.stringify(expected) === JSON.stringify(actual);
    if (ok) okCount++;
    console.log(`${ok ? '○' : '×'} ${t.name}`);
    if (!ok) console.log(error ? `    エラー：${error}` : `    正解: ${expected} ／ 実際の値: ${actual}`);
  }
  console.log(`\n${calcTestNodeList.length}個中 ${okCount}個が○`);
}
