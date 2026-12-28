// 担当：PM
// holidays.js のテスト
// 書き方は test-calc.js と同じ：test('PM', 'テストの名前', () => ({ expected: 正解, actual: 関数の結果 }));

// Node.js で動かしたときだけ：holidays.js を読み込み、test を用意する（ブラウザでは test.html が用意する）
const holidayTestInNode = typeof window === 'undefined';
if (holidayTestInNode) {
  Object.assign(globalThis, require('../js/holidays.js'));
  globalThis.holidayTestNodeList = [];
  globalThis.test = (owner, name, fn) => holidayTestNodeList.push({ owner, name, fn });
}

test('PM', '祝日：2027/1/11（成人の日）は祝日', () => ({ expected: true, actual: holidayIs('2027-01-11') }));
test('PM', '祝日：2027/1/12（火）は祝日でない', () => ({ expected: false, actual: holidayIs('2027-01-12') }));
test('PM', '祝日：2026/5/6（振替休日）は祝日', () => ({ expected: true, actual: holidayIs('2026-05-06') }));
test('PM', '祝日：2026/9/22（国民の休日）は祝日', () => ({ expected: true, actual: holidayIs('2026-09-22') }));
test('PM', '祝日：2027/3/22（振替休日）は祝日', () => ({ expected: true, actual: holidayIs('2027-03-22') }));
test('PM', '祝日：2026/12/25 は祝日でない', () => ({ expected: false, actual: holidayIs('2026-12-25') }));
test('PM', '祝日の数：2026年は18日、2027年は17日', () => ({
  expected: [18, 17],
  actual: [
    HOLIDAY_DATES.filter(d => d.startsWith('2026-')).length,
    HOLIDAY_DATES.filter(d => d.startsWith('2027-')).length,
  ],
}));

// Node.js で動かしたときだけ：結果を表示する
if (holidayTestInNode) {
  let ok = 0;
  holidayTestNodeList.forEach(t => {
    const r = t.fn();
    const pass = JSON.stringify(r.expected) === JSON.stringify(r.actual);
    if (pass) ok++;
    console.log(`${pass ? '○' : '×'} ${t.name}  正解=${JSON.stringify(r.expected)} 結果=${JSON.stringify(r.actual)}`);
  });
  console.log(`${holidayTestNodeList.length}個中 ${ok}個が○`);
}