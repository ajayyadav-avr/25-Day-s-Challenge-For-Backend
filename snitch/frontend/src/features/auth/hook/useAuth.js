import { setLoading, setUser } from "../state/auth.slice.js";
import { getMe, login, logout, register } from "../service/auth.api";
import { useDispatch } from "react-redux";
import { clearCart } from "../../cart/state/cart.slice.js";

export const useAuth = () => {
  const dispatch = useDispatch();

  async function handleRegister({
    email,
    contact,
    password,
    fullName,
    isSeller = false,
  }) {
    const data = await register({
      email,
      contact,
      password,
      fullName,
      isSeller,
    });

    dispatch(setUser(data.user));

    return data.user;
  }

  async function handleLogin({ email, password }) {
    const data = await login({ email, password });
    dispatch(setUser(data.user));
    return data.user;
  }

  async function handleLogout() {
    await logout();
    dispatch(setUser(null));
    dispatch(clearCart());
  }

  async function handleGetMe() {
    try {
      dispatch(setLoading(true));
      const data = await getMe();
      dispatch(setUser(data.user));
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch(setUser(null));
      } else {
        console.error("Unable to restore the current user session", err);
      }
    } finally {
      dispatch(setLoading(false));
    }
  }

  return { handleRegister, handleLogin, handleLogout, handleGetMe };
};
