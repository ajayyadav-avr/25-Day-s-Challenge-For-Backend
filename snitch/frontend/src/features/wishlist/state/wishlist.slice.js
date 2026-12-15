import { createSlice } from "@reduxjs/toolkit";

export const WISHLIST_STORAGE_KEY = "snitch-wishlist";

const readStoredWishlist = () => {
  if (typeof window === "undefined") return [];

  try {
    const storedItems = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsedItems = storedItems ? JSON.parse(storedItems) : [];
    return Array.isArray(parsedItems)
      ? parsedItems.filter((item) => item && item._id != null)
      : [];
  } catch (error) {
    console.error("Failed to read the saved wishlist", error);
    return [];
  }
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: readStoredWishlist(),
  reducers: {
    toggleWishlistProduct: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;

      const productIndex = state.findIndex(
        (item) => String(item._id) === String(product._id),
      );

      if (productIndex === -1) {
        // New wishlist items appear first
        state.unshift(product);
      } else {
        state.splice(productIndex, 1);
      }
    },
    removeWishlistProduct: (state, action) =>
      state.filter((item) => String(item._id) !== String(action.payload)),
  },
});

export const { toggleWishlistProduct, removeWishlistProduct } =
  wishlistSlice.actions;
export default wishlistSlice.reducer;
