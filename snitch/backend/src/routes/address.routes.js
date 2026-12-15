import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { validateCreateAddress } from "../validator/address.validator.js";
import { addAddress, getAddresses, deleteAddress } from "../controllers/address.controller.js";

const addressRouter = Router();

// Address routes
addressRouter.post("/", authenticateUser, validateCreateAddress, addAddress);
addressRouter.get("/", authenticateUser, getAddresses);
addressRouter.delete("/:id", authenticateUser, deleteAddress);

export default addressRouter;
