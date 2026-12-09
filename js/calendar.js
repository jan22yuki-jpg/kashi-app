// 担当：かし
 
// 今表示している年と月（最初は今月）
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth() + 1;   // 1〜12
 
// 表示している月のカレンダーを作る
function calRender() {
  const firstDay = new Date(calYear, calMonth - 1, 1);
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();  // その月の日数
  const startWeekday = firstDay.getDay();                         // 1日の曜日（0＝日曜）
 
  let cells = '';
  for (let i = 0; i < startWeekday; i++) cells += '<td></td>';    // 1日より前の空白
  for (let d = 1; d <= daysInMonth; d++) {
    cells += `<td>${d}</td>`;
    if ((startWeekday + d) % 7 === 0) cells += '</tr><tr>';       // 土曜日で改行
  }
 
  document.getElementById('calendar').innerHTML = `
<div>
<button id="calPrev">＜</button>
<span>${calYear}年${calMonth}月</span>
<button id="calNext">＞</button>
</div>
<table>
<tr><th>日</th><th>月</th><th>火</th><th>水</th><th>木</th><th>金</th><th>土</th></tr>
<tr>${cells}</tr>
</table>
  `;
 
  // 前の月へ
  document.getElementById('calPrev').onclick = () => {
    calMonth--;
    if (calMonth === 0) { calMonth = 12; calYear--; }
    calRender();
  };
 
  // 次の月へ
  document.getElementById('calNext').onclick = () => {
    calMonth++;
    if (calMonth === 13) { calMonth = 1; calYear++; }
    calRender();
  };
}
 
calRender();

