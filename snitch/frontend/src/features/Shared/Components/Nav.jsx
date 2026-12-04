import { useSelector } from "react-redux";
import { useLocation, useNavigate, Link } from "react-router";

const Nav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart?.items);
  const searchTerm = new URLSearchParams(location.search).get("query") ?? "";

  const handleCheckout = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const handleSearchBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }

    const previousPage = location.state?.from;
    if (previousPage?.pathname) {
      navigate(
        `${previousPage.pathname}${previousPage.search ?? ""}${previousPage.hash ?? ""}`,
      );
      return;
    }

    navigate("/");
  };

  const handleSearchClick = () => {
    if (location.pathname === "/search") {
      document.getElementById("search-products-input")?.focus();
      return;
    }

    navigate("/search", { state: { from: location } });
  };

  const handleSearchChange = (event) => {
    const nextQuery = event.target.value;
    navigate(
      nextQuery
        ? `/search?query=${encodeURIComponent(nextQuery)}`
        : "/search",
      {
        replace: true,
        state: location.state,
      },
    );
  };

  const searchButton = (
    <button
      type="button"
      onClick={handleSearchClick}
      className="flex items-center hover:opacity-70 transition-opacity"
      style={{ color: "#1b1c1a" }}
      aria-label={
        location.pathname === "/search"
          ? "Focus product search"
          : "Search products"
      }
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
    </button>
  );

  if (location.pathname === "/cart") {
    return (
      <nav
        className="px-8 lg:px-16 xl:px-24 pt-10 pb-6 flex items-center border-b"
        style={{ borderColor: "#e4e2df" }}
      >
        <button
          type="button"
          onClick={handleCheckout}
          className="text-[10px] uppercase tracking-[0.2em] font-medium transition-colors hover:text-[#C9A96E]"
          style={{ color: "#7A6E63" }}
        >
          Checkout
        </button>
      </nav>
    );
  }

  if (location.pathname === "/search") {
    return (
      <nav
        className="sticky top-0 z-50 px-8 lg:px-16 xl:px-24 py-6"
        style={{ backgroundColor: "#fbf9f6" }}
      >
        <div
          className="flex items-center gap-5 w-full min-h-[72px] px-5 rounded-xl border-2"
          style={{ backgroundColor: "#ffffff", borderColor: "#17346b" }}
        >
          <button
            type="button"
            onClick={handleSearchBack}
            className="flex items-center justify-center shrink-0"
            style={{ color: "#686868" }}
            aria-label="Back"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
              <path d="M20 12H9" />
            </svg>
          </button>
          <input
            id="search-products-input"
            type="search"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search for products"
            aria-label="Search products"
            autoFocus
            className="min-w-0 flex-1 bg-transparent text-lg outline-none"
            style={{ color: "#555555" }}
          />
          {searchButton}
        </div>
      </nav>
    );
  }

  return (
    <nav
      className="sticky top-0 z-50 relative px-8 lg:px-16 xl:px-24 pt-10 pb-6 flex items-center justify-between border-b"
      style={{ borderColor: "#e4e2df", backgroundColor: "#fbf9f6" }}
    >
      <Link
        to="/"
        className="text-sm font-medium tracking-[0.35em] uppercase hover:opacity-80 transition-opacity"
        style={{ fontFamily: "'Cormorant Garamond', serif", color: "#C9A96E" }}
      >
        Snitch.
      </Link>
      <div
        className="flex gap-6 items-center text-[10px] uppercase tracking-[0.2em] font-medium"
        style={{ color: "#7A6E63" }}
      >
        {searchButton}
        {user ? (
          <>
            <span style={{ color: "#1b1c1a" }}>{user.fullName}</span>
            {user.role === "seller" && (
              <Link
                to="/seller/dashboard"
                className="transition-colors hover:text-[#C9A96E]"
              >
                Seller Dashboard
              </Link>
            )}
            <Link
              to="/cart"
              className="relative flex items-center hover:opacity-70 transition-opacity"
              style={{ color: "#1b1c1a" }}
              aria-label="Shopping cart"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {cartItems?.length > 0 && (
                <span
                  className="absolute -top-2 -right-2 flex items-center justify-center rounded-full text-white"
                  style={{
                    backgroundColor: "#C9A96E",
                    width: "16px",
                    height: "16px",
                    fontSize: "9px",
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    letterSpacing: 0,
                  }}
                >
                  {cartItems.length > 9 ? "9+" : cartItems.length}
                </span>
              )}
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="transition-colors hover:text-[#C9A96E]"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="transition-colors hover:text-[#C9A96E]"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Nav;
