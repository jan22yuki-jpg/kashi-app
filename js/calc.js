//担当:山形・たくみ・けんと
// calc.js — バイト代アプリの計算
// ブラウザでは <script src="calc.js"></script> で読み込む。
// Node.js では const calc = require("./calc.js"); で読み込める（テスト用）。

// ------------------------------------------------------------
// 1. シフトの勤務時間と日給
// ------------------------------------------------------------

const MINUTES_PER_DAY = 24 * 60;

/**
 * "HH:MM" の時刻を、0時からの分に変える。
 * 例: "17:00" → 1020、"2:00" → 120
 * 30分刻みでない時刻や、形が正しくない時刻はエラーにする。
 */
function toMinutes(time) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(time).trim());
  if (!m) {
    throw new Error(`時刻の形が正しくありません（例: 17:00）: ${time}`);
  }
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour > 23 || minute > 59) {
    throw new Error(`ありえない時刻です: ${time}`);
  }
  if (minute % 30 !== 0) {
    throw new Error(`時刻は30分刻みで入れてください: ${time}`);
  }
  return hour * 60 + minute;
}

/**
 * シフトの勤務時間（分）を出す。休憩は引いた後の時間。
 * 終了が開始より前なら、日をまたいだシフトとして計算する。
 * 例: 22:00〜2:00、休憩30分 → 210分（3.5時間）
 */
function calcWorkMinutes(start, end, breakMinutes = 0) {
  const startMin = toMinutes(start);
  let endMin = toMinutes(end);

  if (endMin === startMin) {
    throw new Error(`開始と終了が同じ時刻です: ${start}〜${end}`);
  }
  if (endMin < startMin) {
    endMin += MINUTES_PER_DAY; // 日をまたぐシフト
  }

  if (!Number.isInteger(breakMinutes) || breakMinutes < 0) {
    throw new Error(`休憩は0以上の分（整数）で入れてください: ${breakMinutes}`);
  }

  const stayMinutes = endMin - startMin; // 休憩を含めた、いる時間
  if (breakMinutes >= stayMinutes) {
    throw new Error(`休憩（${breakMinutes}分）がシフトの長さ（${stayMinutes}分）以上です`);
  }

  return stayMinutes - breakMinutes;
}

/**
 * 1回のシフトの勤務時間と日給を出す。
 * shift: { start: "22:00", end: "2:00", breakMinutes: 30 }
 * wage : 時給（円）
 * 戻り値: { workMinutes: 210, workHours: 3.5, pay: 3850 }
 * 日給 = 勤務時間 × 時給（1円未満は切り捨て）。交通費はここでは足さない。
 */
function calcShift(shift, wage) {
  if (!Number.isInteger(wage) || wage <= 0) {
    throw new Error(`時給は1以上の整数（円）で入れてください: ${wage}`);
  }
  const workMinutes = calcWorkMinutes(shift.start, shift.end, shift.breakMinutes ?? 0);
  const pay = Math.floor((workMinutes * wage) / 60);
  return { workMinutes, workHours: workMinutes / 60, pay };
}

// Node.js（テスト）からも使えるようにする。ブラウザでは何もしない。
if (typeof module !== "undefined" && module.exports) {
  module.exports = { toMinutes, calcWorkMinutes, calcShift };
}
