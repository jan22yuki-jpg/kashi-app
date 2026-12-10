//担当:山形・たくみ・けんと
/**
 * "HH:MM" 形式の時刻文字列を 0:00 からの経過分数に変換する
 * @param {string} timeStr - "22:00" や "02:00" など
 * @returns {number} 分数
 */
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * 1シフトの勤務時間（時間単位）と日給（円）を計算する
 * @param {string} startTime - 開始時刻 ("HH:MM")
 * @param {string} endTime - 終了時刻 ("HH:MM")
 * @param {number} breakMinutes - 休憩時間（分）
 * @param {number} hourlyWage - 時給（円）
 * @returns {{ workHours: number, dailyWage: number }} 勤務時間と日給
 */
function calculateShiftPay(startTime, endTime, breakMinutes, hourlyWage) {
  const startMin = timeToMinutes(startTime);
  let endMin = timeToMinutes(endTime);

  // 終了が開始より前（または同じ）なら、日をまたいだとして24時間(1440分)を足す
  if (endMin <= startMin) {
    endMin += 24 * 60;
  }

  // 総拘束時間（分）から休憩（分）を引く（0未満にならないようガード）
  const workMinutes = Math.max(0, endMin - startMin - breakMinutes);

  // 時間単位に変換
  const workHours = workMinutes / 60;

  // 日給 = 勤務時間 × 時給（1円未満は切り捨て）
  const dailyWage = Math.floor(workHours * hourlyWage);

  return {
    workHours,
    dailyWage,
  };
}

// ==========================================
// テストケース No.8 の検証
// 条件: 22:00〜翌2:00、休憩30分、時給1,100円 → 3,850円
// ==========================================
const testCase8 = calculateShiftPay("22:00", "02:00", 30, 1100);
console.log("勤務時間:", testCase8.workHours, "時間"); // => 3.5 時間
console.log("日給:", testCase8.dailyWage, "円");       // => 3850 円
console.assert(testCase8.dailyWage === 3850, "テストケース8が一致しません");
