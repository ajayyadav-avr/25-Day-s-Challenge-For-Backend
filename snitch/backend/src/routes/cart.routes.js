import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  validateAddToCart,
  validateDecreaseCartItemQuantity,
  validateIncrementCartItemQuantity,
  validateRemoveCartItem,
} from "../validator/cart.validator.js";
import {
  addToCart,
  decreaseCartItemQuantity,
  getCart,
  incrementCartItemQuantity,
  removeCartItem,
  createOrderController,
  verifyOrderController,
  getMyOrdersController,
} from "../controllers/cart.controller.js";

const cartrouter = Router();

// Cart routes
cartrouter.post("/add/:productId/:variantId", authenticateUser, validateAddToCart, addToCart);
cartrouter.get("/", authenticateUser, getCart);
cartrouter.delete("/remove/:productId/:variantId", authenticateUser, validateRemoveCartItem, removeCartItem);
cartrouter.patch("/quantity/increment/:productId/:variantId", authenticateUser, validateIncrementCartItemQuantity, incrementCartItemQuantity);
cartrouter.patch("/quantity/decrease/:productId/:variantId", authenticateUser, validateDecreaseCartItemQuantity, decreaseCartItemQuantity);

// Payment/order routes
cartrouter.post("/payment/create/order", authenticateUser, createOrderController);
cartrouter.post("/payment/verify/order", authenticateUser, verifyOrderController);
cartrouter.get("/orders/my", authenticateUser, getMyOrdersController);

export default cartrouter;
