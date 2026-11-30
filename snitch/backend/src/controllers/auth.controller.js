import userModel from "../models/user.model";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

async function sendTokenResponse(user, res, message) {
  const token = jwt.sign(
    {
      id: user._id,
    },
    config.JWT_Secret_Key,
    {
      expiresIn: "7d",
    },
  );

  res.cookie("token", token);

  res.status(200).json({
    message,
    success: true,
    user: {
      id: user._id,
      email: user.email,
      contact: user.contact,
      fullName: user.fullName,
      role: user.role,
    },
  });
}

export const register = async (req, res) => {
  const { email, contact, password, fullName, isSeller } = req.body;

  try {
    const existingUser = await userModel.email({
      $or: [{ email }, { contact }],
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email and contact already exist" });
    }

    const user = await userModel.create({
      email,
      contact,
      password,
      fullName,
      role : isSeller ? "Seller" : "buyer"
    });

    await sendTokenResponse(user, res, "User Register Successfully");
    
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};
