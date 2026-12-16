# Snitch — Project Documentation

Snitch is a two-part web application:

- **Frontend:** a React storefront (Vite, Redux Toolkit, React Router, Tailwind).
- **Backend:** a Node/Express API backed by MongoDB, with JWT cookie login, ImageKit uploads and Razorpay payments.

Buyers browse products, save them to a wishlist, add a product **variant** to a cart and pay through Razorpay. Sellers create products and variants. Login is cookie-based, and Google sign-in is available.

## Where to start

Read these in order:

1. [GETTING-STARTED.md](GETTING-STARTED.md) — environment variables, install steps, how to run both apps.
2. [ARCHITECTURE.md](ARCHITECTURE.md) — how the code is organised and which parts are load-bearing.
3. [API-REFERENCE.md](API-REFERENCE.md) — every endpoint, who can call it, and what it returns.
4. [USER-FLOWS.md](USER-FLOWS.md) — what happens behind the scenes when a user clicks something.

## One-minute mental model

```text
Browser (React, http://localhost:5173)
   |
   |  /api/*  + cookies, through Vite dev proxy
   v
Express (http://localhost:3000)
   routes -> middleware -> controllers -> models / DAOs -> MongoDB
                     |-> ImageKit  (product and variant images)
                     |-> Razorpay  (create order, verify signature)
                     |-> Google    (OAuth sign-in)
```

The frontend never talks to MongoDB directly. It only calls `/api/*`. The Vite dev server forwards those calls to the Express server, which keeps the session cookie and all third-party secrets on the backend.

## Repository map

```text
snitch/
  backend/
    server.js                 process entry point (connect DB, listen)
    src/app.js                Express middleware + route mounting
    src/config/               env validation and Mongo connection
    src/routes/               URL -> middleware -> controller
    src/controllers/          request handling and response shaping
    src/middlewares/          JWT authentication and seller role check
    src/dao/                  cart aggregation and variant stock lookup
    src/models/               Mongoose schemas
    src/services/             ImageKit upload and Razorpay client
    src/validator/            express-validator rules
  frontend/
    src/app/                  bootstrap, router, store, shared layout
    src/features/             one folder per feature (auth, cart, products, ...)
      */pages                 screen components
      */components            reusable UI for that feature
      */service or /services  axios clients
      */state or /store       Redux slices
      */hook or /hooks        shared behaviour hooks
    public/                   images served as static assets
  documentation/              this folder
```

## The five things that must exist for the app to work

1. **`backend/.env`** — the server refuses to start if any required key is missing.
2. **Cookie parser + JWT middleware** — every private route reads the `token` cookie; without them every request is anonymous.
3. **Cart aggregation** (`getCartDetails`) — builds the cart items and total price from MongoDB.
4. **Razorpay signature verification** — the only thing that turns a pending payment into a paid order.
5. **ImageKit upload service** — product images are stored there; MongoDB keeps only the returned URLs.

Everything else is supporting code, but removing it will remove the feature it belongs to. See [ARCHITECTURE.md](ARCHITECTURE.md#parts-you-should-not-delete) for the exact impact of each.
