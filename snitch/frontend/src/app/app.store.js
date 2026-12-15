import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/state/auth.slice";
import productReducer from "../features/products/state/product.slice";
import carReducer from "../features/cart/state/cart.slice";
import wishlistReducer, { WISHLIST_STORAGE_KEY } from "../features/wishlist/state/wishlist.slice";

// App Redux store
export const store = configureStore({
  reducer: {
    auth: authReducer,
    product: productReducer,
    cart: carReducer,
    wishlist: wishlistReducer,
  },
});

// Persist wishlist to localStorage
if (typeof window !== "undefined") {
  let persistedWishlist = store.getState().wishlist;
  store.subscribe(() => {
    const wishlist = store.getState().wishlist;
    if (wishlist === persistedWishlist) return;
    persistedWishlist = wishlist;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch (error) {
      console.error("Failed to save the wishlist", error);
    }
  });
}
