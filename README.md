# E-Commerce Cart (Vibe Commerce Screening)

![Vibe Commerce banner](./screenshots/banner.svg)

A full-stack MERN shopping cart demonstrating essential e-commerce flows: product grid, cart management, totals, and a mock checkout flow with receipt.

## Tech Stack
- Frontend: React (Vite) + Tailwind CSS 
- Backend: Node.js + Express.js
- Database: MongoDB (Mongoose)

## Features
- Products grid with name, price, and Add to Cart
- Cart view: quantities editable, remove items, compute total
- Cart persistence in MongoDB for a mock user session
- Checkout: name/email form; shows receipt (total + timestamp)
- Error handling with user-friendly messages
- Responsive UI with Tailwind

## Project Structure
```
.
├── backend
│   ├── package.json
│   ├── server.js
│   └── src
│       ├── config/db.js
│       ├── models/{Product.js, Cart.js}
│       ├── routes/{products.js, cart.js, checkout.js}
│       └── seed/seedProducts.js
├── frontend
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/{main.jsx, App.jsx, index.css}
├── setup.sh
├── start.sh
└── README.md
```

## Quick Start

1) Clone repository

```bash
git clone <https://github.com/pawan1-tech/E-Commerce-Cart.git>
cd "E-Commerce Cart"
```

2) Setup

```bash
chmod +x setup.sh start.sh
./setup.sh
```

- Backend `backend/env.example` is copied to `backend/.env` (if not present). Update `MONGODB_URI` if needed.

3) Start

```bash
./start.sh
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

The frontend dev server proxies `/api/*` to the backend (see `frontend/vite.config.js`).

## Environment
Create `backend/.env` (or edit the one created from example):

```
MONGODB_URI=mongodb://localhost:27017/vibecommerce
MONGODB_DB=vibecommerce
PORT=5000
```

Frontend environment

Create `frontend/.env` (Vite will expose variables prefixed with `VITE_` to the client):

```
VITE_API_BASE=http://localhost:5000
```
The app reads `import.meta.env.VITE_API_BASE` in `frontend/src/App.jsx` and falls back to `http://localhost:5000`.

## API Endpoints
- GET `/api/products` — List products
- GET `/api/cart` — Get cart items + total
- POST `/api/cart` — Add/update item `{ productId, qty }`
- DELETE `/api/cart/:id` — Remove a cart item
- POST `/api/checkout` — `{ name, email }` → returns receipt `{ total, timestamp }` and clears cart

## Screenshot

Home page screenshot (place a PNG at `screenshots/home.png` to display below):

![Home page screenshot](./screenshots/home.png)


## Scripts
- Backend
```
  - `npm run dev` (dev with nodemon)
  - `npm start` (production)
  ```
 - Frontend
 ```
  - `npm run dev` (Vite dev server)
  - `npm run build` (build for production)
  - `npm run preview` (preview built site)
  ```

## Troubleshooting
- Ensure MongoDB is running locally or use a cloud MongoDB URI.
- If frontend can’t reach backend, verify backend runs on port 5000 and Vite proxy is active.




