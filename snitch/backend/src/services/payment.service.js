import Razorpay from "razorpay";
import { config } from "../config/config.js";

// Razorpay client
const razorpay = new Razorpay({
  key_id: config.RAZORPAY_KEY_ID,
  key_secret: config.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order (amount in INR rupees)
export const createOrder = async ({ amount, currency = "INR" }) => {
  return razorpay.orders.create({
    amount: amount * 100, // smallest currency unit
    currency,
  });
};
