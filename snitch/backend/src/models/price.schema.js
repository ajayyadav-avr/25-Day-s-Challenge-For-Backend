import mongoose from "mongoose";

// Shared price schema (amount + currency)
const priceSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    currency: { type: String, enum: ["USD", "EUR", "GBP", "JPY", "INR"], default: "INR" },
  },
  { _id: false, _v: false },
);

export default priceSchema;
