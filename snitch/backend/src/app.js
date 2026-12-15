import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import helmet from "helmet";
import authRouter from "./routes/auth.routes.js";
import productrouter from "./routes/product.routes.js";
import cartrouter from "./routes/cart.routes.js"
import addressRouter from "./routes/address.routes.js";
import cors from "cors";
import passport from 'passport'
import {Strategy as GoogleStrategy} from 'passport-google-oauth20'
import { config } from "./config/config.js";

const app = express();

// Core middleware
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  }),
);

// Google OAuth strategy
app.use(passport.initialize());
passport.use(
  new GoogleStrategy(
    {
      clientID: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
    },
    (_accessToken, _refreshToken, profile, done) => done(null, profile),
  ),
);

// Health check
app.get("/", (_req, res) => {
  res.status(200).json({ message: "Server is running" });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/products", productrouter);
app.use("/api/cart", cartrouter);
app.use("/api/address", addressRouter);

export default app;
