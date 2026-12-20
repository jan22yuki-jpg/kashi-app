// 担当：けんと
// js/calc.js — 計算①：給料と年収
// 計算ルールは「バイト代アプリ 計算ルール（手順1）」のとおり。変更しました。
// 名前はすべて頭に calc を付ける（ほかの人のファイルと名前がぶつからないように）。
//
// データの形は storage.js と同じ。
//   バイト先 job:   { id: 'A', name: 'カフェ', money: 1100, closing: 'end', payMonth: 1, payDay: 25, transport: 500 }
//     money     … 時給（円）
//     closing   … 締め日。1〜28 の数字か、末日なら 'end'
//     payMonth  … 当月払いなら 0、翌月払いなら 1
//     payDay    … 給料日。1〜28 の数字か、末日なら 'end'
//     transport … 交通費（出勤1回あたりの円。なければ 0）
//   シフト shift:   { date: '2026-12-14', start: '17:00', end: '22:00', breakMin: 0, jobId: 'A' }
//     date は働き始めた日。日をまたぐシフトもこの日の勤務として扱う。
//   設定 settings:  { paidSoFar: 360000, otherIncome: 0, paidInputDate: '2026-12-01' }
//     otherIncome … その他の収入（円。バイト代以外の収入。なければ 0）

const CALC_MINUTES_PER_DAY = 24 * 60;

// ============================================================
// 1. 勤務時間と日給（calcDayPay）
// ============================================================

// "17:00" のような時刻を、0時からの分に変える（例: '17:00' → 1020、'02:00' → 120）。
// 30分刻みでない時刻や、形が正しくない時刻はエラーにする。
function calcToMinutes(time) {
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

// シフトの勤務時間（分）を出す。休憩は引いた後の時間。
// 終了が開始より前なら、日をまたいだシフトとして計算する。
// 例: 22:00〜02:00、休憩30分 → 210分（3.5時間）
function calcWorkMinutes(shift) {
  const breakMin = shift.breakMin ?? 0;
  const startMin = calcToMinutes(shift.start);
  let endMin = calcToMinutes(shift.end);

  if (endMin === startMin) {
    throw new Error(`開始と終了が同じ時刻です: ${shift.start}〜${shift.end}`);
  }
  if (endMin < startMin) {
    endMin += CALC_MINUTES_PER_DAY; // 日をまたぐシフト
  }

  if (!Number.isInteger(breakMin) || breakMin < 0) {
    throw new Error(`休憩は0以上の分（整数）で入れてください: ${breakMin}`);
  }
  const stayMinutes = endMin - startMin; // 休憩を含めた、いる時間
  if (breakMin >= stayMinutes) {
    throw new Error(`休憩（${breakMin}分）がシフトの長さ（${stayMinutes}分）以上です`);
  }

  return stayMinutes - breakMin;
}

// 1回のシフトの日給（円）を出す。交通費はここでは足さない。
// 日給 = 勤務時間 × 時給（1円未満は切り捨て）
// 例: 22:00〜02:00、休憩30分、時給1,100円 → 3,850
function calcDayPay(shift, job) {
  if (!Number.isInteger(job.money) || job.money <= 0) {
    throw new Error(`時給は1以上の整数（円）で入れてください: ${job.money}`);
  }
  return Math.floor((calcWorkMinutes(shift) * job.money) / 60);
}

// ============================================================
// 日付の道具（このファイルの中で使う）
// 日付は '2027-04-03' の形の文字列で扱う。この形どうしなら、文字列のまま大小を比べられる。
// ============================================================

// '2027-04-03' → { year: 2027, month: 4, day: 3 }
function calcParseDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr));
  if (!m) {
    throw new Error(`日付の形が正しくありません（例: 2027-04-03）: ${dateStr}`);
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > calcDaysInMonth(year, month)) {
    throw new Error(`ありえない日付です: ${dateStr}`);
  }
  return { year, month, day };
}

