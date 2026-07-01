// server.js — simple E-Commerce backend (Node.js + Express)
// In-memory data (no database needed) — great for demos / learning.

const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Simple session (cookie-based) so each visitor gets their own cart
app.use(
  session({
    secret: "shop-secret-key",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
  })
);

// ---------- PRODUCT DATA ----------
const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 59.99, rating: 4.5, image: "https://picsum.photos/seed/headphones/400/300", description: "Over-ear wireless headphones with noise cancellation." },
  { id: 2, name: "Bluetooth Speaker", category: "Electronics", price: 34.99, rating: 4.2, image: "https://picsum.photos/seed/speaker/400/300", description: "Portable speaker with 12-hour battery life." },
  { id: 3, name: "Smart Watch", category: "Electronics", price: 89.99, rating: 4.6, image: "https://picsum.photos/seed/smartwatch/400/300", description: "Fitness tracking smartwatch with heart-rate monitor." },
  { id: 4, name: "Running Shoes", category: "Footwear", price: 49.99, rating: 4.3, image: "https://picsum.photos/seed/shoes/400/300", description: "Lightweight breathable running shoes." },
  { id: 5, name: "Leather Sneakers", category: "Footwear", price: 64.99, rating: 4.1, image: "https://picsum.photos/seed/sneakers/400/300", description: "Casual leather sneakers for everyday wear." },
  { id: 6, name: "Hiking Boots", category: "Footwear", price: 79.99, rating: 4.7, image: "https://picsum.photos/seed/boots/400/300", description: "Durable waterproof boots for the outdoors." },
  { id: 7, name: "Cotton T-Shirt", category: "Clothing", price: 14.99, rating: 4.0, image: "https://picsum.photos/seed/tshirt/400/300", description: "100% cotton crew-neck t-shirt." },
  { id: 8, name: "Denim Jacket", category: "Clothing", price: 45.99, rating: 4.4, image: "https://picsum.photos/seed/jacket/400/300", description: "Classic denim jacket, unisex fit." },
  { id: 9, name: "Hooded Sweatshirt", category: "Clothing", price: 29.99, rating: 4.3, image: "https://picsum.photos/seed/hoodie/400/300", description: "Warm fleece-lined hoodie." },
  { id: 10, name: "Coffee Maker", category: "Home", price: 39.99, rating: 4.5, image: "https://picsum.photos/seed/coffee/400/300", description: "Programmable 12-cup drip coffee maker." },
  { id: 11, name: "Non-stick Pan Set", category: "Home", price: 54.99, rating: 4.2, image: "https://picsum.photos/seed/panset/400/300", description: "3-piece non-stick cookware set." },
  { id: 12, name: "Desk Lamp", category: "Home", price: 19.99, rating: 4.1, image: "https://picsum.photos/seed/lamp/400/300", description: "Adjustable LED desk lamp with 3 brightness modes." },
];

// ---------- HELPERS ----------
function getCart(req) {
  if (!req.session.cart) req.session.cart = []; // [{id, qty}]
  return req.session.cart;
}

function cartWithDetails(cart) {
  return cart
    .map((item) => {
      const p = products.find((p) => p.id === item.id);
      if (!p) return null;
      return { ...p, qty: item.qty, subtotal: +(p.price * item.qty).toFixed(2) };
    })
    .filter(Boolean);
}

// ---------- PRODUCT ROUTES ----------

// Get all products (supports ?category= and ?search=)
app.get("/api/products", (req, res) => {
  let result = products;
  const { category, search } = req.query;
  if (category && category !== "All") {
    result = result.filter((p) => p.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(q));
  }
  res.json(result);
});

// Get single product
app.get("/api/products/:id", (req, res) => {
  const product = products.find((p) => p.id === +req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// Recommendations: same category, excluding current product, sorted by rating
app.get("/api/products/:id/recommendations", (req, res) => {
  const product = products.find((p) => p.id === +req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const recs = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  res.json(recs);
});

// ---------- CART ROUTES ----------

// Get current cart
app.get("/api/cart", (req, res) => {
  const cart = getCart(req);
  const details = cartWithDetails(cart);
  const total = +details.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2);
  res.json({ items: details, total });
});

// Add item to cart (or increase qty)
app.post("/api/cart", (req, res) => {
  const { id, qty = 1 } = req.body;
  const product = products.find((p) => p.id === +id);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const cart = getCart(req);
  const existing = cart.find((i) => i.id === +id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: +id, qty });
  }
  res.json({ message: "Added to cart" });
});

// Update item quantity
app.put("/api/cart/:id", (req, res) => {
  const { qty } = req.body;
  const cart = getCart(req);
  const item = cart.find((i) => i.id === +req.params.id);
  if (!item) return res.status(404).json({ error: "Item not in cart" });

  if (qty <= 0) {
    req.session.cart = cart.filter((i) => i.id !== +req.params.id);
  } else {
    item.qty = qty;
  }
  res.json({ message: "Cart updated" });
});

// Remove item from cart
app.delete("/api/cart/:id", (req, res) => {
  const cart = getCart(req);
  req.session.cart = cart.filter((i) => i.id !== +req.params.id);
  res.json({ message: "Item removed" });
});

// Clear cart (checkout simulation)
app.post("/api/checkout", (req, res) => {
  req.session.cart = [];
  res.json({ message: "Order placed successfully! Thank you for shopping." });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
