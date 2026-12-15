import productModel from "../models/product.model.js";

// Get stock for a specific product variant
export const stockOfVariant = async (productId, variantId) => {
  const product = await productModel.findOne({
    _id: productId,
    "variants._id": variantId,
  });
  return product.variants.find((variant) => variant._id.toString() === variantId).stock;
};
