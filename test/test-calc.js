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
test('計算①', 'テストケース8：22:00〜2:00、休憩30分で日給3,850円', () => {
  const job = { id: 'A', money: 1100, transport: 0 };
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

test('計算①', '日給：30分刻みでない時刻（17:15）はエラーになる', () => {
  const shift = { date: '2027-04-03', start: '17:15', end: '22:00', breakMin: 0, jobId: 'A' };
  let actual = 'エラーにならない';
  try { calcDayPay(shift, calcTestJobA()); } catch (e) { actual = 'エラー'; }
  return { expected: 'エラー', actual };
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
