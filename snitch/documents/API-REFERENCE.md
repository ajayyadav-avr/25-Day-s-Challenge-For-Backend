# API Reference

All endpoints are under `/api`. The frontend uses relative URLs and sends cookies (`withCredentials: true`).

Responses generally use `{ success: true, message, ...data }` or `{ success: false, message }`. Validation failures use `{ errors: [...] }`, except product create which uses `{ message, errors }`. IDs are MongoDB ObjectIds as strings.

## Authentication

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create user; accepts `email`, `contact`, `password`, `fullName`, `isSeller`. Sets `token` cookie and returns `user`. |
| POST | `/api/auth/login` | No | Check password, set `token` cookie, return `user`. |
| POST | `/api/auth/logout` | No | Clear `token` cookie. |
| GET | `/api/auth/me` | Optional | Return `{ user }` or `{ user: null }`. Used to restore the session on page load. |
| PUT | `/api/auth/profile` | Yes | Update `firstName`, `lastName` and one-time `contact`. |
| GET | `/api/auth/google` | No | Start Google OAuth. |
| GET | `/api/auth/google/callback` | No | Google callback; creates/finds user, sets cookie, redirects to the frontend. |

`user` contains `id`, `email`, `contact`, `fullName` and `role`; `/me` and `/profile` also include `firstName` and `lastName`.

## Products

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/products` | Seller | Create product. Multipart form: `title`, `description`, `category`, `priceAmount`, `priceCurrency`, up to 7 `images`. |
| GET | `/api/products/seller` | Seller | List the current seller's products. |
| GET | `/api/products/search?query=` | No | Search title, description, category and variant attributes. |
| GET | `/api/products` | No | List all products. |
| GET | `/api/products/detail/:id` | No | Get one product. |
| POST | `/api/products/:productId/variants` | Seller | Add variant. Multipart: `images`, `stock`, `attributes` (JSON string), optional `priceAmount`/`priceCurrency`. |

Images are uploaded to ImageKit; MongoDB stores the returned URLs.

## Cart and payments

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/cart/add/:productId/:variantId` | Yes | Add one unit, or increase an existing line. Body `{ quantity }` defaults to 1. |
| GET | `/api/cart` | Yes | Return the current user's cart with computed `totalPrice` and `currency`. |
| PATCH | `/api/cart/quantity/increment/:productId/:variantId` | Yes | Increase quantity by 1, stock permitting. |
| PATCH | `/api/cart/quantity/decrease/:productId/:variantId` | Yes | Decrease quantity by 1; never below 1. |
| DELETE | `/api/cart/remove/:productId/:variantId` | Yes | Remove that product + variant line. |
| POST | `/api/cart/payment/create/order` | Yes | Create a Razorpay order and a pending payment record with an order snapshot. |
| POST | `/api/cart/payment/verify/order` | Yes | Verify signature, mark payment paid/failed and clear the cart on success. |
| GET | `/api/cart/orders/my?order_id=` | Yes | List paid orders for the current user, newest first; optional order filter. |

A populated cart line looks like this:

```json
{
  "items": [
    {
      "quantity": 2,
      "variant": "<variantId>",
      "product": {
        "_id": "<productId>",
        "title": "Linen Jacket",
        "images": [{ "url": "https://ik.imagekit.io/..." }],
        "variants": { "_id": "<variantId>", "price": { "amount": 4999, "currency": "INR" } }
      }
    }
  ],
  "totalPrice": 9998,
  "currency": "INR"
}
```

`POST /api/cart/payment/create/order` returns `{ success: true, order }`, where `order.id` is the Razorpay order ID and `order.amount` is in paise.

`POST /api/cart/payment/verify/order` receives `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.

## Addresses

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/address` | Yes | Save a new address (maximum 5 per user). |
| GET | `/api/address` | Yes | List saved addresses, newest first. |
| DELETE | `/api/address/:id` | Yes | Delete one of the current user's addresses. |

Address fields: `fullName`, `address`, `contact`, `pincode`, `city`, `state`. Phone numbers follow the Indian 10-digit mobile format and pincodes are 6 digits.
