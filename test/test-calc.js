// 担当：けんと
// calc.js のテスト
// 書き方：test('計算①', 'テストの名前', () => ({ expected: 正解, actual: 関数の結果 }));

test('計算①', 'テストケース8：22:00〜2:00、休憩30分で日給3,850円', () => {
  const job = { id: 'A', money: 1100, transport: 0 };
  const shift = { date: '2027-03-01', start: '22:00', end: '02:00', breakMin: 30, jobId: 'A' };
  return { expected: 3850, actual: calcDayPay(shift, job) };
});