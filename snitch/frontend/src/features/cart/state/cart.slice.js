import { createSlice } from "@reduxjs/toolkit";

const getCartItemUnitPrice = (item, variantId) => {
  const variants = item.product?.variants;
  const variant = Array.isArray(variants)
    ? variants.find(
        (productVariant) => String(productVariant._id) === String(variantId),
      )
    : String(variants?._id) === String(variantId)
      ? variants
      : undefined;
  return Number(variant?.price?.amount ?? item.price?.amount);
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    totalPrice: null,
    currency: null,
    items: [],
  },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload.items;
      state.totalPrice = action.payload.totalPrice;
      state.currency = action.payload.currency;
    },
    clearCart: (state) => {
      state.items = [];
      state.totalPrice = null;
      state.currency = null;
    },
    addItem: (state, action) => {
      state.items.push(action.payload);
    },
    incrementCartItem: (state, action) => {
      const { productId, variantId } = action.payload;
      const item = state.items.find(
        (cartItem) =>
          cartItem.product._id === productId &&
          cartItem.variant === variantId,
      );

      if (item) {
        const unitPrice = getCartItemUnitPrice(item, variantId);
        if (Number.isFinite(unitPrice)) {
          state.totalPrice = Number(state.totalPrice ?? 0) + unitPrice;
        }
        item.quantity += 1;
      }
    },
    decrementCartItem: (state, action) => {
      const { productId, variantId } = action.payload;
      const item = state.items.find(
        (cartItem) =>
          cartItem.product._id === productId &&
          cartItem.variant === variantId,
      );

      if (item && item.quantity > 1) {
        const unitPrice = getCartItemUnitPrice(item, variantId);
        if (Number.isFinite(unitPrice)) {
          state.totalPrice = Number(state.totalPrice ?? 0) - unitPrice;
        }
        item.quantity -= 1;
      }
    },
    removeCartItem: (state, action) => {
      const { productId, variantId } = action.payload;
      const itemIndex = state.items.findIndex(
        (cartItem) =>
          cartItem.product._id === productId &&
          cartItem.variant === variantId,
      );

      if (itemIndex !== -1) {
        const [item] = state.items.splice(itemIndex, 1);
        const unitPrice = getCartItemUnitPrice(item, variantId);
        if (Number.isFinite(unitPrice)) {
          state.totalPrice = Math.max(
            0,
            Number(state.totalPrice ?? 0) - unitPrice * item.quantity,
          );
        }
      }
    },
  },
});

export const {
  setCart,
  clearCart,
  addItem,
  incrementCartItem,
  decrementCartItem,
  removeCartItem,
} = cartSlice.actions;
export default cartSlice.reducer;
