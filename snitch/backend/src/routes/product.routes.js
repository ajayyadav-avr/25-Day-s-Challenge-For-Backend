import { Router } from "express";
import { authenticateSeller } from "../middlewares/auth.middleware.js";
import {
  createProduct,
  getSellerProducts,
  getAllProducts,
  searchProducts,
  getProductDetails,
  addProductVariant,
} from "../controllers/product.controller.js";
import multer from "multer";
import { createProductValidator } from "../validator/product.validator.js";

// In-memory upload for product images
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const productrouter = Router();

// Product routes
productrouter.post("/", authenticateSeller, upload.array("images", 7), createProductValidator, createProduct);
productrouter.get("/seller", authenticateSeller, getSellerProducts);
productrouter.get("/search", searchProducts);
productrouter.get("/", getAllProducts);
productrouter.get("/detail/:id", getProductDetails);
productrouter.post("/:productId/variants", authenticateSeller, upload.array("images", 7), addProductVariant);

export default productrouter;
