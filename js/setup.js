// 担当：PM
// 初回設定：バイト先が1つも登録されていないときだけ表示する3ステップ

let setupStep = 1;     // 今のステップ（1〜3）
let setupPaid = 0;     // ステップ2で入力した「今年もらった給料」
let setupJobs = [];    // ステップ3で追加したバイト先

// 今日の日付を 'YYYY-MM-DD' の形で返す
function setupToday() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// from〜to の日付を選択肢にする
function setupOptions(from, to) {
  let html = '';
  for (let i = from; i <= to; i++) html += `<option value="${i}">${i}日</option>`;
  return html;
}

// 初回設定を出すかどうかを決める
function setupStart() {
  if (loadData().jobs.length > 0) return;   // バイト先が登録済みなら出さない
  document.querySelector('main').hidden = true;
  document.querySelector('.tabs').hidden = true;
  document.getElementById('setup').hidden = false;
  setupRender();
}

// ステップ3の入力欄から、バイト先のデータを作る（間違いがあればエラーの文を返す）
function setupReadJob() {
  const name = document.getElementById('sjName').value.trim();
  const money = Number(document.getElementById('sjMoney').value);
  const weekendText = document.getElementById('sjWeekendMoney').value.trim();
  const weekendMoney = weekendText === '' ? null : Number(weekendText);   // 空なら平日と同じ（null）
  const nightRate = Number(document.getElementById('sjNightRate').value);
  const transportType = document.getElementById('sjTransportType').value;   // 'shift'・'month'・'none'
  const transport = transportType === 'none' ? 0 : Number(document.getElementById('sjTransport').value);
  if (!name) return '名前を入れてください';
  if (!Number.isInteger(money) || money <= 0) return '時給を1円以上の整数で入れてください';
  if (weekendMoney !== null && (!Number.isInteger(weekendMoney) || weekendMoney <= 0)) {
    return '土日祝の時給は1円以上の整数で入れてください（平日と同じなら空のまま）';
  }
  if (!Number.isInteger(nightRate) || nightRate < 0 || nightRate > 100) {
    return '深夜手当の割合は0〜100の整数で入れてください（手当がなければ 0）';
  }
  if (!Number.isInteger(transport) || transport < 0) return '交通費を0円以上の整数で入れてください';

  const closing = document.getElementById('sjClosing').value;
  const payDay = document.getElementById('sjPayDay').value;
  return {
    id: String.fromCharCode(65 + setupJobs.length),   // 1つ目は A、2つ目は B …
    name,
    money,
    weekendMoney,
    nightRate,
    closing: closing === 'end' ? 'end' : Number(closing),
    payMonth: Number(document.getElementById('sjPayMonth').value),
    payDay: payDay === 'end' ? 'end' : Number(payDay),
    transportType,
    transport
  };
}

// 追加したバイト先の一覧に出す文（入れた値を確かめられるように）
function setupJobText(j) {
  const parts = [`時給 ${j.money.toLocaleString()}円`];
  if (j.weekendMoney !== null) parts.push(`土日祝 ${j.weekendMoney.toLocaleString()}円`);
  parts.push(`深夜 ${j.nightRate}%`);
  if (j.transportType === 'shift') parts.push(`交通費 1回 ${j.transport.toLocaleString()}円`);
  if (j.transportType === 'month') parts.push(`交通費 1か月 ${j.transport.toLocaleString()}円`);
  if (j.transportType === 'none') parts.push('交通費なし');
  return parts.join('・');
}

