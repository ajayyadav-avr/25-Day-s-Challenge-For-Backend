import addressModel from "../models/address.model.js";

const MAX_ADDRESSES = 5;

export const addAddress = async (req, res) => {
  const { fullName, address, contact, pincode, city, state } = req.body;

  const addressCount = await addressModel.countDocuments({
    user: req.user._id,
  });

  if (addressCount >= MAX_ADDRESSES) {
    return res.status(400).json({
      message: `You can save up to ${MAX_ADDRESSES} addresses only`,
      success: false,
    });
  }

  const newAddress = await addressModel.create({
    user: req.user._id,
    fullName,
    address,
    contact: req.user.contact || contact || "",
    pincode,
    city,
    state,
  });

  return res.status(201).json({
    message: "Address added successfully",
    success: true,
    address: newAddress,
  });
};

export const getAddresses = async (req, res) => {
  const addresses = await addressModel
    .find({ user: req.user._id })
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    addresses,
  });
};
