const PRODUCTS_URL = "https://api.npoint.io/30af99e4704adbc3915b";
const CART_KEY = "cart_v1"; //Para guardar en el localStorage los productos
const USER_KEY = "user_v1"; //Para guardar en el localStorage los datos del usuario

let products = [];
let cart = loadCart();

const $ = (id) => document.getElementById(id);

function priceText(n) {
  return "$" + Number(n || 0);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  $("cartBadge").textContent = String(cart.reduce((a, i) => a + i.qty, 0));
}

function loadUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

function findProduct(id) {
  return products.find((p) => p.id === id) || null;
}

async function loadProducts() {
  try {
    const res = await fetch(PRODUCTS_URL);
    if (!res.ok) throw new Error("No se pudo cargar products.json");
    products = await res.json();
    renderProducts();
    renderCart();
  } catch {
    await Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar los productos. Hablar con soporte.",
    });
  }
}

function renderProducts() {
  const wrap = $("products");
  wrap.innerHTML = "";

  products.forEach((p) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <h4>${p.title}</h4>
      <div class="muted">${p.author}</div>
      <div class="row">
        ${priceText(p.price)}
        <button data-add="${p.id}" type="button">Agregar</button>
      </div>
    `;
    wrap.appendChild(div);
  });
}

function getTotals() {
  const subtotal = cart.reduce((acc, item) => {
    const p = findProduct(item.id);
    return p ? acc + (p.price * item.qty) : acc;
  }, 0);

  return { subtotal, total: subtotal };
}

function renderCart() {
  const box = $("cart");
  box.innerHTML = "";

  if (!cart.length) {
    box.innerHTML = `<div class="muted">Carrito vacío.</div>`;
    $("subtotal").textContent = priceText(0);
    $("total").textContent = priceText(0);
    return;
  }

  cart.forEach((item) => {
    const p = findProduct(item.id);
    if (!p) return;

    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `
      <div>
        <div>${p.title}</div>
        <div class="muted">${priceText(p.price)} c/u</div>
      </div>

      <div class="qty">
        <button data-dec="${p.id}" type="button">-</button>
        <span>${item.qty}</span>
        <button data-inc="${p.id}" type="button">+</button>
        <button class="danger" data-del="${p.id}" type="button">x</button>
      </div>
    `;
    box.appendChild(row);
  });

  const { subtotal, total } = getTotals();
  $("subtotal").textContent = priceText(subtotal);
  $("total").textContent = priceText(total);
}

async function addToCart(id) {
  const p = findProduct(id);
  if (!p) return;

  const item = cart.find((i) => i.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });

  saveCart();
  renderCart();

  await Swal.fire({
    icon: "success",
    title: "Agregado",
    text: p.title,
    timer: 800,
    showConfirmButton: false,
  });
}

function incQty(id) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += 1;
  saveCart();
  renderCart();
}

function decQty(id) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function delItem(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

async function clearCart() {
  if (!cart.length) return;

  const r = await Swal.fire({
    icon: "question",
    title: "Vaciar carrito",
    showCancelButton: true,
    confirmButtonText: "Sí",
    cancelButtonText: "No",
  });

  if (!r.isConfirmed) return;

  cart = [];
  saveCart();
  renderCart();
}

async function onCheckout(e) {
  e.preventDefault();

  if (!cart.length) {
    await Swal.fire({ icon: "warning", title: "Carrito vacío" });
    return;
  }

  const buyer = {
    name: $("name").value.trim(),
    email: $("email").value.trim(),
  };

  if (!buyer.name || !buyer.email) {
  await Swal.fire({
    icon: "error",
    title: "Datos incompletos",
    text: "Completá nombre y email.",
  });
  return;
}

if (!isValidEmail(buyer.email)) {
  await Swal.fire({
    icon: "error",
    title: "Email inválido",
    text: "El formato debe ser ejemplo@ejemplo.com",
  });
  return;
}


  const { total } = getTotals();

  const r = await Swal.fire({
    icon: "question",
    title: "Confirmar compra",
    html: `Total: ${priceText(total)}`,
    showCancelButton: true,
    confirmButtonText: "Comprar",
    cancelButtonText: "Cancelar",
  });

  if (!r.isConfirmed) return;

  saveUser(buyer);

  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

  cart = [];
  saveCart();
  renderCart();

  await Swal.fire({
    icon: "success",
    title: "Compra realizada",
    html: `Orden: ${orderId}<br/>Total: ${priceText(total)}`,
  });
}

function preloadForm() {
  const u = loadUser() || { name: "", email: "" };
  $("name").value = u.name || "";
  $("email").value = u.email || "";
}

function bindEvents() {
  $("products").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-add]");
    if (!btn) return;
    addToCart(btn.dataset.add);
  });

  $("cart").addEventListener("click", (e) => {
    const inc = e.target.closest("button[data-inc]");
    const dec = e.target.closest("button[data-dec]");
    const del = e.target.closest("button[data-del]");

    if (inc) incQty(inc.dataset.inc);
    if (dec) decQty(dec.dataset.dec);
    if (del) delItem(del.dataset.del);
  });

  $("btnClear").addEventListener("click", clearCart);
  $("checkoutForm").addEventListener("submit", onCheckout);
}

function init() {
  bindEvents();
  preloadForm();
  saveCart(); // actualiza badge
  loadProducts();
}
init();
