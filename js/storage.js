// 担当：山形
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

// 保存したデータを読み込む
function loadData() {
  const text = localStorage.getItem(STORAGE_KEY);
  if (!text) return storageEmpty();          // 初めて開いたときは空の形を返す
  try {
    const data = JSON.parse(text);           // 文字 → データに戻す
    return { ...storageEmpty(), ...data };   // 足りない部分は空の形で補う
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
// ---- 開発用：仮のデータ（会議①のJSONの例をもとに、バイト先を2つにしたもの） ----
const SAMPLE_DATA = {
  settings: { paidSoFar: 360000, paidInputDate: '2026-12-01' },
  jobs: [
    { id: 'A', name: 'カフェ', money: 1100, closing: 'end', payMonth: 1, payDay: 25, transport: 500 },
    { id: 'B', name: '塾',     money: 1300, closing: 15,    payMonth: 0, payDay: 25, transport: 300 }
  ],
  shifts: [
    { date: '2026-12-14', start: '17:00', end: '22:00', breakMin: 0,  jobId: 'A' },
    { date: '2026-12-16', start: '18:00', end: '21:00', breakMin: 0,  jobId: 'B' },
    { date: '2026-12-19', start: '10:00', end: '16:00', breakMin: 60, jobId: 'A' },
    { date: '2026-12-22', start: '22:00', end: '02:00', breakMin: 30, jobId: 'A' },
    { date: '2027-01-08', start: '17:00', end: '22:00', breakMin: 0,  jobId: 'A' }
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