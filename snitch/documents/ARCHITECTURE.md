# Architecture

This page explains how a request travels through the project and which parts are essential.

## Request lifecycle

An API call goes through five layers:

1. **Router** (`src/routes/*.js`) — matches the URL and attaches middleware such as authentication or validation.
2. **Middleware** (`src/middlewares/`, `src/validator/`) — reads the `token` cookie, verifies the JWT, loads the user, checks the role and validates input.
3. **Controller** (`src/controllers/*.js`) — performs the business action and sends the response.
4. **DAO / Service** (`src/dao/`, `src/services/`) — the cart aggregation, stock lookup, ImageKit upload and Razorpay calls.
5. **Model** (`src/models/*.js`) — Mongoose schemas that define what is stored in MongoDB.

The frontend mirrors this with `pages` (screens), `components` (UI), `hook` (shared behaviour), `service` (axios calls) and `state` (Redux slices).

## Session and roles

- On register or login the backend signs a JWT (`{ id: user._id }`, 7 days) and sets it in a cookie named `token`.
- `authenticateUser` verifies that cookie for cart, address and profile routes.
- `authenticateSeller` does the same and additionally requires `role === "seller"`.
- `optionalAuthenticateUser` powers `GET /api/auth/me`: a valid cookie returns the user; no cookie returns `user: null`.
- The frontend calls `/api/auth/me` once at startup so a refresh keeps the user signed in.
- `Protected` in the frontend checks the Redux user and role before showing buyer/seller pages.

Users are `buyer` by default. `isSeller: true` at registration creates a seller account.

## Data model

MongoDB stores five collections (Mongoose pluralises the lowercase model names):

| Collection | Key fields | Why it exists |
|---|---|---|
| `users` | `email` (unique), `contact`, `password`, `fullName`, `firstName`, `lastName`, `role`, `googleId` | Login, profile and role checks |
| `products` | `title`, `description`, `category`, `seller`, `price`, `images`, `variants`, timestamps | Catalogue and seller inventory |
| `carts` | `user`, `items[]` with `product`, `variant`, `quantity`, `price` | One cart per user, one line per product + variant |
| `payments` | `status`, `price`, `razorpay.{orderId,paymentId,signature}`, `user`, `orderItems`, timestamps | Pending/paid order record and receipt data |
| `addresses` | `user`, `fullName`, `address`, `contact`, `pincode`, `city`, `state`, timestamps | Saved shipping addresses, max 5 per user |

A product variant holds its own `images`, `stock`, `attributes` map and `price`. The cart total is calculated from the variant price, not from the product's base price. Images are `{ url }` objects pointing to ImageKit.

## External services

- **ImageKit** — `uploadFile()` sends each uploaded buffer to ImageKit with `fileName` and folder `snitch`; the returned URL is saved in MongoDB. The private key is only read on the backend.
- **Razorpay** — `createOrder()` asks Razorpay for an order using paise (`amount * 100`). After payment, `verifyOrderController` validates the signature with the secret key and marks the payment paid.
- **Google OAuth** — Passport exchanges the Google profile for a Snitch session; the user is found or created by email and the same JWT cookie is set.

## Parts you should not delete

| Part | What happens without it |
|---|---|
| `cookieParser` in `app.js` | `req.cookies.token` is unavailable; every private route returns 401 |
| Auth middleware | Anonymous users could read or change carts, addresses and profiles |
| `getCartDetails()` in `src/dao/cart.dao.js` | No cart items or total price; cart page, checkout and order snapshot all break |
| Stock check in add/increment | Users can add unlimited quantities regardless of stock |
| Razorpay signature verification | Pending payments never become paid orders; no trustworthy order history |
| Multer + `uploadFile()` | Product and variant images cannot be uploaded |
| `Protected` + role check in routes | Buyers would reach seller-only pages; sellers could create products without the role |
| Env validation in `config.js` | Missing secrets fail later with confusing errors instead of at startup |
| Wishlist slice + store subscription | Wishlist no longer survives a page refresh |

## Current behaviour worth knowing

These are intentional facts of the current implementation, not setup steps:

- A cart exists once per user in practice, but `GET /api/cart` creates a cart document the first time it is called; an empty cart is represented by an empty `items` array.
- To be added to a cart, a product must have a variant — the cart total is built from the matched variant.
- The seller product page lets you type stock values locally; there is no separate stock-save endpoint in the API.
- Checkout currently uses a Razorpay test key in the frontend; replace it with your own test key when running a separate instance.
- There is no seed data. A new database means an empty storefront until a seller creates a product.
