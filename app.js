// app.js — frontend logic for ShopSimple

const productGrid = document.getElementById("productGrid");
const productView = document.getElementById("productView");
const detailView = document.getElementById("detailView");
const productDetail = document.getElementById("productDetail");
const recGrid = document.getElementById("recGrid");
const categoriesEl = document.getElementById("categories");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

let currentCategory = "All";
let allProducts = [];

// ---------- INIT ----------
init();

async function init() {
  const res = await fetch("/api/products");
  allProducts = await res.json();
  renderCategories();
  renderProducts(allProducts);
  refreshCartCount();
}

// ---------- CATEGORIES ----------
function renderCategories() {
  const cats = ["All", ...new Set(allProducts.map((p) => p.category))];
  categoriesEl.innerHTML = cats
    .map(
      (c) =>
        `<button class="${c === currentCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
    )
    .join("");

  categoriesEl.querySelectorAll("button").forEach((btn) => {
    btn.onclick = () => {
      currentCategory = btn.dataset.cat;
      renderCategories();
      filterAndSearch();
    };
  });
}

// ---------- SEARCH ----------
searchInput.addEventListener("input", filterAndSearch);

async function filterAndSearch() {
  const params = new URLSearchParams();
  if (currentCategory !== "All") params.set("category", currentCategory);
  if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
  const res = await fetch("/api/products?" + params.toString());
  const data = await res.json();
  renderProducts(data);
}

// ---------- PRODUCT LISTING ----------
function renderProducts(list) {
  if (!list.length) {
    productGrid.innerHTML = `<p>No products found.</p>`;
    return;
  }
  productGrid.innerHTML = list.map(productCard).join("");
  productGrid.querySelectorAll(".card").forEach((card) => {
    card.querySelector("img").onclick =
    card.querySelector(".card-body").onclick = () => showDetail(card.dataset.id);
    card.querySelector(".add-btn").onclick = (e) => {
      e.stopPropagation();
      addToCart(card.dataset.id);
    };
  });
}

function productCard(p) {
  return `
    <div class="card" data-id="${p.id}">
      <img src="${p.image}" alt="${p.name}" />
      <div class="card-body">
        <div class="card-title">${p.name}</div>
        <div class="card-cat">${p.category}</div>
        <div class="card-rating">⭐ ${p.rating}</div>
        <div class="card-price">$${p.price.toFixed(2)}</div>
        <button class="add-btn">Add to Cart</button>
      </div>
    </div>`;
}

// ---------- PRODUCT DETAIL + RECOMMENDATIONS ----------
async function showDetail(id) {
  const res = await fetch(`/api/products/${id}`);
  const p = await res.json();

  productDetail.innerHTML = `
    <img src="${p.image}" alt="${p.name}" />
    <div class="detail-info">
      <h2>${p.name}</h2>
      <div class="card-cat">${p.category}</div>
      <div class="card-rating">⭐ ${p.rating}</div>
      <span class="card-price">$${p.price.toFixed(2)}</span>
      <p>${p.description}</p>
      <button class="add-btn" id="detailAddBtn">Add to Cart</button>
    </div>`;
  document.getElementById("detailAddBtn").onclick = () => addToCart(p.id);

  const recRes = await fetch(`/api/products/${id}/recommendations`);
  const recs = await recRes.json();
  recGrid.innerHTML = recs.map(productCard).join("");
  recGrid.querySelectorAll(".card").forEach((card) => {
    card.querySelector("img").onclick =
    card.querySelector(".card-body").onclick = () => showDetail(card.dataset.id);
    card.querySelector(".add-btn").onclick = (e) => {
      e.stopPropagation();
      addToCart(card.dataset.id);
    };
  });

  productView.classList.add("hidden");
  detailView.classList.remove("hidden");
  window.scrollTo(0, 0);
}

function showProducts() {
  detailView.classList.add("hidden");
  productView.classList.remove("hidden");
}

// ---------- CART ----------
async function addToCart(id) {
  await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: +id, qty: 1 }),
  });
  refreshCartCount();
  showToast("Added to cart");
}

async function refreshCartCount() {
  const res = await fetch("/api/cart");
  const data = await res.json();
  const count = data.items.reduce((sum, i) => sum + i.qty, 0);
  cartCount.textContent = count;
  return data;
}

document.getElementById("cartBtn").onclick = openCart;

async function openCart() {
  const data = await refreshCartCount();
  renderCart(data);
  cartOverlay.classList.remove("hidden");
}

function closeCart(e) {
  if (e && e.target !== cartOverlay) return;
  cartOverlay.classList.add("hidden");
}

function renderCart(data) {
  if (!data.items.length) {
    cartItems.innerHTML = `<p>Your cart is empty.</p>`;
  } else {
    cartItems.innerHTML = data.items
      .map(
        (i) => `
      <div class="cart-item" data-id="${i.id}">
        <img src="${i.image}" alt="${i.name}" />
        <div class="cart-item-info">
          <div class="name">${i.name}</div>
          <div class="card-price">$${i.price.toFixed(2)}</div>
          <div class="qty-controls">
            <button class="dec">−</button>
            <span>${i.qty}</span>
            <button class="inc">+</button>
            <button class="remove-btn">Remove</button>
          </div>
        </div>
      </div>`
      )
      .join("");

    cartItems.querySelectorAll(".cart-item").forEach((el) => {
      const id = el.dataset.id;
      el.querySelector(".inc").onclick = () => changeQty(id, 1);
      el.querySelector(".dec").onclick = () => changeQty(id, -1);
      el.querySelector(".remove-btn").onclick = () => removeItem(id);
    });
  }
  cartTotal.textContent = data.total.toFixed(2);
}

async function changeQty(id, delta) {
  const res = await fetch("/api/cart");
  const data = await res.json();
  const item = data.items.find((i) => i.id == id);
  const newQty = item.qty + delta;

  await fetch(`/api/cart/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ qty: newQty }),
  });
  const updated = await refreshCartCount();
  renderCart(updated);
}

async function removeItem(id) {
  await fetch(`/api/cart/${id}`, { method: "DELETE" });
  const updated = await refreshCartCount();
  renderCart(updated);
}

document.getElementById("checkoutBtn").onclick = async () => {
  const res = await fetch("/api/checkout", { method: "POST" });
  const data = await res.json();
  showToast(data.message);
  const updated = await refreshCartCount();
  renderCart(updated);
};

// ---------- TOAST ----------
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2000);
}
