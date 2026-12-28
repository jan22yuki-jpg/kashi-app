// 担当：PM

// 押されたタブの画面だけを表示する
function showTab(name) {
  document.querySelectorAll('main > section').forEach(sec => {
    sec.hidden = (sec.id !== name);
  });
  document.querySelectorAll('.tabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === name);
  });
  // カレンダーを開くたびに、最新のデータで描き直す（calendar.js の calRender）
  // 設定でバイト先を消したり名前を変えたりしたあとも、前の表示が残らないようにする
  if (name === 'calendar' && typeof calRender === 'function') calRender();
}

// タブが押されたら showTab を呼ぶ
document.querySelectorAll('.tabs button').forEach(btn => {
  btn.addEventListener('click', () => showTab(btn.dataset.tab));
});
// 保存したデータで、ホームを計算し直す（storage.js の saveData が保存のたびに呼ぶ）
function appRefresh() {
  if (typeof homeRender === 'function') homeRender(homeDummy);
}

// ページを開いたときに、ホームを表示する
appRefresh();