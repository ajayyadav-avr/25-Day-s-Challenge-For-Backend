import dotenv from "dotenv";
dotenv.config();

// Validate required environment variables
const required = [
  "PORT",
  "MONGO_URI",
  "JWT_Secret_Key",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "IMAGEKIT_KEY",
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
];
for (const key of required) {
  if (!process.env[key]) throw new Error(`${key} is not defined in environment variable`);
}

export const config = {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  JWT_Secret_Key: process.env.JWT_Secret_Key,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  NODE_ENV: process.env.NODE_ENV || "development",
  IMAGEKIT_KEY: process.env.IMAGEKIT_KEY,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
};
