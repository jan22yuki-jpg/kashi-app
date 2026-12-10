// 担当：山形

// 押されたタブの画面だけを表示する
function showTab(name) {
  document.querySelectorAll('main > section').forEach(sec => {
    sec.hidden = (sec.id !== name);
  });
  document.querySelectorAll('.tabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === name);
  });
}

// タブが押されたら showTab を呼ぶ
document.querySelectorAll('.tabs button').forEach(btn => {
  btn.addEventListener('click', () => showTab(btn.dataset.tab));
});

