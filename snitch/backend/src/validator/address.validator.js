import { body, validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const validateCreateAddress = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .matches(/^[A-Za-z ]+$/)
    .withMessage("Name can contain only letters")
    .isLength({ max: 50 })
    .withMessage("name cannot be more than a 50 character"),
  body("address")
    .trim()
    .notEmpty()
    .withMessage("Address is required")
    .isLength({ max: 200 })
    .withMessage("Address cannot be more than 200 characters"),
  body("contact")
    .trim()
    .notEmpty()
    .withMessage("Contact number is required")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please enter valid Indian Phone number"),
  body("pincode")
    .trim()
    .notEmpty()
    .withMessage("Pincode is required")
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage("Please enter a valid Indian pincode"),
  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required")
    .isLength({ max: 50 })
    .withMessage("City cannot be more than a 50 character."),
  body("state").trim().notEmpty().withMessage("State is required"),
  validateRequest,
];
