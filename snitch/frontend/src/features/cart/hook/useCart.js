import { addItem } from "../service/cart.api";
import { useDispatch } from "react-redux";
import { setCart } from "../state/cart.slice";

export const useCart = () => {
  const dispatch = useDispatch();

  async function handleAddItem({ productId, variantId }) {
    const data = await addItem({ productId, variantId });

    return data;
  }

  return { handleAddItem };
};
