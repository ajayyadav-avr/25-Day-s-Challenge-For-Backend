import { param, body, validationResult } from "express-validator";

// Return validation errors
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Validate add-to-cart params/body
export const validateAddToCart = [
  param("productId").isMongoId().withMessage("Invalid product ID"),
  param("variantId").optional().isMongoId().withMessage("Invalid variant ID"),
  body("quantity").optional().isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  validateRequest,
];

// Validate quantity increment params
export const validateIncrementCartItemQuantity = [
  param("productId").isMongoId().withMessage("Invalid product ID"),
  param("variantId").optional().isMongoId().withMessage("Invalid variant ID"),
  validateRequest,
];

// Validate quantity decrement params
export const validateDecreaseCartItemQuantity = [
  param("productId").isMongoId().withMessage("Invalid product ID"),
  param("variantId").isMongoId().withMessage("Invalid variant ID"),
  validateRequest,
];

// Validate cart item removal params
export const validateRemoveCartItem = [
  param("productId").isMongoId().withMessage("Invalid product ID"),
  param("variantId").isMongoId().withMessage("Invalid variant ID"),
  validateRequest,
];
