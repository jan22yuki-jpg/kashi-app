// 担当：けんと
// js/calc.js — 計算①：給料と年収
// 計算ルールは「バイト代アプリ 計算ルール（手順1）」のとおり。
// 12/26 会議で、1分刻みの時刻・土日祝の時給・深夜手当・交通費の種類（1回ごと／1か月ごと／なし）を足した。
// 名前はすべて頭に calc を付ける（ほかの人のファイルと名前がぶつからないように）。
//
// データの形は storage.js と同じ。
//   バイト先 job:   { id: 'A', name: 'カフェ', money: 1100, weekendMoney: 1200, nightRate: 25,
//                     closing: 'end', payMonth: 1, payDay: 25, transportType: 'shift', transport: 500 }
//     money     … 時給（円）
//     weekendMoney … 土日祝の時給（円）。null なら平日と同じ（12/26 会議）
//     nightRate … 深夜手当の割合（%）。22:00〜翌5:00 に足す。0 なら手当なし。項目がない古いデータは 25
//     closing   … 締め日。1〜28 の数字か、末日なら 'end'
//     payMonth  … 当月払いなら 0、翌月払いなら 1
//     payDay    … 給料日。1〜28 の数字か、末日なら 'end'
//     transportType … 交通費の種類。'shift'（1回ごと）・'month'（1か月ごと）・'none'（なし）。項目がない古いデータは 'shift'
//     transport … 交通費（円）。'shift' なら出勤1回分、'month' なら1か月分、'none' なら使わない
//   シフト shift:   { date: '2026-12-14', start: '17:00', end: '22:00', breakMin: 0, jobId: 'A' }
//     date は働き始めた日。日をまたぐシフトもこの日の勤務として扱う（土日祝かどうかもこの日で決める）。
//     start・end は1分刻みでよい（12/26 会議）。
//   設定 settings:  { paidSoFar: 360000, otherIncome: 0, paidInputDate: '2026-12-01' }
//     otherIncome … その他の収入（円。バイト代以外の収入。なければ 0）

const CALC_MINUTES_PER_DAY = 24 * 60;

// 深夜の時間帯（22:00〜翌5:00）。シフトの開始日の 0:00 からの分で表す。
// 日をまたぐシフトもあるので、開始日の朝・開始日の夜〜翌朝・翌日の夜〜翌々朝の3つ。
const CALC_NIGHT_RANGES = [
  [0, 5 * 60],          // 開始日の 0:00〜5:00
  [22 * 60, 29 * 60],   // 開始日の 22:00〜翌日の 5:00
  [46 * 60, 53 * 60],   // 翌日の 22:00〜翌々日の 5:00（23時間ほどの長いシフトのときだけ）
];

// 深夜手当の割合（%）の初めの値。項目がない古いデータもこの値で計算する（storage.js と同じ 25）。
const CALC_DEFAULT_NIGHT_RATE = 25;

// ============================================================
// 1. 勤務時間と日給（calcDayPay）
// ============================================================

// "17:00" のような時刻を、0時からの分に変える（例: '17:00' → 1020、'02:00' → 120）。
// 時刻は1分刻みで入れられる（12/26 にチームで決定。前は30分刻みだけ）。
// 形が正しくない時刻や、ありえない時刻はエラーにする。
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

// シフトの勤務時間（休憩を引いた後）を、深夜でない分と深夜の分（22:00〜翌5:00）に分ける。
// 休憩をとった時間帯は分からないので、深夜でない分から先に引き、足りなければ深夜の分から引く
// （深夜の分が多く残るので、見込み年収が少なく出にくい。12/26 会議の案）。
// 例: 17:00〜23:00、休憩なし → { normal: 300, night: 60 }
// 例: 22:00〜02:00、休憩30分 → { normal: 0, night: 210 }
function calcSplitMinutes(shift) {
  const workMinutes = calcWorkMinutes(shift); // 時刻と休憩のチェックもここで行う
  const startMin = calcToMinutes(shift.start);
  let endMin = calcToMinutes(shift.end);
  if (endMin < startMin) {
    endMin += CALC_MINUTES_PER_DAY; // 日をまたぐシフト
  }

  let nightStay = 0; // 休憩を含めて、深夜の時間帯にいた分
  for (const [from, to] of CALC_NIGHT_RANGES) {
    nightStay += Math.max(0, Math.min(endMin, to) - Math.max(startMin, from));
  }
  const normalStay = endMin - startMin - nightStay;
  const breakMin = endMin - startMin - workMinutes;
  const breakFromNormal = Math.min(breakMin, normalStay);
  return {
    normal: normalStay - breakFromNormal,
    night: nightStay - (breakMin - breakFromNormal)
  };
}

