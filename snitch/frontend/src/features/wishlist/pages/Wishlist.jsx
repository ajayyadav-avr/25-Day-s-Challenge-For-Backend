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
  const [pendingProductId, setPendingProductId] = useState(null);
  const [cartError, setCartError] = useState("");
  const [toast, setToast] = useState(null);
  const [isCartReady, setIsCartReady] = useState(false);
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

    setCartError("");
    setPendingProductId(product._id);
    try {
      await handleAddItem({
        productId: product._id,
        variantId: variant._id,
      });
      if (Number.isFinite(stock) && currentQuantity + 1 >= stock) {
        showToast(SOLD_OUT_MESSAGE, "error");
      } else {
        showToast("Cart updated successfully");
      }
    } catch (error) {
      if (isStockLimitError(error)) {
        setCartError("");
        setSoldOutProductIds(
          (currentIds) => new Set(currentIds).add(String(product._id)),
        );
        showToast(SOLD_OUT_MESSAGE, "error");
        return;
      }

      console.error("Failed to add a wishlist product to the cart", error);
      setCartError(
        error.response?.data?.message ||
          "Unable to add this item to cart. Please try again.",
      );
    } finally {
      setPendingProductId(null);
    }
  };

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
        variant={toast?.variant}
      />
      <main
        className={`relative left-1/2 flex min-h-[calc(100vh-8rem)] w-screen -translate-x-1/2 flex-col px-6 py-12 text-[#1b1c1a] dark:text-[#f5f2eb] selection:bg-[#C9A96E]/30 sm:px-8 lg:min-h-[calc(100vh-5.5rem)] ${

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
          <div className="mx-auto w-full max-w-7xl">
            <header className="mb-8 flex flex-col gap-2 border-b border-[#e4e2df] dark:border-[#36332c] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <h1
                className="text-3xl font-medium sm:text-4xl"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Your Wishlist
              </h1>
              <p className="text-sm text-[#7A6E63] dark:text-[#a39b8e]">
                {wishlistProducts.length}{" "}
                {wishlistProducts.length === 1 ? "piece" : "pieces"}
              </p>
            </header>

            {cartError && (
              <p className="mb-5 text-sm text-red-700" role="alert">
                {cartError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {wishlistProducts.map((product) => {
                const imageUrl =
                  product.images?.[0]?.url ?? "/snitch_editorial_warm.png";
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
                const isPending = pendingProductId === product._id;

                return (
                  <article
                    key={product._id}
                    className="group flex flex-col overflow-hidden border border-[#d0c5b5] dark:border-[#36332c] bg-[#fbf9f6] dark:bg-[#151513]"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#f5f3f0] dark:bg-[#1e1d19]">
                      <Link
                        to={`/product/${product._id}`}
                        aria-label={`View ${product.title}`}
                      >
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(removeWishlistProduct(product._id))
                        }
                        aria-label={`Remove ${product.title} from wishlist`}
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#d0c5b5] dark:border-[#36332c] bg-[#fbf9f6] dark:bg-[#151513]/95 text-[#C9A96E] transition-colors hover:border-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:hover:text-[#fbf9f6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A96E]"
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
                          className="h-5 w-5"
                        >
                          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <Link
                        to={`/product/${product._id}`}
                        className="mb-2 line-clamp-2 min-h-12 text-lg leading-snug text-[#1b1c1a] dark:text-[#f5f2eb] transition-colors hover:text-[#C9A96E]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {product.title}
                      </Link>
                      <p className="mb-4 text-sm font-medium text-[#7A6E63] dark:text-[#a39b8e]">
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
                        disabled={
                          isUnavailable ||
                          isCheckingStock ||
                          pendingProductId !== null
                        }
                        className={`mt-auto min-h-11 w-full px-4 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:bg-[#d0c5b5] disabled:text-[#7A6E63] dark:text-[#a39b8e] ${
                          isSoldOut
                            ? "cursor-pointer bg-[#d0c5b5] text-[#7A6E63] dark:text-[#a39b8e] hover:bg-[#d0c5b5] hover:text-[#7A6E63] dark:text-[#a39b8e]"
                            : "bg-[#1b1c1a] dark:bg-[#1e1d19] text-[#fbf9f6] dark:text-[#f5f2eb] hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:hover:bg-[#C9A96E] dark:hover:text-[#0b0b0a]"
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
              className="mb-6"
              width="48"
              height="48"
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
              className="text-2xl font-medium sm:text-3xl"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {user ? "Your wishlist" : "Save your favorites"}
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#7A6E63] dark:text-[#a39b8e] sm:text-base">
              {user
                ? "Your favorite pieces will appear here. Browse the collection to find something you love."
                : "Sign in to save products to your wishlist. You can keep browsing the collection without an account."}
            </p>
            <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
              {!user && (
                <Link
                  to="/login"
                  className="flex min-h-14 min-w-56 items-center justify-center border border-[#d0c5b5] dark:border-[#36332c] px-8 py-4 text-[11px] font-medium uppercase tracking-[0.25em] text-[#1b1c1a] dark:text-[#f5f2eb] transition-colors hover:border-[#C9A96E] hover:bg-[#C9A96E]"
                >
                  Sign In to Save Products
                </Link>
              )}
              <Link
                to="/"
                className="flex min-h-14 min-w-56 items-center justify-center bg-[#1b1c1a] dark:bg-[#f5f2eb] px-8 py-4 text-[11px] font-medium uppercase tracking-[0.25em] text-[#fbf9f6] dark:text-[#0b0b0a] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:text-[#0b0b0a]"
              >
                Browse Products
              </Link>
            </div>
            {!user && (
              <p className="mt-5 text-sm text-[#7A6E63] dark:text-[#a39b8e]">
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
