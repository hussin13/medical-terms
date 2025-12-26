const list = document.getElementById("list");
const empty = document.getElementById("empty");
const q = document.getElementById("q");
const clearBtn = document.getElementById("clear");
const count = document.getElementById("count");

const themeToggle = document.getElementById("themeToggle");
const favToggle = document.getElementById("favToggle");

const FAV_KEY = "mb_favs_v1";
const THEME_KEY = "mb_theme_v1";

let showFavOnly = false;

function loadFavs(){
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]")); }
  catch { return new Set(); }
}
function saveFavs(set){
  localStorage.setItem(FAV_KEY, JSON.stringify([...set]));
}
let favs = loadFavs();

function applyTheme(){
  const theme = localStorage.getItem(THEME_KEY) || "light";
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀️ الوضع الفاتح" : "🌙 الوضع الليلي";
}
themeToggle.addEventListener("click", ()=>{
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "light" : "dark");
  applyTheme();
});

favToggle.addEventListener("click", ()=>{
  showFavOnly = !showFavOnly;
  favToggle.textContent = showFavOnly ? "⭐ عرض الكل" : "⭐ المفضلة";
  render(filterTerms());
});

function speakEnglish(text){
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function render(items){
  list.innerHTML = "";

  // العداد (نتائج + إجمالي + مفضلة)
  const total = terms.length;
  const favCount = favs.size;
  count.textContent = `نتائج: ${items.length} | الإجمالي: ${total} | المفضلة: ${favCount}`;

  if (!items.length){
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  items.forEach(t=>{
    const id = (t.en || "").trim(); // نستخدم en كـ ID بسيط
    const isFav = favs.has(id);

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="row">
        <div class="ar">${escapeHtml(t.ar)}</div>
        <div class="actions">
          <button class="favBtn ${isFav ? "active" : ""}" type="button" title="إضافة للمفضلة">⭐</button>
          <button class="iconBtn" type="button" title="نطق بالإنجليزي">🔊</button>
        </div>
      </div>
      <div class="en">${escapeHtml(t.en)}</div>
      <div class="pron">النطق بالعربي: ${escapeHtml(t.pron)}</div>
    `;

    card.querySelector(".iconBtn").onclick = ()=> speakEnglish(t.en);

    card.querySelector(".favBtn").onclick = ()=>{
      if (favs.has(id)) favs.delete(id);
      else favs.add(id);

      saveFavs(favs);
      render(filterTerms()); // تحديث فوري للعداد والنجوم
    };

    list.appendChild(card);
  });
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[m]));
}

function filterTerms(){
  const query = (q.value || "").trim();
  let items = terms;

  // فلتر البحث العربي
  if (query){
    items = items.filter(t => (t.ar || "").includes(query));
  }

  // فلتر المفضلة
  if (showFavOnly){
    items = items.filter(t => favs.has((t.en || "").trim()));
  }

  return items;
}

q.addEventListener("input", ()=> render(filterTerms()));
clearBtn.addEventListener("click", ()=>{
  q.value = "";
  q.focus();
  render(filterTerms());
});

// تشغيل الوضع المحفوظ
applyTheme();

// أول عرض
render(filterTerms());
