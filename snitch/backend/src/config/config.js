import dotenv from "dotenv";
dotenv.config();

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defind in environment variable");
}

if (!process.env.JWT_Secret_Key) {
  throw new Error("JWT_Secret_Key is not defind in environment variable");
}

export const config = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_Secret_Key: process.env.JWT_Secret_Key,
};
