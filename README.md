# ShopSimple — E-Commerce Demo

An intermediate-level full-stack e-commerce website with product listings, product recommendations, and a shopping cart.

## Tech Stack
- **Backend:** Node.js + Express, `express-session` for per-visitor carts (in-memory data, no database required)
- **Frontend:** Vanilla HTML / CSS / JavaScript (no framework, no build step)

## Features
- Product listing grid with category filters and live search
- Product detail page with "You might also like" recommendations (same-category, sorted by rating)
- Shopping cart: add, change quantity, remove, view total, checkout (server-side, cookie-based session)
- Toast notifications and a slide-out cart sidebar

## Project Structure
```
ecommerce-site/
├── server.js          # Express backend (products + cart API)
├── package.json
├── public/
│   ├── index.html      # App shell
│   ├── style.css        # Styling
│   └── app.js           # Frontend logic (fetch calls to the API)
└── README.md
```

## Run Locally
```bash
npm install
npm start
```
Then open **http://localhost:3000** in your browser.

## API Endpoints
| Method | Endpoint                          | Description                       |
|--------|------------------------------------|------------------------------------|
| GET    | `/api/products`                   | List products (`?category=`, `?search=`) |
| GET    | `/api/products/:id`                | Get one product                   |
| GET    | `/api/products/:id/recommendations`| Related products                  |
| GET    | `/api/cart`                        | Get current cart                  |
| POST   | `/api/cart`                        | Add item `{ id, qty }`            |
| PUT    | `/api/cart/:id`                    | Update quantity `{ qty }`         |
| DELETE | `/api/cart/:id`                    | Remove item                       |
| POST   | `/api/checkout`                    | Clear cart (simulated checkout)   |

## Deploying to GitHub
1. Create a new repo on GitHub.
2. From this folder:
```bash
git init
git add .
git commit -m "Initial commit: ShopSimple e-commerce site"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

## Next Steps (Ideas to Extend)
- Swap in-memory `products` array for a real database (MongoDB / PostgreSQL)
- Add user authentication (JWT or sessions with login)
- Add product images upload instead of placeholder images
- Add order history and payment integration (e.g., Stripe)