// その日が土日祝なら true。
// 土日は日付から出す。祝日は holidays.js（山形）の holidayIs(date) を使う。
// holidays.js が読み込まれていないとき（Node.js のテストなど）は、土日だけで決める。
function calcIsWeekendOrHoliday(date) {
  const { year, month, day } = calcParseDate(date);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0 が日曜、6 が土曜
  if (dayOfWeek === 0 || dayOfWeek === 6) return true;
  if (typeof holidayIs === 'function') return holidayIs(date) === true;
  calcWarnNoHoliday();
  return false;
}

// ブラウザで holidays.js がないときに、1回だけ知らせる（祝日が平日の時給になってしまうため）
let calcHolidayWarned = false;
function calcWarnNoHoliday() {
  if (calcHolidayWarned || typeof window === 'undefined') return;
  calcHolidayWarned = true;
  console.warn('holidays.js（holidayIs）が読み込まれていないので、祝日を平日として計算しています');
}

// その日の時給（円）。開始日が土日祝で、土日祝の時給（weekendMoney）が入っていればそれ。なければ平日の時給（money）。
function calcMoneyForDate(date, job) {
  if (!Number.isInteger(job.money) || job.money <= 0) {
    throw new Error(`時給は1以上の整数（円）で入れてください: ${job.money}`);
  }
  const weekendMoney = job.weekendMoney ?? null;
  if (weekendMoney === null) return job.money;
  if (!Number.isInteger(weekendMoney) || weekendMoney <= 0) {
    throw new Error(`土日祝の時給は1以上の整数（円）で入れてください（なければ null）: ${job.weekendMoney}`);
  }
  return calcIsWeekendOrHoliday(date) ? weekendMoney : job.money;
}

// 深夜手当の割合（%）。項目がない古いデータは 25。0 なら手当なし。
function calcNightRate(job) {
  const nightRate = job.nightRate ?? CALC_DEFAULT_NIGHT_RATE;
  if (!Number.isInteger(nightRate) || nightRate < 0 || nightRate > 100) {
    throw new Error(`深夜手当の割合は0〜100の整数（%）で入れてください: ${job.nightRate}`);
  }
  return nightRate;
}