// 交通費の種類に合わせて、金額の欄の名前を変える（「なし」なら金額は入れない）
function setupTransportLabel() {
  const type = document.getElementById('sjTransportType').value;
  const input = document.getElementById('sjTransport');
  document.getElementById('sjTransportUnit').textContent =
    type === 'month' ? '交通費（1か月の金額）' : '交通費（1回の出勤）';
  input.disabled = type === 'none';
  if (type === 'none') input.value = 0;
}
// 名前を画面に出すときに、< や > などをそのまま文字として出す
function setupEscape(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// 今のステップの画面を作る
function setupRender() {
  const box = document.getElementById('setup');

  if (setupStep === 1) {
    box.innerHTML = `
      <p class="setup-step">ステップ 1 / 3</p>
      <h2>上限の確認</h2>
      <p>このアプリは、1年間の収入が <strong>150万円未満</strong>（親の扶養に入れる上限）に収まるように、シフトの目安を出します。</p>
      <button id="setupNext">次へ</button>
    `;
    document.getElementById('setupNext').onclick = () => { setupStep = 2; setupRender(); };

  } else if (setupStep === 2) {
    box.innerHTML = `
      <p class="setup-step">ステップ 2 / 3</p>
      <h2>今年もらった給料</h2>
      <p>今年すでにもらった給料の合計を入れてください。交通費も含めた総支給額です。まだなければ 0 のままで大丈夫です。</p>
      <label><input id="setupPaidInput" type="number" min="0" value="${setupPaid}"> 円</label>
      <p id="setupError" class="setup-error"></p>
      <button id="setupBack">戻る</button>
      <button id="setupNext">次へ</button>
    `;
    document.getElementById('setupBack').onclick = () => { setupStep = 1; setupRender(); };
    document.getElementById('setupNext').onclick = () => {
      const value = Number(document.getElementById('setupPaidInput').value);
      if (!Number.isInteger(value) || value < 0) {
        document.getElementById('setupError').textContent = '0以上の整数で入れてください';
        return;
      }
      setupPaid = value;
      setupStep = 3;
      setupRender();
    };

  } else {
    const listHtml = setupJobs
      .map(j => `<li>${setupEscape(j.name)}（${setupJobText(j)}）</li>`)
      .join('');
    box.innerHTML = `
      <p class="setup-step">ステップ 3 / 3</p>
      <h2>バイト先の登録</h2>
      <p>掛け持ちしている場合は、1つずつ追加してください。</p>
      ${setupJobs.length ? `<p>追加したバイト先</p><ul>${listHtml}</ul>` : ''}
      <label>名前 <input id="sjName" type="text" placeholder="例：カフェ"></label>
      <label>時給 <input id="sjMoney" type="number" min="1"> 円</label>
      <label>土日祝の時給 <input id="sjWeekendMoney" type="number" min="1" placeholder="平日と同じなら空"> 円</label>
      <label>深夜手当（22時〜翌5時）の割合 <input id="sjNightRate" type="number" min="0" max="100" value="25"> %（手当がなければ 0）</label>
      <label>締め日
        <select id="sjClosing"><option value="end">月末</option>${setupOptions(1, 28)}</select>
      </label>
      <label>支払い
        <select id="sjPayMonth"><option value="1">翌月払い</option><option value="0">当月払い</option></select>
      </label>
      <label>給料日 <select id="sjPayDay"><option value="end">月末</option>${setupOptions(1, 31)}</select></label>
      <label>交通費の種類
        <select id="sjTransportType">
          <option value="shift">1回ごと</option>
          <option value="month">1か月ごと</option>
          <option value="none">なし</option>
        </select>
      </label>
      <label><span id="sjTransportUnit">交通費（1回の出勤）</span> <input id="sjTransport" type="number" min="0" value="0"> 円</label>
      <p id="setupError" class="setup-error"></p>
      <button id="setupAdd">このバイト先を追加</button>
      <div>
        <button id="setupBack">戻る</button>
        <button id="setupFinish">完了</button>
      </div>
    `;

    document.getElementById('sjTransportType').onchange = setupTransportLabel;

    document.getElementById('setupAdd').onclick = () => {
      const job = setupReadJob();
      if (typeof job === 'string') {
        document.getElementById('setupError').textContent = job;
        return;
      }
      setupJobs.push(job);
      setupRender();
    };

    document.getElementById('setupBack').onclick = () => { setupStep = 2; setupRender(); };

    document.getElementById('setupFinish').onclick = () => {
      // 入力欄に名前が入っていれば、それも追加してから終わる
      if (document.getElementById('sjName').value.trim()) {
        const job = setupReadJob();
        if (typeof job === 'string') {
          document.getElementById('setupError').textContent = job;
          return;
        }
        setupJobs.push(job);
      }
      if (setupJobs.length === 0) {
        document.getElementById('setupError').textContent = 'バイト先を1つ以上追加してください';
        return;
      }

      const data = loadData();
      data.settings.paidSoFar = setupPaid;
      data.settings.paidInputDate = setupToday();
      data.jobs = setupJobs;
      saveData(data);
      location.reload();   // 読み込み直して、ホームを表示する
    };
  }
}

setupStart();