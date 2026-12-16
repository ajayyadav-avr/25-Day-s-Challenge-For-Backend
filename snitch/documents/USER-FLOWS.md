# User Flows

This is the "what actually happens when I click this" guide. Each flow lists the screen, the API call and the visible result.

## 1. Opening the site

1. `index.html` reads `snitch-theme` from localStorage before painting, so dark mode does not flash.
2. `main.jsx` mounts React with the Redux `Provider`.
3. `App.jsx` calls `GET /api/auth/me`. A cookie returns the user; no cookie returns `null`.
4. The router renders the shared layout (top navigation + page outlet). Protected pages redirect to `/login` when there is no user.

## 2. Registering and logging in

1. The user fills `/register` with name, email, phone, password and an optional seller checkbox.
2. The frontend calls `POST /api/auth/register`. The backend validates the fields, hashes the password, creates the user with `buyer` or `seller` role, signs a 7-day JWT and sets the `token` cookie.
3. The response returns the user; Redux `setUser` updates the navigation and role-gated pages.
4. `/login` uses `POST /api/auth/login` and follows the same cookie + Redux update.
5. "Continue with Google" is a link to `/api/auth/google`; Google redirects back to `/api/auth/google/callback`, which finds or creates the user by email, sets the same cookie and redirects to the home page.
6. Logout calls `POST /api/auth/logout`, clears the cookie and clears the user and cart in Redux.

## 3. Browsing and searching

1. The home page calls `GET /api/products` once and shows products and category cards.
2. Searching from the navigation goes to `/search?query=<text>`; that page calls `GET /api/products/search?query=<text>`. The backend searches title, description, category and variant attributes, then shows the matching cards.
3. Clicking a product opens `/product/:productId`, which calls `GET /api/products/detail/:id`.
4. On the detail page the user selects variant attributes (size, colour, etc.). The selected variant controls the image, price and stock shown on screen.

## 4. Adding an item to the cart

This is the most important flow to understand:

1. The user picks a variant and clicks **Add to Bag** on the home page or product detail page.
2. The frontend calls `POST /api/cart/add/:productId/:variantId` with `{ quantity: 1 }`. The cookie identifies the user.
3. The backend:
   - verifies the JWT and loads the user;
   - checks that the product and that variant exist, then reads the variant's stock;
   - finds (or creates) the user's cart;
   - if the same product + variant is already in the cart, increases its quantity without exceeding stock; otherwise appends a new line;
   - rebuilds the cart with `getCartDetails()` to populate product data and compute `totalPrice`/`currency`.
4. The response contains the updated cart. The hook dispatches Redux `setCart`, the cart badge updates and a toast confirms the addition.
5. If the stock limit is reached, the backend returns a 400 with a stock message; the frontend shows it as a toast instead of updating the badge.
6. Opening `/cart` calls `GET /api/cart`, which returns the same populated shape.

## 5. Changing quantities in the cart

1. `+` calls `PATCH /api/cart/quantity/increment/:productId/:variantId`; `−` calls `PATCH /api/cart/quantity/decrease/:productId/:variantId`.
2. The backend checks stock before incrementing and never allows the quantity to go below 1.
3. The frontend applies the matching Redux action so the line total and cart total change immediately.
4. The bin icon calls `DELETE /api/cart/remove/:productId/:variantId` and removes the line locally.

## 6. Checkout with Razorpay

1. On `/cart`, clicking **Checkout** calls `POST /api/cart/payment/create/order` with no body.
2. The backend reads the cart, converts the total to paise, asks Razorpay to create an order, and saves a `payments` document with status `pending` plus a snapshot of the order items (title, image, quantity, variant and price).
3. The response returns the Razorpay `order.id`, `amount` and `currency`. The frontend opens the Razorpay checkout window with those values and its test key.
4. The user pays in Razorpay. On success Razorpay calls the frontend handler with `razorpay_order_id`, `razorpay_payment_id` and `razorpay_signature`.
5. The frontend clears the local cart badge, starts `POST /api/cart/payment/verify/order` in the background, and navigates to `/order-success?order_id=<razorpay_order_id>`.
6. The backend validates the signature with `RAZORPAY_KEY_SECRET`. On success it stores the payment IDs, sets status `paid`, and empties the user's cart items. On failure it sets status `failed`.
7. `/order-success` calls `GET /api/cart/orders/my?order_id=...` and `GET /api/address`. It retries briefly so the page can show the order while background verification finishes.
8. The page shows the order summary and shipping address, with **Reorder** and **Cancel Order** actions. Cancellation here is local to the browser; there is no cancellation API in the backend.

## 7. Order history

`/orders` calls `GET /api/cart/orders/my` with no filter and displays every paid order, newest first. Each card links back to the product where possible.

## 8. Seller: creating a product and a variant

1. A user with the `seller` role opens `/seller/create-product`. The route is wrapped in `Protected role="seller"`.
2. The form builds `FormData` with title, description, category, price and up to 7 images, then calls `POST /api/products`.
3. The backend requires seller auth, accepts the images in memory (5 MB per file), validates the fields, uploads each image to ImageKit and saves the product with the seller's ID.
4. `/seller/dashboard` calls `GET /api/products/seller` and lists the seller's products.
5. Clicking a product opens `/seller/product/:productId`. The variant form sends images, stock and attributes as `FormData` to `POST /api/products/:productId/variants`.
6. The backend uploads the variant images, adds the variant with price/stock/attributes to the product and returns the updated product.
7. Buyers can now see the variant and add it to their cart.

## 9. Address book

1. `/address` calls `GET /api/address` and shows saved addresses.
2. "Add address" opens a form that validates name, phone, pincode, city and state, then calls `POST /api/address`. The backend allows up to 5 saved addresses per user.
3. Delete calls `DELETE /api/address/:id`; the backend only deletes addresses belonging to the current user.
4. The order success page also reads the address list to show a shipping address.

## 10. Profile

1. `/profile` shows the user from Redux. Signed-out users see a link to `/login`.
2. The edit modal prefills first and last name from `fullName` and calls `PUT /api/auth/profile`.
3. A phone number can be set once. After it is set the field becomes read-only; the backend rejects attempts to change it, so an unchanged value should not be sent when editing only the name.
4. On success the backend returns the updated user and Redux `updateUserProfile` refreshes the UI.

## 11. Wishlist

1. The heart button on a product calls the Redux `toggleWishlistProduct` action; no API call is made.
2. `app.store.js` watches the wishlist slice and writes it to `localStorage` under `snitch-wishlist`.
3. `/wishlist` reads that state, allows removing items and can add an item to the cart using the same cart flow as above.
4. The wishlist is per browser, not per account — it is not stored in MongoDB.

## 12. Theme

The sun/moon control in the navigation writes `snitch-theme` to localStorage and toggles the `dark` class on `<html>`. `App.css` defines the colour tokens used by both themes.
