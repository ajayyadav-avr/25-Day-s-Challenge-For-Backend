import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { validateCreateAddress } from "../validator/address.validator.js";
import {
  addAddress,
  getAddresses,
} from "../controllers/address.controller.js";

const addressRouter = Router();

addressRouter.post("/", authenticateUser, validateCreateAddress, addAddress);

addressRouter.get("/", authenticateUser, getAddresses);

export default addressRouter;
