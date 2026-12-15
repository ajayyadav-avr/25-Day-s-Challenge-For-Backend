import { Router } from "express";
import { validateLoginUser, validateRegisterUser } from "../validator/auth.validator.js";
import { getMe, googleCallback, login, logout, register, profile } from "../controllers/auth.controller.js";
import { optionalAuthenticateUser, authenticateUser } from "../middlewares/auth.middleware.js";
import passport from "passport";
import { config } from "../config/config.js";

const authRouter = Router();

// Auth routes
authRouter.post("/register", validateRegisterUser, register);
authRouter.post("/login", validateLoginUser, login);
authRouter.post("/logout", logout);

// Google OAuth routes
authRouter.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: config.NODE_ENV == "development" ? "http://localhost:5173/login" : "/login",
  }),
  googleCallback,
);

// Session/profile routes
authRouter.get("/me", optionalAuthenticateUser, getMe);
authRouter.put("/profile", authenticateUser, profile);

export default authRouter;
