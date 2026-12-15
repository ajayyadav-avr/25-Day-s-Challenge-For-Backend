import { body, validationResult } from "express-validator";

// Validate product create request (including images)
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  const errorList = errors.array();

  if (!req.files || req.files.length === 0) {
    errorList.push({
      type: "field",
      msg: "At least one product image is required",
      path: "images",
      location: "files",
    });
  }

  if (errorList.length > 0) {
    return res.status(400).json({ message: errorList[0].msg || "Validation error", errors: errorList });
  }
  next();
}

// Product create validators
export const createProductValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .custom((value) => {
      const words = value.split(/\s+/).filter(Boolean);
      if (words.length > 50) throw new Error("Description cannot exceed 50 words");
      return true;
    }),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("priceAmount").notEmpty().withMessage("Price amount is required").isFloat({ gt: 0 }).withMessage("Price amount must be greater than 0"),
  body("priceCurrency").trim().notEmpty().withMessage("Price currency is required").isIn(["USD", "EUR", "GBP", "JPY", "INR"]).withMessage("Unsupported price currency"),
  validateRequest,
];
