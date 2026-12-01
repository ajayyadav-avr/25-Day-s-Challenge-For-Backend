import { setLoading, setUser } from "../state/auth.slice.js";
import { getMe, login, register } from "../service/auth.api";
import { useCallback } from "react";
import { useDispatch } from "react-redux";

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

  const handleGetMe = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const data = await getMe();
      dispatch(setUser(data.user));
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch(setUser(null));
      } else {
        console.error("Failed to get the current user", err);
      }
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  return { handleRegister, handleLogin, handleGetMe };
};
