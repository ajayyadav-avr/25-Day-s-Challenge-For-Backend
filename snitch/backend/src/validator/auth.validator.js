import { body, validationResult } from "express-validator";

// Return first validation errors
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
}

const emailRule = body("email")
  .trim()
  .notEmpty().withMessage("Email is required")
  .isEmail().withMessage("Please enter a valid email address")
  .normalizeEmail();

const passwordRule = body("password")
  .notEmpty().withMessage("Password is required")
  .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
  .matches(/[A-Z]/).withMessage("Password must include one uppercase letter")
  .matches(/[a-z]/).withMessage("Password must include one lowercase letter")
  .matches(/\d/).withMessage("Password must include one number")
  .matches(/[^A-Za-z0-9]/).withMessage("Password must include one special character");

// Register payload validation
export const validateRegisterUser = [
  body("fullName")
    .trim()
    .notEmpty().withMessage("Full name is required")
    .matches(/^[A-Za-z ]+$/).withMessage("Full name can contain only letters and spaces")
    .isLength({ min: 2, max: 25 }).withMessage("Full name must be 2-25 characters"),
  body("contact")
    .trim()
    .notEmpty().withMessage("Contact number is required")
    .matches(/^\d+$/).withMessage("Contact number must contain only digits")
    .isLength({ max: 10 }).withMessage("Contact number cannot be more than 10 digits")
    .matches(/^[6-9]\d{9}$/).withMessage("Please enter a valid Indian phone number"),
  emailRule,
  passwordRule,
  body("isSeller").isBoolean().withMessage("isSeller must be a boolean value"),
  validateRequest,
];

// Login payload validation
export const validateLoginUser = [
  emailRule,
  body("password").notEmpty().withMessage("Password is required"),
  validateRequest,
];