// 1回のシフトの日給（円）を出す。交通費はここでは足さない。
// 日給 = （深夜でない分 × w ＋ 深夜の分 × w × (1 + r)）÷ 60（1円未満は切り捨て）
//   w … その日の時給（開始日が土日祝なら土日祝の時給）
//   r … 深夜手当の割合（nightRate ÷ 100）
// 小数のずれで1円少なくならないように、割合は % のまま整数で計算する（÷ 6000 ＝ ÷ 60 ÷ 100）。
// 例: 時給1,100円・深夜手当25%、平日 17:00〜23:00 → (300×1,100 + 60×1,100×1.25) ÷ 60 ＝ 6,875
// 例: 同じ店の 22:00〜02:00、休憩30分 → 深夜210分 → 4,812.5 を切り捨てて 4,812
function calcDayPay(shift, job) {
  const money = calcMoneyForDate(shift.date, job);
  const nightRate = calcNightRate(job);
  const { normal, night } = calcSplitMinutes(shift);
  return Math.floor((normal * money * 100 + night * money * (100 + nightRate)) / 6000);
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

// 交通費の種類。'shift'（1回ごと）・'month'（1か月ごと）・'none'（なし）。項目がない古いデータは 'shift'。
function calcTransportType(job) {
  const transportType = job.transportType ?? 'shift';
  if (!['shift', 'month', 'none'].includes(transportType)) {
    throw new Error(`交通費の種類は 'shift'・'month'・'none' のどれかで入れてください: ${job.transportType}`);
  }
  return transportType;
}

// 交通費の金額（円）。'shift' なら1回分、'month' なら1か月分。
function calcTransportAmount(job) {
  const transport = job.transport ?? 0;
  if (!Number.isInteger(transport) || transport < 0) {
    throw new Error(`交通費は0以上の整数（円）で入れてください: ${job.transport}`);
  }
  return transport;
}

// 1回のシフトで年収に数える額。
// 交通費が 'shift'（1回ごと）なら 日給 + 交通費、'month'（1か月ごと）と 'none'（なし）なら日給だけ。
// 1か月ごとの交通費は、給料日ごとに calcMonthTransport で出す。
// 社会保険の扶養の判定では通勤手当も収入に入るので、交通費も全額足す。
// 例: 時給1,100円・交通費500円（1回ごと）・5時間 → 5,500 + 500 = 6,000
// 画面で「日給5,500円＋交通費500円」と分けて出すときは、calcDayPay(shift, job) と job.transport を使う（'shift' のときだけ）。
function calcShiftIncome(shift, job) {
  const transportType = calcTransportType(job);
  const dayPay = calcDayPay(shift, job);
  if (transportType !== 'shift') return dayPay;
  return dayPay + calcTransportAmount(job);
}

// 1か月ごとの交通費の一覧を出す。
//   data: loadData() で読み込んだデータ（jobs・shifts を使う）
//   year: 対象の年（例: 2027）
//   戻り値: [{ payDate: '2027-02-25', jobId: 'C', amount: 8000 }, ...]（給料日の早い順）
// 交通費が 'month' のバイト先で、その給料日に支払われるシフトが1回でもあれば、その給料日に1か月分（job.transport）を出す。
// 同じ給料日に払われるシフトが何回あっても1回分。給料日が対象の年でないもの、交通費が0円のものは出さない。
// 注意：「今年もらった額」を入力した日より前に支給された分も入っている。見込み年収に足すときは、
// シフトと同じく「給料日が入力した日より後」の分だけにする（calcExpectedIncome はそうしている）。
function calcMonthTransport(data, year) {
  if (!Number.isInteger(year)) {
    throw new Error(`対象の年を数字で入れてください: ${year}`);
  }
  const list = new Map(); // 「バイト先|給料日」→ 1件
  for (const shift of data.shifts ?? []) {
    const job = calcFindJob(data.jobs, shift.jobId);
    if (calcTransportType(job) !== 'month') continue;
    const amount = calcTransportAmount(job);
    if (amount === 0) continue;
    const payDate = calcPayDate(shift.date, job);
    if (calcParseDate(payDate).year !== year) continue;
    const key = `${job.id}|${payDate}`;
    if (!list.has(key)) list.set(key, { payDate, jobId: job.id, amount });
  }
  return [...list.values()].sort((a, b) =>
    a.payDate.localeCompare(b.payDate) || String(a.jobId).localeCompare(String(b.jobId)));
}

// ============================================================
// 4. 見込み年収（calcExpectedIncome）
// ============================================================

// その年の見込み年収（円）を出す。
//   data: loadData() で読み込んだデータ（settings・jobs・shifts を使う）
//   year: 対象の年（例: 2027）
// 見込み年収 = 今年もらった額（settings.paidSoFar）
//            + その他の収入（settings.otherIncome）
//            + 登録済みのシフトのうち、次の2つに当てはまる分の calcShiftIncome（1回ごとの交通費なら日給＋交通費）
//              ・給料日が対象の年
//              ・給料日が「今年もらった額」を入力した日（settings.paidInputDate）より後
//            + 1か月ごとの交通費（calcMonthTransport）のうち、給料日が入力した日より後の分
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
  for (const item of calcMonthTransport(data, year)) {
    if (paidInputDate === null || item.payDate > paidInputDate) {
      total += item.amount;
    }
  }
  return total;
}

// Node.js（テスト）からも使えるようにする。ブラウザでは何もしない。
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calcToMinutes, calcWorkMinutes, calcSplitMinutes, calcIsWeekendOrHoliday, calcMoneyForDate, calcNightRate, calcDayPay,
    calcParseDate, calcFormatDate, calcDaysInMonth, calcAddMonths, calcResolveDay, calcFindJob,
    calcPayDate, calcTransportType, calcTransportAmount, calcShiftIncome, calcMonthTransport, calcExpectedIncome,
  };
}
