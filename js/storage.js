// 担当：PM
// データの保存と読み込み（全員が使う）

const STORAGE_KEY = 'kashiApp';   // ブラウザに保存するときの名前

// データがまだないときの空の形（会議①で決めた4種類）
function storageEmpty() {
  return {
    settings: { paidSoFar: 0, paidInputDate: null },
    jobs: [],
    shifts: [],
    blockedPeriods: []
  };
}

// バイト先に、12/26の会議で足した3つの項目がないとき（前に保存したデータ）の初めの値
//   weekendMoney  … 土日祝の時給。null なら平日と同じ
//   nightRate     … 深夜手当の割合（%）。初めは 25
//   transportType … 交通費の種類。前のデータは「1回ごと」なので 'shift'
const STORAGE_JOB_DEFAULTS = { weekendMoney: null, nightRate: 25, transportType: 'shift' };

// バイト先1つに、ない項目だけ初めの値を入れる（入っている項目はそのまま）
function storageFillJob(job) {
  return { ...STORAGE_JOB_DEFAULTS, ...job };
}

// 保存したデータを読み込む
function loadData() {
  const text = localStorage.getItem(STORAGE_KEY);
  if (!text) return storageEmpty();          // 初めて開いたときは空の形を返す
  try {
    const data = { ...storageEmpty(), ...JSON.parse(text) };   // 文字 → データに戻し、足りない部分は空の形で補う
    data.jobs = Array.isArray(data.jobs) ? data.jobs.map(storageFillJob) : [];   // 前のバイト先に新しい項目を入れる
    return data;
  } catch (e) {
    console.warn('保存データが壊れていたので、空のデータから始めます', e);
    return storageEmpty();
  }
}

// データを保存する
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));   // データ → 文字にして保存
  if (typeof appRefresh === 'function') appRefresh();          // 保存したらホームを計算し直す（app.js）
}
// ---- 開発用：仮のデータ（会議①のJSONの例をもとにしたもの） ----
// カフェと塾は、前の形のまま（新しい3つの項目がない）。loadData で初めの値が入るかを確かめるため。
// 居酒屋は、12/26に足した項目の例（土日祝の時給・深夜手当・1か月ごとの交通費）。
const SAMPLE_DATA = {
  settings: { paidSoFar: 360000, paidInputDate: '2026-12-01' },
  jobs: [
    { id: 'A', name: 'カフェ', money: 1100, closing: 'end', payMonth: 1, payDay: 25, transport: 500 },
    { id: 'B', name: '塾',     money: 1300, closing: 15,    payMonth: 0, payDay: 25, transport: 300 },
    { id: 'C', name: '居酒屋', money: 1150, weekendMoney: 1250, nightRate: 25,
      closing: 'end', payMonth: 1, payDay: 25, transportType: 'month', transport: 8000 }
  ],
  shifts: [
    { date: '2026-12-14', start: '17:00', end: '22:00', breakMin: 0,  jobId: 'A' },
    { date: '2026-12-16', start: '18:00', end: '21:00', breakMin: 0,  jobId: 'B' },
    { date: '2026-12-19', start: '10:00', end: '16:00', breakMin: 60, jobId: 'A' },
    { date: '2026-12-22', start: '22:00', end: '02:00', breakMin: 30, jobId: 'A' },
    { date: '2027-01-08', start: '17:00', end: '22:00', breakMin: 0,  jobId: 'A' },
    { date: '2026-12-27', start: '17:00', end: '21:00', breakMin: 0,  jobId: 'C' },   // 日曜（土日祝の時給）
    { date: '2027-01-09', start: '17:00', end: '23:00', breakMin: 0,  jobId: 'C' },   // 土曜・22時から深夜
    { date: '2027-01-11', start: '18:00', end: '22:00', breakMin: 0,  jobId: 'C' },   // 成人の日（祝日）
    { date: '2027-01-13', start: '20:15', end: '01:00', breakMin: 30, jobId: 'C' }    // 平日・日をまたぐ深夜・1分刻み
  ],
  blockedPeriods: [
    { start: '2027-01-20', end: '2027-02-05' }
  ]
};

// ---- 開発用：仮データのボタン（自分のPCで開いたときだけ表示） ----
function storageDevTools() {
  const isLocal = location.protocol === 'file:' || location.search.includes('dev');
  if (!isLocal) return;   // 公開ページでは何もしない

  const box = document.createElement('div');
  box.id = 'devTools';
  box.innerHTML = `
    <span>開発用：</span>
    <button id="devLoadSample">仮データを入れる</button>
    <button id="devClear">データを消す</button>
  `;
  document.body.prepend(box);   // 画面の一番上に置く

  document.getElementById('devLoadSample').onclick = () => {
    saveData(SAMPLE_DATA);
    location.reload();          // 読み込み直して、各画面に反映する
  };

  document.getElementById('devClear').onclick = () => {
    if (confirm('保存したデータを全部消しますか？')) {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    }
  };
}

storageDevTools();