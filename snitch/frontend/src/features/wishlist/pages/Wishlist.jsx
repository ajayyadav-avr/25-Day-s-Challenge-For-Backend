import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import Toast from "../../Shared/Components/Toast";
import { useCart } from "../../cart/hook/useCart";
import { isStockLimitError, SOLD_OUT_MESSAGE } from "../../cart/utils/stock";
import { removeWishlistProduct } from "../state/wishlist.slice";

const Wishlist = () => {
  const user = useSelector((state) => state.auth.user);
  const isAuthLoading = useSelector((state) => state.auth.loading);
  const cartItems = useSelector((state) => state.cart?.items ?? []);
  const wishlistProducts = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();
  const { handleAddItem, handleGetCart } = useCart();
  const [pendingCartKey, setPendingCartKey] = useState(null); // track one wishlist action
  const [cartError, setCartError] = useState("");
  const [toast, setToast] = useState(null);
  const [isCartReady, setIsCartReady] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [soldOutProductIds, setSoldOutProductIds] = useState(() => new Set());
  const toastSequence = useRef(0);
  const hasWishlistProducts = wishlistProducts.length > 0;
  const isCheckingStock =
    isAuthLoading || (user?.role === "buyer" && !isCartReady);

  const showToast = useCallback((message, variant = "success") => {
    setToast({ id: ++toastSequence.current, message, variant });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (isAuthLoading || user?.role !== "buyer") return undefined;

    let isActive = true;
    handleGetCart()
      .catch((error) => {
        console.error("Failed to load the cart from the wishlist", error);
      })
      .finally(() => {
        if (isActive) setIsCartReady(true);
      });

    return () => {
      isActive = false;
    };
  }, [handleGetCart, isAuthLoading, user?.role]);

  const getCartQuantity = (productId, variantId) =>
    Number(
      cartItems.find(
        (item) =>
          String(item.product?._id ?? item.product) === String(productId) &&
          String(item.variant) === String(variantId),
      )?.quantity ?? 0,
    );

  const cartActionKey = (productId, variantId) =>
    `${String(productId)}:${String(variantId)}`;

  const handleAddToCart = async (
    product,
    variant,
    currentQuantity,
    stock,
  ) => {
    setCartError("");
    if (!variant) {
      setCartError("This product is currently unavailable.");
      return;
    }
    if (
      soldOutProductIds.has(String(product._id)) ||
      (Number.isFinite(stock) && currentQuantity >= stock)
    ) {
      setSoldOutProductIds(
        (currentIds) => new Set(currentIds).add(String(product._id)),
      );
      showToast(SOLD_OUT_MESSAGE, "error");
      return;
    }

    const actionKey = cartActionKey(product._id, variant._id);
    setPendingCartKey(actionKey);
    try {
      await handleAddItem({ productId: product._id, variantId: variant._id });
      if (Number.isFinite(stock) && currentQuantity + 1 >= stock) {
        showToast(SOLD_OUT_MESSAGE, "error");
      } else {
        showToast("Cart updated successfully");
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setIsAuthPromptOpen(true);
        return;
      }
      if (isStockLimitError(error)) {
        setCartError("");
        setSoldOutProductIds(
          (currentIds) => new Set(currentIds).add(String(product._id)),
        );
        showToast(SOLD_OUT_MESSAGE, "error");
        return;
      }
      setCartError(
        error.response?.data?.message || "Unable to add this item to cart. Please try again.",
      );
    } finally {
      setPendingCartKey((current) => (current === actionKey ? null : current));
    }
  };

  return (
    <>
      {isAuthPromptOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1b1c1a]/50 px-4"
          onClick={() => setIsAuthPromptOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="wishlist-cart-auth-title"
            className="relative w-full max-w-md bg-[#fbf9f6] p-8 text-center shadow-2xl"
            style={{ fontFamily: "'Inter', sans-serif" }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAuthPromptOpen(false)}
              className="absolute right-4 top-4 text-2xl leading-none text-[#7A6E63] hover:text-[#1b1c1a]"
              aria-label="Close sign-up prompt"
              autoFocus
            >
              ×
            </button>
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#C9A96E]">
              Sign-up required
            </p>
            <h2 id="wishlist-cart-auth-title" className="mb-2.5 text-xl font-semibold text-[#1b1c1a] sm:text-2xl">
              Sign up to continue
            </h2>
            <p className="mb-6 text-xs leading-relaxed text-[#7A6E63] sm:text-sm">
              Please sign up to add products to your cart.
            </p>
            <Link
              to="/register"
              className="inline-flex bg-[#1b1c1a] px-5 py-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E]"
            >
              Sign up
            </Link>
          </div>
        </div>
      )}
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
        variant={toast?.variant}
      />
      <main
        className={`flex min-h-[calc(100vh-4rem)] w-full flex-col overflow-x-hidden px-4 py-8 text-[#1b1c1a] dark:text-[#f5f2eb] selection:bg-[#C9A96E]/30 sm:px-6 lg:px-10 xl:px-14 ${
          hasWishlistProducts
            ? "items-stretch justify-start text-left"
            : "items-center justify-center text-center"
        }`}
        style={{
          backgroundColor: "var(--snitch-bg)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {hasWishlistProducts ? (
          <div className="w-full">
            <header className="mb-6 flex flex-col gap-1.5 border-b border-[#e4e2df] dark:border-[#36332c] pb-4 sm:flex-row sm:items-end sm:justify-between">
              <h1
                className="text-xl font-semibold sm:text-2xl"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Your Wishlist
              </h1>
              <p className="text-xs text-[#7A6E63] dark:text-[#a39b8e] sm:text-sm">
                {wishlistProducts.length}{" "}
                {wishlistProducts.length === 1 ? "piece" : "pieces"}
              </p>
            </header>

            {cartError && (
              <p className="mb-4 text-xs sm:text-sm text-red-700" role="alert">
                {cartError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
              {wishlistProducts.map((product) => {
                const imageUrl =
                  product.images?.[0]?.url ?? "/snitch_editorial_warm.jpg";
                const cartItem = cartItems.find(
                  (item) =>
                    String(item.product?._id ?? item.product) ===
                    String(product._id),
                );
                const variant =
                  product.variants?.find(
                    (item) => String(item._id) === String(cartItem?.variant),
                  ) ??
                  product.variants?.find((item) => Number(item.stock) > 0) ??
                  product.variants?.[0];
                const currentQuantity = getCartQuantity(
                  product._id,
                  variant?._id,
                );
                const stock =
                  variant?.stock == null ? Number.NaN : Number(variant.stock);
                const isUnavailable = !variant;
                const isSoldOut =
                  soldOutProductIds.has(String(product._id)) ||
                  (Number.isFinite(stock) &&
                    (stock <= 0 || currentQuantity >= stock));
                const actionKey = cartActionKey(product._id, variant?._id);
                const isPending = pendingCartKey === actionKey;

                return (
                  <article
                    key={product._id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#d0c5b5] dark:border-[#36332c] bg-[#fbf9f6] dark:bg-[#151513] transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#f5f3f0] dark:bg-[#1e1d19]">
                      <Link
                        to={`/product/${product._id}`}
                        aria-label={`View ${product.title}`}
                      >
                        <img
                          src={imageUrl}
                          alt={product.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(removeWishlistProduct(product._id))
                        }
                        aria-label={`Remove ${product.title} from wishlist`}
                        className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#d0c5b5] dark:border-[#36332c] bg-[#fbf9f6] dark:bg-[#151513]/95 text-[#C9A96E] transition-colors hover:border-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:hover:text-[#fbf9f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E] sm:h-9 sm:w-9"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-4 w-4"
                        >
                          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                      <Link
                        to={`/product/${product._id}`}
                        className="mb-1 line-clamp-2 min-h-[2.35rem] text-xs font-medium leading-snug text-[#1b1c1a] dark:text-[#f5f2eb] transition-colors hover:text-[#C9A96E] sm:text-[13px]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {product.title}
                      </Link>
                      <p className="mb-2.5 text-xs font-semibold tracking-[0.06em] text-[#1b1c1a] dark:text-[#f5f2eb] sm:text-[13px]">
                        {product.price?.currency ?? "INR"}{" "}
                        {product.price?.amount?.toLocaleString?.() ?? ""}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleAddToCart(
                            product,
                            variant,
                            currentQuantity,
                            stock,
                          )
                        }
                        disabled={isUnavailable || isCheckingStock || isPending}
                        className={`mt-auto h-8 w-full rounded-lg px-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:bg-[#d0c5b5] disabled:text-[#7A6E63] sm:h-9 ${
                          isSoldOut
                            ? "cursor-pointer bg-[#d0c5b5] text-[#7A6E63] hover:bg-[#d0c5b5]"
                            : "bg-[#1b1c1a] dark:bg-[#1e1d19] text-[#fbf9f6] dark:text-[#f5f2eb] hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:hover:bg-[#C9A96E] dark:hover:text-[#0b0b0a] cursor-pointer"
                        }`}
                      >
                        {isCheckingStock
                          ? "Checking Stock..."
                          : isPending
                            ? "Adding..."
                            : isUnavailable
                              ? "Unavailable"
                              : isSoldOut
                                ? "Sold Out"
                                : "Add to Cart"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mb-4"
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C9A96E"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
            <h1
              className="text-xl font-semibold sm:text-2xl"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {user ? "Your wishlist" : "Save your favorites"}
            </h1>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#7A6E63] dark:text-[#a39b8e] sm:text-sm">
              {user
                ? "Your favorite pieces will appear here. Browse the collection to find something you love."
                : "Sign in to save products to your wishlist. You can keep browsing the collection without an account."}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
              {!user && (
                <Link
                  to="/login"
                  className="flex min-h-10 items-center justify-center rounded-full border border-[#d0c5b5] dark:border-[#36332c] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#1b1c1a] dark:text-[#f5f2eb] transition-colors hover:border-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#1b1c1a]"
                >
                  Sign In to Save Products
                </Link>
              )}
              <Link
                to="/"
                className="flex min-h-10 items-center justify-center rounded-full bg-[#1b1c1a] dark:bg-[#f5f2eb] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#fbf9f6] dark:text-[#0b0b0a] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a]"
              >
                Browse Products
              </Link>
            </div>
            {!user && (
              <p className="mt-4 text-xs text-[#7A6E63] dark:text-[#a39b8e]">
                New here?{" "}
                <Link
                  to="/register"
                  className="font-medium text-[#1b1c1a] dark:text-[#f5f2eb] transition-colors hover:text-[#C9A96E]"
                >
                  Create an account
                </Link>
              </p>
            )}
          </>
        )}
      </main>
    </>
  );
};

export default Wishlist;
