/* بن المهندس — store demo */
const WA_NUMBER = "201032103341";
const OWNER_WA = "201147729020";

const PRODUCTS = [
  {
    id: "turki-250",
    name: "قهوة تركي ٢٥٠ جم",
    cat: "تركي",
    desc: "طحن ناعم للكنكة، تعبئة المحل.",
    weight: "٢٥٠ جم",
    price: 185,
    img: "beans-turki.webp?v=3",
    badge: "الأكثر مبيعًا"
  },
  {
    id: "mohwag-100",
    name: "قهوة تركي محوج ١٠٠ جم",
    cat: "محوج",
    desc: "محوّج بالهيل والمستكة على الطريقة المصرية.",
    weight: "١٠٠ جم",
    price: 95,
    img: "beans-mohwag.webp?v=3"
  },
  {
    id: "turki-1kg",
    name: "قهوة تركي ١ كجم",
    cat: "تركي",
    desc: "٤ أكياس × ٢٥٠ جم — أوفر للبيت.",
    weight: "١ كجم",
    price: 690,
    img: "beans-sada.webp?v=3"
  },
  {
    id: "bundle-brass",
    name: "باقة القهوة + البراد",
    cat: "باقات",
    desc: "كيس ٢٥٠ جم + براد نحاس.",
    weight: "باقة",
    price: 450,
    img: "beans-espresso.webp?v=3",
    badge: "جديد",
    badgeStyle: "green"
  }
];

const OFFERS = [
  {
    id: "offer-week",
    name: "عرض الأسبوع",
    desc: "٢ × ٢٥٠ جم تركي + ١ محوج ١٠٠ جم — توفير ٨٠ ج.",
    price: 420,
    was: 465,
    save: "توفير ٤٥ ج",
    img: "beans-turki.webp?v=3"
  },
  {
    id: "offer-host",
    name: "باقة الضيافة",
    desc: "٤ أكياس ٢٥٠ جم + براد نحاس — للضيوف والمناسبات.",
    price: 890,
    was: 990,
    save: "توفير ١٠٠ ج",
    img: "beans-sada.webp?v=3"
  },
  {
    id: "offer-gift",
    name: "باقة الهدية",
    desc: "كيس بن المهندس الورقي + براد + عبوتين ٢٥٠ جم.",
    price: 690,
    was: 760,
    save: "توفير ٧٠ ج",
    img: "beans-habashy.webp?v=3"
  }
];

const ALL_ITEMS = [...PRODUCTS, ...OFFERS.map(o => ({ ...o, cat: "عروض", weight: "باقة", badge: null }))];

/* ---------- state ---------- */
const KEY = "mohandes-cart";
let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }

const money = n => n.toLocaleString("en-US") + " ج.م";
const byId = id => ALL_ITEMS.find(i => i.id === id);

/* ---------- products ---------- */
const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const cats = ["الكل", ...new Set(PRODUCTS.map(p => p.cat))];
let activeCat = "الكل";

filters.innerHTML = cats
  .map(c => `<button class="chip${c === "الكل" ? " active" : ""}" data-cat="${c}">${c}</button>`)
  .join("");

filters.addEventListener("click", e => {
  const b = e.target.closest(".chip");
  if (!b) return;
  activeCat = b.dataset.cat;
  [...filters.children].forEach(c => c.classList.toggle("active", c === b));
  renderProducts();
});

function renderProducts() {
  const list = activeCat === "الكل" ? PRODUCTS : PRODUCTS.filter(p => p.cat === activeCat);
  grid.innerHTML = list.map(p => `
    <article class="card">
      <div class="card-media">
        ${p.badge ? `<span class="badge${p.badgeStyle ? " " + p.badgeStyle : ""}">${p.badge}</span>` : ""}
        <img src="${p.img}" alt="${p.name}" loading="lazy" width="640" height="480">
      </div>
      <div class="card-body">
        <span class="card-cat">${p.cat}</span>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.desc}</p>
        <div class="card-foot">
          <div class="price">
            <b>${money(p.price)}</b>
            <span>${p.weight}</span>
          </div>
          <button class="add" data-add="${p.id}" aria-label="أضف ${p.name} للسلة">+</button>
        </div>
      </div>
    </article>`).join("");
}

/* ---------- offers ---------- */
document.getElementById("offerGrid").innerHTML = OFFERS.map(o => `
  <article class="offer">
    <span class="save">${o.save}</span>
    <h3>${o.name}</h3>
    <p>${o.desc}</p>
    <div class="price-row"><b>${money(o.price)}</b><s>${money(o.was)}</s></div>
    <button class="btn primary" data-add="${o.id}">اطلب العرض</button>
  </article>`).join("");

/* ---------- cart ---------- */
const panel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const cartBody = document.getElementById("cartBody");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function openCart() {
  panel.classList.add("open");
  overlay.classList.add("show");
  panel.setAttribute("aria-hidden", "false");
}
function closeCart() {
  panel.classList.remove("open");
  overlay.classList.remove("show");
  panel.setAttribute("aria-hidden", "true");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

function addToCart(id) {
  const line = cart.find(l => l.id === id);
  if (line) line.qty += 1;
  else cart.push({ id, qty: 1 });
  save();
  toast("اتضاف للسلة ✓");
}
function changeQty(id, delta) {
  const line = cart.find(l => l.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter(l => l.id !== id);
  save();
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const total = cart.reduce((s, l) => s + (byId(l.id)?.price || 0) * l.qty, 0);
  cartCount.textContent = count;
  cartTotal.textContent = money(total);

  if (!cart.length) {
    cartBody.innerHTML = `<p class="cart-empty">السلة فاضية — اختار من المنتجات أو العروض وابدأ طلبك.</p>`;
    return;
  }
  cartBody.innerHTML = cart.map(l => {
    const p = byId(l.id);
    if (!p) return "";
    return `<div class="ci">
      <img src="${p.img}" alt="${p.name}" width="56" height="56">
      <div class="ci-info">
        <b>${p.name}</b>
        <span>${money(p.price)} · ${p.weight}</span>
      </div>
      <div class="qty">
        <button data-qty="${l.id}" data-delta="1" aria-label="زيادة">+</button>
        <span>${l.qty}</span>
        <button data-qty="${l.id}" data-delta="-1" aria-label="تقليل">−</button>
      </div>
    </div>`;
  }).join("");
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { addToCart(add.dataset.add); return; }
  const q = e.target.closest("[data-qty]");
  if (q) { changeQty(q.dataset.qty, Number(q.dataset.delta)); }
});

/* ---------- whatsapp ---------- */
function orderText() {
  const lines = cart.map(l => {
    const p = byId(l.id);
    return `• ${p.name} (${p.weight}) × ${l.qty} = ${money(p.price * l.qty)}`;
  });
  const total = cart.reduce((s, l) => s + (byId(l.id)?.price || 0) * l.qty, 0);
  return `مرحبًا، عايز أطلب من بن المهندس:\n${lines.join("\n")}\n\nالإجمالي: ${money(total)}`;
}
function waLink(text) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

document.getElementById("checkout").addEventListener("click", () => {
  if (!cart.length) { toast("السلة فاضية"); return; }
  window.open(waLink(orderText()), "_blank");
});

const direct = waLink("مرحبًا، عايز أستفسر عن بن المهندس.");
document.getElementById("waDirect").href = direct;
document.getElementById("fab").href = direct;
document.getElementById("credit").href = `https://wa.me/${OWNER_WA}`;

/* ---------- toast ---------- */
let toastTimer;
const toastEl = document.getElementById("toast");
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

/* ---------- init ---------- */
renderProducts();
renderCart();
