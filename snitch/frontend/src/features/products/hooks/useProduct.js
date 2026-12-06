import { useCallback } from "react";
import {
  createProduct,
  getSellerProduct,
  getAllProducts,
  getProductById,
  addProductVariant,
} from "../services/product.api";
import { useDispatch } from "react-redux";
import { setSellerProducts, setProducts } from "../state/product.slice";

export const useProduct = () => {
  const dispatch = useDispatch();

  async function handleCreateProduct(formData) {
    const data = await createProduct(formData);
    return data.product;
  }

  const handleGetSellerProduct = useCallback(async () => {
    const data = await getSellerProduct();
    dispatch(setSellerProducts(data.products));
    return data.products;
  }, [dispatch]);

  const handleGetAllProducts = useCallback(async () => {
    const data = await getAllProducts();
    dispatch(setProducts(data.products));
  }, [dispatch]);

  const handleGetProductById = useCallback(async (productId) => {
    const data = await getProductById(productId);
    return data.product;
  }, []);

  async function handleAddProductVariant(productId, newProductVariant) {
    const data = await addProductVariant(productId, newProductVariant);
    return data;
  }

  return {
    handleCreateProduct,
    handleGetSellerProduct,
    handleGetAllProducts,
    handleGetProductById,
    handleAddProductVariant,
  };
};
