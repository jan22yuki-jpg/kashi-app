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
}