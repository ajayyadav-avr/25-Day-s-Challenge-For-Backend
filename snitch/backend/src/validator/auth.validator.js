import { body, validationResult } from "express-validator";

// Return first validation errors
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
}

// Register payload validation
export const validateRegisterUser = [
  body("email").isEmail().withMessage("Invalid Email Format"),
  body("contact").notEmpty().withMessage("Contact is Required").matches(/^\d{10}$/).withMessage("Contact must be 10-digit Number"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 Characters long"),
  body("fullName").notEmpty().withMessage("Full-Name is Required").isLength({ min: 3 }).withMessage("Full-Name must be at least 3 Characters long"),
  body("isSeller").isBoolean().withMessage("isSeller must be a boolean value"),
  validateRequest,
];

// Login payload validation
export const validateLoginUser = [
  body("email").isEmail().withMessage("Invalid Email Format"),
  body("password").notEmpty().withMessage("Password is Required"),
  validateRequest,
];
