import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";

const profileMenuItems = {
  "My Profile": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </>
  ),
  "My Orders": (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  "Help & Support": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 4.6 1.4c-.9 1.1-2.2 1.4-2.2 3" />
      <path d="M12 17h.01" />
    </>
  ),
};

const profileMenuPaths = {
  "My Profile": "/profile",
  "My Orders": "/orders",
  "Help & Support": "/help",
};

const guestMenuDescriptions = {
  "My Orders": "Login required",
  "Help & Support": "Available to everyone",
};

const Nav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { handleLogout } = useAuth();
  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart?.items);
  const cartItemCount = cartItems?.reduce(
    (total, item) => total + Number(item.quantity ?? 1),
    0,
  ) ?? 0;
  const searchTerm = new URLSearchParams(location.search).get("query") ?? "";
  const isHomePage =
    location.pathname === "/" &&
    !new URLSearchParams(location.search).has("search");
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [isHomeNavScrolled, setIsHomeNavScrolled] = useState(false);
  const [isThemeToggled, setIsThemeToggled] = useState(() => {
    if (typeof document === "undefined") return false;
    return (
      document.documentElement.classList.contains("dark") ||
      localStorage.getItem("snitch-theme") === "dark"
    );
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isThemeToggled);
    try {
      localStorage.setItem("snitch-theme", isThemeToggled ? "dark" : "light");
    } catch {
      // Ignore storage failures in restricted environments
    }
  }, [isThemeToggled]);
  const profileMenuRef = useRef(null);
  const accountMenuItems = user
    ? [
        "My Profile",
        "My Orders",
        "Help & Support",
      ]
    : ["My Orders", "Help & Support"];

  useEffect(() => {
    if (!isProfileMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
        profileMenuRef.current?.querySelector("button")?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  useEffect(() => {
    if (!isHomePage) return undefined;

    const updateScrollState = () => {
    setIsHomeNavScrolled(window.scrollY > 24);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [isHomePage]);

  const isOverHomeBanner = isHomePage && !isHomeNavScrolled;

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

  const handleLogoutClick = async () => {
    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await handleLogout();
      setIsProfileMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Unable to log out", error);
      setLogoutError(
        error.response?.data?.message || "Unable to log out. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const searchButton = (
    <button
      type="button"
      onClick={handleSearchClick}
      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-70"
      style={{ color: "var(--snitch-text)" }}
      aria-label={
        location.pathname === "/search"
          ? "Focus product search"
          : "Search products"
      }
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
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
        className="sticky top-0 z-50 flex items-center border-b px-4 py-2.5 sm:px-6 sm:py-3 lg:px-10 xl:px-14"
        style={{
          borderColor: "var(--snitch-border-soft)",
          backgroundColor: "var(--snitch-bg)",
          color: "var(--snitch-text-muted)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <button
          type="button"
          onClick={handleCheckout}
          className="inline-flex h-9 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:text-[#C9A96E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C9A96E] sm:h-10 xl:text-xs cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
            <path d="M20 12H9" />
          </svg>
          Checkout
        </button>
      </nav>
    );
  }

  if (location.pathname === "/search") {
    return (
      <nav
        className="sticky top-0 z-50 border-b px-4 py-2.5 sm:px-6 sm:py-3 lg:px-10 xl:px-14"
        style={{
          backgroundColor: "var(--snitch-bg)",
          borderColor: "var(--snitch-border-soft)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div
          className="flex h-9 w-full items-center gap-2.5 rounded-lg border px-3 sm:h-10 sm:px-3.5"
          style={{
            backgroundColor: "var(--snitch-surface)",
            borderColor: "var(--snitch-border)",
          }}
        >
          <button
            type="button"
            onClick={handleSearchBack}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-70 cursor-pointer"
            style={{ color: "var(--snitch-text-muted)" }}
            aria-label="Back"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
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
            className="min-w-0 flex-1 bg-transparent text-xs outline-none sm:text-sm"
            style={{ color: "var(--snitch-text)" }}
          />
          <button
            type="button"
            onClick={handleSearchClick}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-70"
            style={{ color: "var(--snitch-text-muted)" }}
            aria-label="Focus product search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </button>
        </div>
      </nav>
    );
  }

  const handleHomeClick = (event) => {
    event.preventDefault();
    if (location.pathname === "/") {
      if (location.hash || location.search) {
        navigate("/", { replace: true });
      }
      window.requestAnimationFrame(() =>
        window.scrollTo({ top: 0, behavior: "smooth" }),
      );
      return;
    }

    navigate("/");
  };

  return (
    <nav
      className="sticky top-0 z-50 border-b px-4 py-2.5 transition-colors duration-300 sm:px-6 sm:py-3 lg:px-10 xl:px-14"
      style={{
        borderColor: isOverHomeBanner ? "transparent" : "var(--snitch-border-soft)",
        backgroundColor: "var(--snitch-bg)",
        color: "var(--snitch-text-muted)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4"
      >
        <Link
          to="/"
          aria-label="Snitch home"
          onClick={handleHomeClick}
          className="justify-self-start inline-flex items-center transition-opacity hover:opacity-75"
        >
          <img
            src="/snitch-brand-mark.png"
            alt="Snitch logo mark"
            className="snitch-brand-mark h-9 w-9 object-contain sm:h-10 sm:w-10"
          />
        </Link>
        <Link
          to="/"
          aria-label="Snitch home"
          onClick={handleHomeClick}
          className="justify-self-center text-xl font-semibold leading-none tracking-[0.22em] text-[#1b1c1a] transition-opacity hover:opacity-75 sm:text-2xl"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          SNITCH
        </Link>
        <div className="flex min-w-0 items-center justify-self-end gap-4 sm:gap-5 lg:gap-6">
          <div className="hidden items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.14em] lg:flex xl:gap-5 xl:text-xs">
            <Link
              to="/#products"
              className="whitespace-nowrap transition-colors hover:text-[#C9A96E]"
            >
              Shop
            </Link>
            <Link
              to="/#categories"
              className="whitespace-nowrap transition-colors hover:text-[#C9A96E]"
            >
              Categories
            </Link>
            {user?.role === "seller" && (
              <Link
                to="/seller/dashboard"
                className="whitespace-nowrap transition-colors hover:text-[#C9A96E]"
              >
                Dashboard
              </Link>
            )}
          </div>
          <div
            className="flex items-center gap-3.5 sm:gap-4 lg:border-l lg:pl-5"
            style={{ borderColor: "var(--snitch-border-soft)" }}
          >
          {(!user || user.role === "buyer") && (
            <Link
              to="/wishlist"
              className="flex items-center hover:opacity-70 transition-opacity"
              style={{ color: "var(--snitch-text)" }}
              aria-label="Wishlist"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
              </svg>
            </Link>
          )}
          {searchButton}
          <Link
            to="/cart"
            className="relative flex items-center transition-opacity hover:opacity-70"
            style={{ color: "var(--snitch-text)" }}
            aria-label="Shopping cart"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {cartItemCount > 0 && (
              <span
                className="absolute -top-2 -right-2 flex items-center justify-center rounded-full text-white"
                style={{
                  backgroundColor: "#C9A96E",
                  width: "15px",
                  height: "15px",
                  fontSize: "9px",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 600,
                  letterSpacing: 0,
                }}
              >
                {cartItemCount > 9 ? "9+" : cartItemCount}
              </span>
            )}
          </Link>
          <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
            className="flex items-center hover:opacity-70 transition-opacity cursor-pointer"
            style={{ color: "var(--snitch-text)" }}
            aria-label="Profile"
            aria-haspopup="true"
            aria-expanded={isProfileMenuOpen}
            aria-controls="profile-menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </button>
          {isProfileMenuOpen && (
            <div
              id="profile-menu"
              className="absolute right-0 top-full z-[60] mt-3.5 w-[min(20rem,calc(100vw-2rem))] rounded-xl border p-4 shadow-2xl"
              style={{
                backgroundColor: "var(--snitch-surface)",
                borderColor: "var(--snitch-border-soft)",
                color: "var(--snitch-text)",
              }}
            >
              <div className="flex items-start gap-3.5 pb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mt-0.5 shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#7A6E63"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21a7 7 0 0 1 14 0" />
                </svg>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold normal-case tracking-normal text-[#1b1c1a]">
                    {user ? user.fullName : "Welcome!"}
                  </p>
                  <p className="truncate text-xs normal-case tracking-normal text-[#7A6E63]">
                    {user
                      ? user.email
                      : "Sign in to access your account"}
                  </p>
                </div>
              </div>
              {!user && (
                <div className="space-y-2.5 pb-4">
                  <Link
                    to="/login"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center rounded-full bg-[#1b1c1a] px-4 text-sm font-medium normal-case tracking-normal text-white transition-opacity hover:opacity-90 dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex min-h-10 items-center justify-center rounded-full border border-[#e4e2df] px-4 text-sm font-medium normal-case tracking-normal text-[#1b1c1a] transition-colors hover:border-[#C9A96E]"
                  >
                    Create Account
                  </Link>
                </div>
              )}
              {user?.role === "seller" && (
                <Link
                  to="/seller/dashboard"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="mb-4 flex min-h-10 items-center justify-center rounded-full bg-[#1b1c1a] px-4 text-sm font-medium normal-case tracking-normal text-white transition-opacity hover:opacity-90 dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                >
                  Seller Dashboard
                </Link>
              )}
              <div className="space-y-1 border-t border-[#e4e2df] pt-2.5">
                {accountMenuItems.map((item) => {
                  const row = (
                    <>
                      <span className="flex items-center gap-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#7A6E63"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          {profileMenuItems[item]}
                        </svg>
                        <span className="flex flex-col">
                          <span>{item}</span>
                          {!user && guestMenuDescriptions[item] && (
                            <span className="text-xs font-normal text-[#7A6E63]">
                              {guestMenuDescriptions[item]}
                            </span>
                          )}
                        </span>
                      </span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#7A6E63"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </>
                  );
                  const rowClassName =
                    "flex min-h-10 items-center justify-between gap-3 text-sm normal-case tracking-normal text-[#1b1c1a] transition-colors hover:text-[#C9A96E]";

                  return profileMenuPaths[item] ? (
                    <Link
                      key={item}
                      to={profileMenuPaths[item]}
                      onClick={() => setIsProfileMenuOpen(false)}
                      className={rowClassName}
                    >
                      {row}
                    </Link>
                  ) : (
                    <div key={item} className={rowClassName}>
                      {row}
                    </div>
                  );
                })}
              </div>
              {user && (
                <div className="mt-2.5 border-t border-[#e4e2df] pt-2.5">
                  {logoutError && (
                    <p className="mb-2 text-xs text-red-600" role="alert">
                      {logoutError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    disabled={isLoggingOut}
                    className="flex min-h-10 w-full items-center gap-3 text-sm normal-case tracking-normal text-[#a4473f] transition-opacity hover:opacity-75 disabled:cursor-wait disabled:opacity-60"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M10 17l5-5-5-5" />
                      <path d="M15 12H3" />
                      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                    </svg>
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          )}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isThemeToggled}
            aria-label="Toggle theme"
            onClick={() => setIsThemeToggled((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-300 cursor-pointer ${
              isThemeToggled
                ? "border-[#36332c] bg-[#1e1d19]"
                : "border-[#d0c5b5] bg-[#f5f3f0]"
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full transition-transform duration-300 ${
                isThemeToggled
                  ? "translate-x-[22px] bg-[#C9A96E] text-[#0b0b0a]"
                  : "translate-x-0 bg-[#1b1c1a] text-[#fbf9f6]"
              }`}
            >
              {isThemeToggled ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-2.5 w-2.5"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-2.5 w-2.5"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              )}
            </span>
          </button>
          </div>
        </div>
      </div>
      <div
        className="mt-2.5 flex items-center justify-center gap-6 border-t border-[#e4e2df] pt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] lg:hidden"
        style={{
          color: "var(--snitch-text-muted)",
          borderColor: isOverHomeBanner
            ? "transparent"
            : "var(--snitch-border-soft)",
        }}
      >
        <Link
          to="/#products"
          className="transition-colors hover:text-[#C9A96E]"
        >
          Shop
        </Link>
        <Link
          to="/#categories"
          className="transition-colors hover:text-[#C9A96E]"
        >
          Categories
        </Link>
        {user?.role === "seller" && (
          <Link
            to="/seller/dashboard"
            className="transition-colors hover:text-[#C9A96E]"
          >
            Dashboard
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Nav;
