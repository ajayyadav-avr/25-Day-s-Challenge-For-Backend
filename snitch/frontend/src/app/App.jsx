import "./App.css";
import { RouterProvider } from "react-router";
import { routes } from "./app.routes";
import { useAuth } from "../features/auth/hook/useAuth";
import { useEffect } from "react";

function App() {
  const { handleGetMe } = useAuth();

  // Restore auth session on app load
  useEffect(() => {
    handleGetMe();
  }, [handleGetMe]);

  return <RouterProvider router={routes} />;
}

export default App;
