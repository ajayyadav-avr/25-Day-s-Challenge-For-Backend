# Getting Started

Follow this once on a fresh machine and both apps will run locally.

## Prerequisites

- Node.js 20+ and npm.
- A MongoDB connection string (MongoDB Atlas works; the project uses `mongodb+srv://...`).
- Google OAuth client ID and secret for Google sign-in.
- An ImageKit private key for image uploads.
- Razorpay **test-mode** key ID and secret for payments.

All of these are required at startup. `backend/src/config/config.js` throws immediately if any required variable is missing, so the app will not boot with a partial configuration.

> Use test keys only while developing. Never commit real credentials.

## 1. Install and configure the backend

```bash
cd snitch/backend
npm install
```

Create `backend/.env` with your own values:

```text
PORT=3000
MONGO_URI=<your-mongodb-connection-string>
JWT_Secret_Key=<a-long-random-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
NODE_ENV=development
IMAGEKIT_KEY=<imagekit-private-key>
RAZORPAY_KEY_ID=<razorpay-test-key-id>
RAZORPAY_KEY_SECRET=<razorpay-test-key-secret>
```

Notes:

- The file is gitignored, so it stays on your machine.
- Variable names are case-sensitive: the JWT key is `JWT_Secret_Key`, exactly as written above.
- In Google Cloud Console, add `http://localhost:3000/api/auth/google/callback` as an authorised redirect URI for local development.
- Use Razorpay test keys; the checkout UI in this project is a test integration.

Start it:

```bash
npm run dev
```

`npm run dev` calls `npx nodemon server.js`. `nodemon` is not listed in `package.json`, so the first run may download it. If you prefer no extra tooling, run `node server.js` instead — that is the guaranteed entry point.

You should see `MongoDB connected` and `Server listening on port 3000`.

## 2. Install and start the frontend

In a second terminal:

```bash
cd snitch/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite config proxies `/api` to `http://localhost:3000`, with `changeOrigin: true`. That is why the frontend can call `/api/auth`, `/api/cart`, `/api/products` and `/api/address` without writing the backend host in every request.

## 3. Confirm the setup

1. `GET http://localhost:3000/` returns `{"message":"Server is running"}`.
2. The storefront home page loads. A fresh database is empty, so there are no products yet.
3. Register a buyer account from `/register`, then log out.
4. Register a second account with the seller option checked, then open `/seller/create-product`.
5. Create a product with at least one image, then open it from the home page and add a variant with stock.

At that point the full flow is testable: product → variant → cart → checkout.

## Useful scripts

| Folder | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start API with auto-restart via nodemon |
| `backend` | `node server.js` | Start API directly |
| `frontend` | `npm run dev` | Start Vite dev server on 5173 |
| `frontend` | `npm run build` | Production build into `dist/` |
| `frontend` | `npm run preview` | Serve the production build |
| `frontend` | `npm run lint` | Run ESLint |

There is no working `npm test` script in the backend yet; it is still the default placeholder.

## Browser state you may notice

| Key | Set by | Purpose |
|---|---|---|
| `snitch-theme` | Nav / `index.html` | Remembers light or dark theme before first paint |
| `snitch-wishlist` | Redux store subscription | Restores the wishlist after refresh |
| `snitch-last-order-id` | Order success page | Remembers the last viewed order |
| `snitch-cancelled-orders` | Order success page | Locally hides cancelled orders |

These are localStorage keys, not server data. The server-side truth for orders and payments lives in MongoDB.