// (2027, 4, 3) → '2027-04-03'
function calcFormatDate(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// その月の日数（例: 2027年2月 → 28）
function calcDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

// 年と月に n か月を足す（例: 2027年12月に1 → 2028年1月）
function calcAddMonths(year, month, n) {
  const index = year * 12 + (month - 1) + n;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

// 締め日・給料日の設定を、その月の実際の日にちに直す。
// 'end'（末日）なら、その月の最後の日。数字がその月の日数より大きいときも最後の日にする。
function calcResolveDay(year, month, setting) {
  const last = calcDaysInMonth(year, month);
  if (setting === 'end') return last;
  if (!Number.isInteger(setting) || setting < 1 || setting > 31) {
    throw new Error(`締め日・給料日は1〜31の数字か 'end'（末日）で入れてください: ${setting}`);
  }
  return Math.min(setting, last);
}

// jobs の中から id が jobId のバイト先を探す。なければエラー。
function calcFindJob(jobs, jobId) {
  const job = (jobs ?? []).find(j => j.id === jobId);
  if (!job) {
    throw new Error(`バイト先が見つかりません: ${jobId}`);
  }
  return job;
}

// ============================================================
// 2. 給料日（calcPayDate）
// ============================================================

// その日の勤務の給料日を出す。
//   date: 勤務した日 '2027-12-10'（シフトがない日でも使える）
//   job : バイト先（closing・payMonth・payDay を使う）
//   戻り値: 給料日 '2028-01-25'
// 1) 勤務日がその月の締め日以前なら、締め期間の終わりはその月。後なら翌月。
// 2) 給料日は、締め期間の終わりの月（当月払い）か、その翌月（翌月払い）の給料日。
function calcPayDate(date, job) {
  const { year, month, day } = calcParseDate(date);

  // 1) 締め期間の終わりの月
  const closingDay = calcResolveDay(year, month, job.closing);
  const closeMonth = day <= closingDay ? { year, month } : calcAddMonths(year, month, 1);

  // 2) 給料が支払われる月
  if (job.payMonth !== 0 && job.payMonth !== 1) {
    throw new Error(`支払いは 0（当月払い）か 1（翌月払い）で入れてください: ${job.payMonth}`);
  }
  const pay = calcAddMonths(closeMonth.year, closeMonth.month, job.payMonth);
  return calcFormatDate(pay.year, pay.month, calcResolveDay(pay.year, pay.month, job.payDay));
}

// ============================================================
// 3. 交通費を足した1回分（calcShiftIncome）
// ============================================================

// 1回のシフトで年収に数える額 = 日給 + 交通費（出勤1回あたり）。
// 社会保険の扶養の判定では通勤手当も収入に入るので、交通費も全額足す。
// 例: 時給1,100円・交通費500円・5時間 → 5,500 + 500 = 6,000
// 画面で「日給5,500円＋交通費500円」と分けて出すときは、calcDayPay(shift, job) と job.transport を使う。
function calcShiftIncome(shift, job) {
  const transport = job.transport ?? 0;
  if (!Number.isInteger(transport) || transport < 0) {
    throw new Error(`交通費は0以上の整数（円）で入れてください: ${job.transport}`);
  }
  return calcDayPay(shift, job) + transport;
}

// ============================================================
// 4. 見込み年収（calcExpectedIncome）
// ============================================================

// その年の見込み年収（円）を出す。
//   data: loadData() で読み込んだデータ（settings・jobs・shifts を使う）
//   year: 対象の年（例: 2027）
// 見込み年収 = 今年もらった額（settings.paidSoFar）
//            + その他の収入（settings.otherIncome）
//            + 登録済みのシフトのうち、次の2つに当てはまる分の「日給＋交通費」
//              ・給料日が対象の年
//              ・給料日が「今年もらった額」を入力した日（settings.paidInputDate）より後
// 入力した日までに支給された分は paidSoFar に入っているので、二重に数えない。
// 入力した日がまだない（null）ときは、対象の年に支給される分を全部足す。
// 入れない期間の日に登録したシフトも、そのまま数える。
// 今年もらった額とその他の収入は「入力した日の年」の分なので、それより後の年には数えない
// （例：2026/12/1 に入力した額は、2027年の見込み年収には入れない。target.js・home.js と同じ）。
function calcExpectedIncome(data, year) {
  const paidSoFar = data.settings?.paidSoFar ?? 0;
  const otherIncome = data.settings?.otherIncome ?? 0;
  const paidInputDate = data.settings?.paidInputDate ?? null;
  if (!Number.isInteger(paidSoFar) || paidSoFar < 0) {
    throw new Error(`今年もらった額は0以上の整数（円）で入れてください: ${paidSoFar}`);
  }
  if (!Number.isInteger(otherIncome) || otherIncome < 0) {
    throw new Error(`その他の収入は0以上の整数（円）で入れてください: ${otherIncome}`);
  }
  if (paidInputDate !== null) calcParseDate(paidInputDate); // 形が正しいか確かめる
  if (!Number.isInteger(year)) {
    throw new Error(`対象の年を数字で入れてください: ${year}`);
  }

  // 入力した日の年が対象の年より前なら、今年もらった額とその他の収入は数えない
  const inputYear = paidInputDate === null ? year : calcParseDate(paidInputDate).year;
  let total = inputYear < year ? 0 : paidSoFar + otherIncome;
  for (const shift of data.shifts ?? []) {
    const job = calcFindJob(data.jobs, shift.jobId);
    const payDate = calcPayDate(shift.date, job);
    const paidInYear = calcParseDate(payDate).year === year;
    const paidAfterInput = paidInputDate === null || payDate > paidInputDate;
    if (paidInYear && paidAfterInput) {
      total += calcShiftIncome(shift, job);
    }
  }
  return total;
}

// Node.js（テスト）からも使えるようにする。ブラウザでは何もしない。
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calcToMinutes, calcWorkMinutes, calcDayPay,
    calcParseDate, calcFormatDate, calcDaysInMonth, calcAddMonths, calcResolveDay, calcFindJob,
    calcPayDate, calcShiftIncome, calcExpectedIncome,
  };
}
