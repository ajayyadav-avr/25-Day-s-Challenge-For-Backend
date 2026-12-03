import { Router } from "express";
import { authenticateUser } from '../middlewares/auth.middleware.js';
import { validateAddToCart } from "../validator/cart.validator.js";
import { addToCart, getCart } from "../controllers/cart.controller.js";

const cartrouter = Router();

cartrouter.post("/add/:productId/:variantId", authenticateUser, validateAddToCart, addToCart)

cartrouter.get("/", authenticateUser, getCart)

export default cartrouter
