// 予定を保存しておく配列（ブラウザ起動時にlocalStorageから読み込む）
let events = [];

// DOMの取得
const form = document.getElementById("event-form");
const eventList = document.getElementById("event-list");

// ▼ 追加：フィルター用のDOM
const filterCategory = document.getElementById("filter-category");
const filterMonth = document.getElementById("filter-month");
const filterResetBtn = document.getElementById("filter-reset");

// 現在のフィルター状態
let currentCategory = "";
let currentMonth = "";

// ページ読み込み時
window.addEventListener("DOMContentLoaded", () => {
  // localStorage からデータを読み込む
  const saved = localStorage.getItem("pta-events");
  if (saved) {
    events = JSON.parse(saved);
  }
  renderEvents();
});

// フォーム送信時の処理
form.addEventListener("submit", (e) => {
  e.preventDefault(); // ページリロードを防ぐ

  // フォームの値を取得
  const date = document.getElementById("date").value;
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;
  const title = document.getElementById("title").value;
  const category = document.getElementById("category").value;
  const target = document.getElementById("target").value;
  const place = document.getElementById("place").value;
  const items = document.getElementById("items").value;
  const memo = document.getElementById("memo").value;

  // 簡単なバリデーション（タイトルと日付は必須）
  if (!date || !title) {
    alert("日付とタイトルは必須です");
    return;
  }

  // カテゴリ変更時
filterCategory.addEventListener("change", () => {
  currentCategory = filterCategory.value; // "" なら全て
  renderEvents();
});

// 月変更時
filterMonth.addEventListener("change", () => {
  currentMonth = filterMonth.value; // "2025-01" のような形式
  renderEvents();
});

// リセットボタン
filterResetBtn.addEventListener("click", () => {
  currentCategory = "";
  currentMonth = "";
  filterCategory.value = "";
  filterMonth.value = "";
  renderEvents();
});


  // 新しい予定オブジェクトを作成
  const newEvent = {
    id: Date.now(), // 一意なID
    date,
    startTime,
    endTime,
    title,
    category,
    target,
    place,
    items,
    memo,
  };

  // 配列に追加
  events.push(newEvent);

  // 保存
  saveEvents();

  // 画面に再描画
  renderEvents();

  // フォームをリセット
  form.reset();
});

// localStorageに保存する関数
function saveEvents() {
  localStorage.setItem("pta-events", JSON.stringify(events));
}

function renderEvents() {
  // 一旦中身を空にする
  eventList.innerHTML = "";

  // まず日付順に並び替え
  let list = [...events].sort((a, b) => (a.date > b.date ? 1 : -1));

  // ▼ カテゴリで絞り込み
  if (currentCategory) {
    list = list.filter((ev) => ev.category === currentCategory);
  }

  // ▼ 月で絞り込み（currentMonth は "YYYY-MM"、ev.date は "YYYY-MM-DD"）
  if (currentMonth) {
    list = list.filter((ev) => ev.date.startsWith(currentMonth));
  }

  // 1件もなければメッセージ表示
  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "該当する予定はありません。";
    empty.className = "event-meta";
    eventList.appendChild(empty);
    return;
  }

  // 1件ずつカードを作る
  list.forEach((ev) => {
    const card = document.createElement("div");
    card.className = "event-card";

    const header = document.createElement("div");
    header.className = "event-header";

    const titleEl = document.createElement("div");
    titleEl.className = "event-title";
    titleEl.textContent = ev.title;

    const dateEl = document.createElement("div");
    dateEl.className = "event-meta";
    const timeText =
      ev.startTime || ev.endTime
        ? `（${ev.startTime || ""} ～ ${ev.endTime || ""}）`
        : "";
    dateEl.textContent = `${ev.date}${timeText}`;

    header.appendChild(titleEl);

    // カテゴリバッジ
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = ev.category;
    header.appendChild(badge);

    card.appendChild(header);
    card.appendChild(dateEl);

    if (ev.target || ev.place || ev.items) {
      const meta2 = document.createElement("div");
      meta2.className = "event-meta";

      if (ev.target) meta2.textContent += `対象：${ev.target}  `;
      if (ev.place) meta2.textContent += `場所：${ev.place}  `;
      if (ev.items) meta2.textContent += `持ち物：${ev.items}`;

      card.appendChild(meta2);
    }

    if (ev.memo) {
      const memoEl = document.createElement("div");
      memoEl.className = "event-memo";
      memoEl.textContent = ev.memo;
      card.appendChild(memoEl);
    }

    const actions = document.createElement("div");
    actions.className = "event-actions";
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "削除";
    deleteBtn.addEventListener("click", () => {
      events = events.filter((e) => e.id !== ev.id);
      saveEvents();
      renderEvents();
    });
    actions.appendChild(deleteBtn);
    card.appendChild(actions);

    eventList.appendChild(card);
  });
}
