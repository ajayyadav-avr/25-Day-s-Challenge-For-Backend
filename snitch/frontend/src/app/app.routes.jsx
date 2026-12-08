import { createBrowserRouter } from "react-router";
import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import CreateProduct from "../features/products/pages/CreateProduct";
import Dashboard from "../features/products/pages/Dashboard";
import Protected from "../features/auth/components/Protected";
import Home from "../features/products/pages/Home";
import ProductDetail from "../features/products/pages/ProductDetail";
import SearchResults from "../features/products/pages/SearchResults";
import SellerProductDetails from "../features/products/pages/SellerProductDetails";
import Cart from "../features/cart/pages/Cart";
import Orders from "../features/orders/pages/Orders";
import Help from "../features/help/pages/Help";
import Wishlist from "../features/wishlist/pages/Wishlist";
import AppLayout from "./AppLayout";
import OrderSuccess from "../features/cart/pages/OrderSuccess";
import Profile from "../features/profile/pages/Profile";
import AddressBook from "../features/address/pages/AddressBook";

export const routes = createBrowserRouter([
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/product/:productId",
        element: <ProductDetail />,
      },
      {
        path: "/search",
        element: <SearchResults />,
      },
      {
        path: "/cart",
        element: <Protected roles={["buyer", "seller"]}> <Cart /> </Protected>,
      },
      {
        path: "/order-success",
        element: <OrderSuccess />,
      },
      {
        path: "/orders",
        element: <Orders />,
      },
      {
        path: "/profile",
        element: (
          <Protected roles={["buyer", "seller"]}>
            <Profile />
          </Protected>
        ),
      },
      {
        path: "/address",
        element: (
          <Protected roles={["buyer", "seller"]}>
            <AddressBook />
          </Protected>
        ),
      },
      {
        path: "/help",
        element: <Help />,
      },
      {
        path: "/wishlist",
        element: <Wishlist />,
      },
      {
        path: "/seller",
        children: [
          {
            path: "/seller/create-product",

            element: <Protected role="seller">
                <CreateProduct />
              </Protected>
          },
          {
            path: "/seller/dashboard",
            element: <Protected role="seller">
                <Dashboard />
              </Protected>
          },
          {
            path: "/seller/product/:productId",
            element: <Protected role="seller">
                <SellerProductDetails />
              </Protected>
          },
        ],
      },
    ],
  },
]);
