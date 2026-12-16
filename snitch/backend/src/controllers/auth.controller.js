import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

// Issue JWT cookie + user payload
async function sendTokenResponse(user, res, message) {
  const token = jwt.sign({ id: user._id }, config.JWT_Secret_Key, { expiresIn: "7d" });
  res.cookie("token", token);
  return res.status(200).json({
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

// Register user
export const register = async (req, res) => {
  const { email, contact, password, fullName, isSeller } = req.body;
  try {
    const existingUser = await userModel.findOne({ $or: [{ email }, { contact }] });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email and contact already exist" });
    }

    const user = await userModel.create({
      email,
      contact,
      password,
      fullName,
      role: isSeller ? "seller" : "buyer",
    });
    return sendTokenResponse(user, res, "User Register Successfully");
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Login user
export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  return sendTokenResponse(user, res, "Login successful");
};

// Logout user
export const logout = (_req, res) => {
  res.clearCookie("token");
  return res.status(200).json({ success: true, message: "Logout successful" });
};

// Google OAuth callback
export const googleCallback = async (req, res) => {
  const { id, displayName, emails, photos } = req.user;
  const email = emails[0].value;

  let user = await userModel.findOne({ email });
  if (!user) {
    user = await userModel.create({ email, googleId: id, fullName: displayName });
  }

  const token = jwt.sign({ id: user._id }, config.JWT_Secret_Key, { expiresIn: "7d" });
  res.cookie("token", token);
  res.redirect("http://localhost:5173/");
};

// Get current user
export const getMe = async (req, res) => {
  const user = req.user;
  return res.status(200).json({
    message: "User fetched successfully",
    success: true,
    user: user
      ? {
          id: user._id,
          email: user.email,
          contact: user.contact,
          fullName: user.fullName,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        }
      : null,
  });
};

// Update profile name and phone number
export const profile = async (req, res) => {
  const user = req.user;
  const { firstName, lastName, contact } = req.body;
  if (!user) return res.status(401).json({ success: false, message: "Not authenticated" });

  const trimmedFirst = firstName ? firstName.trim() : "";
  const trimmedLast = lastName ? lastName.trim() : "";
  if (!trimmedFirst) return res.status(400).json({ success: false, message: "First name is required" });
  if (!/^[A-Za-z]+$/.test(trimmedFirst)) return res.status(400).json({ success: false, message: "First name should only contain letters" });
  if (trimmedFirst.length > 50) return res.status(400).json({ success: false, message: "name cannot be more than a 50 character" });
  if (trimmedLast && !/^[A-Za-z]+$/.test(trimmedLast)) return res.status(400).json({ success: false, message: "Last name should only contain letters" });
  if (trimmedLast.length > 50) return res.status(400).json({ success: false, message: "name cannot be more than a 50 character" });

  // Validate phone number if provided
  if (contact !== undefined) {
    const trimmedContact = contact.trim();
    // Only allow setting phone number if it's not already set
    if (user.contact && user.contact.trim() !== "") {
      return res.status(400).json({ success: false, message: "Phone number cannot be changed once set" });
    }
    // Validate phone number format (10 digits)
    if (trimmedContact && !/^\d{10}$/.test(trimmedContact)) {
      return res.status(400).json({ success: false, message: "Phone number must be 10 digits" });
    }
    user.contact = trimmedContact;
  }

  try {
    user.firstName = trimmedFirst;
    user.lastName = trimmedLast;
    user.fullName = `${user.firstName} ${user.lastName}`.trim();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        email: user.email,
        contact: user.contact,
        fullName: user.fullName,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
