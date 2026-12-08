import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useCart } from "../hook/useCart";
import { Link, useLocation, useNavigate } from "react-router";
import Toast from "../../Shared/Components/Toast";
import { isStockLimitError, SOLD_OUT_MESSAGE } from "../utils/stock";
import { useRazorpay } from "react-razorpay";

/* ─── Inline styles & tokens matching the "Avenue Montaigne" design system ─── */
const tokens = {
  surface: "#fbf9f6",
  surfaceLow: "#f5f3f0",
  surfaceLowest: "#ffffff",
  surfaceHigh: "#eae8e5",
  surfaceHighest: "#e4e2df",
  onSurface: "#1b1c1a",
  onSurfaceVariant: "#4d463a",
  secondary: "#7A6E63",
  muted: "#B5ADA3",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
};

const Cart = () => {
  const cart = useSelector((state) => state.cart);
  const {
    handleGetCart,
    handleIncrementCartItem,
    handleDecrementCartItem,
    handleRemoveCartItem,
    handleCreateCartOrder,
    handleVerifyCartOrder
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const { error, isLoading, Razorpay } = useRazorpay();
  const user = useSelector((state) => state.user);

  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [cartActionError, setCartActionError] = useState("");
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);

  const showToast = useCallback((message, variant = "success") => {
    setToast({ id: ++toastSequence.current, message, variant });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    handleGetCart();
  }, []);

  useEffect(() => {
    if (!location.state?.toastMessage) return;

    showToast(location.state.toastMessage);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, showToast]);

  /* ─── Helpers ─── */
  const getVariantDetails = (product, variantId) => {
    if (!product?.variants || !variantId) return null;
    return product.variants;
  };

  const getDisplayImage = (product, variant) => {
    if (variant?.images?.length) return variant.images[0].url;
    if (product?.images?.length) return product.images[0].url;
    return null;
  };

  const formatCurrency = (amount, currency = "INR") =>
    `${currency} ${Number(amount).toLocaleString("en-IN")}`;

  const handleRemove = async ({ productId, variantId }) => {
    setCartActionError("");
    try {
      await handleRemoveCartItem({ productId, variantId });
    } catch (error) {
      setCartActionError(
        error.response?.data?.message ||
          "Unable to remove this item. Please try again.",
      );
    }
  };

  const handleQuantityChange = async (
    updateQuantity,
    item,
    { isIncrement = false, quantity, stock } = {},
  ) => {
    setCartActionError("");
    const stockLimit = Number(stock);
    if (isIncrement && Number.isFinite(stockLimit) && quantity >= stockLimit) {
      showToast(SOLD_OUT_MESSAGE, "error");
      return;
    }

    try {
      await updateQuantity(item);
      if (
        isIncrement &&
        Number.isFinite(stockLimit) &&
        quantity + 1 >= stockLimit
      ) {
        showToast(SOLD_OUT_MESSAGE, "error");
      } else {
        showToast("Cart updated successfully");
      }
    } catch (error) {
      if (isStockLimitError(error)) {
        showToast(SOLD_OUT_MESSAGE, "error");
        return;
      }

      setCartActionError(
        error.response?.data?.message ||
          "Unable to update this item. Please try again.",
      );
    }
  };

  async function handleCheckout() {
    const order = await handleCreateCartOrder();
    console.log(order);

    const options = {
      key: "rzp_test_U9KPOgzgtj2Bwa",
      amount: order.amount, // Amount in paise
      currency: order.currency,
      name: "Snitch",
      description: "Test Transaction",
      order_id: order.id, // Generate order_id on server
      handler: async (response) => {
        const isValid = await handleVerifyCartOrder(response);

        if (isValid) {
          navigate(`/order-success?order_id=${response?.razorpay_order_id}`);
        }
      },
      prefill: {
        name: user?.fullname,
        email: user?.email,
        contact: user?.contact,
      },
      theme: {
        color: tokens.primary,
      },
    };

    const razorpayInstance = new Razorpay(options);
    razorpayInstance.open();
  }

  /* ─── Empty state ─── */
  if (!cart?.items?.length) {
    return (
      <>
        <Toast
          key={toast?.id}
          message={toast?.message}
          onDismiss={dismissToast}
          variant={toast?.variant}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <div
          className="min-h-screen flex flex-col"
          style={{
            backgroundColor: "var(--snitch-bg)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 pb-24 text-center">
            <h1 className="text-4xl font-light leading-tight text-[#1b1c1a] md:text-5xl">
              Nothing in the bag. Yet.
            </h1>
            <p
              className="w-full max-w-none whitespace-normal text-sm leading-relaxed text-[#7A6E63] sm:text-base lg:whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Your next favourite fit is waiting to be discovered. Explore the
              latest drops and find your style.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-3 bg-[#1b1c1a] px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fbf9f6] transition-all duration-300 hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E]"
            >
              <span>Explore the Collection</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
        variant={toast?.variant}
      />
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      <div
        className="flex min-h-[calc(100vh-5.5rem)] flex-col selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "var(--snitch-bg)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <main className="w-full flex-1">
          <section className="w-full border-y border-[#e4e2df] bg-[#fbf9f6] px-4 py-6 sm:px-8 sm:py-8 lg:px-16 xl:px-24">
            <h1
              className="mb-6 text-3xl font-semibold text-[#1b1c1a] sm:text-4xl"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Shopping Cart
            </h1>

            <div className="grid items-start gap-8 lg:gap-12 xl:gap-16 lg:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.8fr)]">
              <section className="min-w-0" aria-label="Cart items">
                {cartActionError && (
                  <p className="mb-4 text-sm text-red-600" role="alert">
                    {cartActionError}
                  </p>
                )}

                <div className="mb-2 hidden grid-cols-[minmax(0,1fr)_144px_132px_48px] gap-4 border-b-2 border-[#1b1c1a] pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#1b1c1a] dark:border-[#f5f2eb] md:grid">
                  <span>Product</span>
                  <span className="text-center">Quantity</span>
                  <span className="text-right">Total</span>
                  <span className="text-center">Action</span>
                </div>

                <div className="divide-y divide-[#d0c5b5]">
                  {cart.items.map((item) => {
                    const {
                      product,
                      variant: variantId,
                      price,
                      product: { _id },
                    } = item;
                    const cartItemId = item._id;
                    const variantDetail = getVariantDetails(product, variantId);
                    const imageUrl = getDisplayImage(product, variantDetail);
                    const displayPrice =
                      price ?? variantDetail?.price ?? product?.price;
                    const qty = item.quantity ?? 1;
                    const attributes = variantDetail?.attributes ?? {};
                    const stock = variantDetail?.stock;
                    const variantPrice = variantDetail?.price;
                    const unitPrice =
                      variantPrice?.amount ?? displayPrice?.amount;
                    const lineTotal =
                      unitPrice == null
                        ? null
                        : Number(unitPrice) * Number(qty);
                    const currency =
                      variantPrice?.currency ??
                      displayPrice?.currency ??
                      cart.currency ??
                      "INR";

                    return (
                      <div
                        key={cartItemId}
                        className="grid grid-cols-2 gap-x-4 gap-y-3 py-5 md:grid-cols-[minmax(0,1fr)_144px_132px_48px] md:items-center md:gap-4"
                      >
                        <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
                          <Link
                            to={`/product/${_id}`}
                            aria-label={`View ${product?.title ?? "product"}`}
                            className="block h-16 w-16 flex-none overflow-hidden rounded-lg bg-[#f5f3f0] transition-opacity hover:opacity-85 sm:h-20 sm:w-20"
                          >
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product?.title ?? ""}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full bg-[#eae8e5]" />
                            )}
                          </Link>
                          <div className="min-w-0">
                            <h2 className="text-base font-medium leading-snug text-[#1b1c1a] sm:text-lg">
                              {product?.title}
                            </h2>
                            {Object.keys(attributes).length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-[#7A6E63]">
                                {Object.entries(attributes).map(
                                  ([key, value]) => (
                                    <span key={key}>
                                      {key}: {value}
                                    </span>
                                  ),
                                )}
                              </div>
                            )}
                            {stock !== undefined && (
                              <p className="mt-1 text-xs text-[#7A6E63]">
                                {stock > 0
                                  ? `${stock} in stock`
                                  : "Out of stock"}
                              </p>
                            )}
                            {displayPrice?.amount != null &&
                              variantPrice?.amount != null &&
                              Number(displayPrice.amount) !==
                                Number(variantPrice.amount) && (
                                <p
                                  className={`mt-1 text-xs ${
                                    Number(displayPrice.amount) >
                                    Number(variantPrice.amount)
                                      ? "text-green-800"
                                      : "text-red-600"
                                  }`}
                                >
                                  {Number(displayPrice.amount) >
                                  Number(variantPrice.amount)
                                    ? `Price reduced to ${formatCurrency(variantPrice.amount, variantPrice.currency)}.`
                                    : `Price increased by ${formatCurrency(Number(variantPrice.amount) - Number(displayPrice.amount), variantPrice.currency)}.`}
                                </p>
                              )}
                          </div>
                        </div>

                        <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
                          <div className="flex items-center gap-2 md:justify-center">
                            <span className="text-sm text-[#7A6E63] md:hidden">
                              Qty
                            </span>
                            <div className="inline-flex items-center rounded-full border border-[#d0c5b5] px-1">
                              <button
                                id={`qty-dec-${cartItemId}`}
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    handleDecrementCartItem,
                                    {
                                      productId: _id,
                                      variantId,
                                    },
                                  )
                                }
                                disabled={qty <= 1}
                                className="flex h-8 w-8 items-center justify-center text-base text-[#1b1c1a] transition-colors hover:text-[#C9A96E] disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Decrease ${product?.title} quantity`}
                              >
                                −
                              </button>
                              <span
                                className="min-w-8 text-center text-sm font-medium text-[#1b1c1a]"
                                aria-live="polite"
                              >
                                {qty}
                              </span>
                              <button
                                id={`qty-inc-${cartItemId}`}
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    handleIncrementCartItem,
                                    {
                                      productId: _id,
                                      variantId,
                                    },
                                    { isIncrement: true, quantity: qty, stock },
                                  )
                                }
                                className="flex h-8 w-8 items-center justify-center text-base text-[#1b1c1a] transition-colors hover:text-[#C9A96E]"
                                aria-label={`Increase ${product?.title} quantity`}
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 md:justify-end">
                            <span className="text-sm text-[#7A6E63] md:hidden">
                              Total
                            </span>
                            <span className="text-base font-semibold text-[#1b1c1a]">
                              {lineTotal == null
                                ? "—"
                                : formatCurrency(lineTotal, currency)}
                            </span>
                          </div>

                          <button
                            id={`remove-${cartItemId}`}
                            type="button"
                            onClick={() =>
                              handleRemove({ productId: _id, variantId })
                            }
                            className="flex h-10 w-10 items-center justify-center text-[#7A6E63] transition-colors hover:text-[#a4473f]"
                            aria-label={`Remove ${product?.title} from cart`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="m19 6-1 14H6L5 6" />
                              <path d="M10 11v5m4-5v5" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <aside className="w-full lg:sticky lg:top-28">
                <div className="rounded-2xl border-2 border-[#1b1c1a] bg-[#fbf9f6] p-5 dark:border-[#f5f2eb]/70 dark:bg-[#151513] sm:p-6">
                  <h2
                    className="mb-5 text-2xl font-semibold text-[#1b1c1a]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Order Summary
                  </h2>

                  <div className="space-y-4 border-y-2 border-[#d0c5b5] py-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-[#7A6E63]">Subtotal</span>
                      <span className="text-sm font-medium text-[#1b1c1a]">
                        {formatCurrency(
                          cart.totalPrice,
                          cart.currency || "INR",
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-[#7A6E63]">Shipping</span>
                      <span className="text-right text-xs font-medium text-[#7A6E63]">
                        {cart.totalPrice >= 15000
                          ? "Complimentary"
                          : "Complimentary over INR 15,000"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-[#7A6E63]">
                        Duties &amp; Taxes
                      </span>
                      <span className="text-xs text-[#7A6E63]">Included</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-5">
                    <span className="font-medium text-[#1b1c1a]">Total</span>
                    <span className="text-lg font-semibold text-[#1b1c1a]">
                      {formatCurrency(cart.totalPrice, cart.currency || "INR")}
                    </span>
                  </div>

                  {checkoutMessage && (
                    <p
                      className="mb-3 text-center text-xs text-[#7A6E63]"
                      role="status"
                    >
                      {checkoutMessage}
                    </p>
                  )}
                  <button
                    id="proceed-checkout"
                    type="button"
                    className="mb-3 w-full rounded-full bg-[#1b1c1a] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] cursor-pointer"
                    onClick={handleCheckout}
                  >
                    Checkout Now
                  </button>
                  <button
                    id="continue-shopping"
                    type="button"
                    className="w-full rounded-full border border-[#d0c5b5] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1b1c1a] transition-colors hover:border-[#C9A96E] cursor-pointer"
                    onClick={() => navigate("/")}
                  >
                    Continue Shopping
                  </button>
                  <p className="mt-5 text-center text-xs leading-relaxed text-[#7A6E63]">
                    Free returns within 14 days · Authenticity guaranteed
                  </p>
                </div>
              </aside>
            </div>
          </section>
        </main>

        <footer className="sticky bottom-0 z-30 mt-auto w-full border-t border-[#e4e2df] bg-[#fbf9f6]">
          <div className="mx-auto grid w-full grid-cols-1 gap-5 px-4 py-6 text-[#1b1c1a] sm:grid-cols-3 sm:gap-8 sm:px-8 lg:px-16 xl:px-24">
            <div>
              <h2
                className="mb-2 text-lg font-semibold text-[#C9A96E]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Shipping
              </h2>
              <p className="text-sm text-[#7A6E63]">
                Complimentary over INR 15,000
              </p>
            </div>
            <div>
              <h2
                className="mb-2 text-lg font-semibold text-[#C9A96E]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Returns
              </h2>
              <p className="text-sm text-[#7A6E63]">
                Within 14 days of delivery
              </p>
            </div>
            <div>
              <h2
                className="mb-2 text-lg font-semibold text-[#C9A96E]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Authenticity
              </h2>
              <p className="text-sm text-[#7A6E63]">100% Guaranteed</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default Cart;
