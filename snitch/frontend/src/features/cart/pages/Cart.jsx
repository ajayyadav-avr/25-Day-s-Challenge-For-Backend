import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useCart } from "../hook/useCart";
import { Link, useLocation, useNavigate } from "react-router";
import Toast from "../../Shared/Components/Toast";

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
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.user);

  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [cartActionError, setCartActionError] = useState("");
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);

  const showToast = useCallback((message) => {
    setToast({ id: ++toastSequence.current, message });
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

  const handleCheckout = () => {
    setCheckoutMessage("Checkout is not available yet.");
  };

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

  const handleQuantityChange = async (updateQuantity, item) => {
    setCartActionError("");
    try {
      await updateQuantity(item);
      showToast("Cart updated successfully");
    } catch (error) {
      setCartActionError(
        error.response?.data?.message ||
          "Unable to update this item. Please try again.",
      );
    }
  };

  /* ─── Empty state ─── */
  if (!cart?.items?.length) {
    return (
      <>
        <Toast
          key={toast?.id}
          message={toast?.message}
          onDismiss={dismissToast}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <div
          className="min-h-screen flex flex-col"
          style={{
            backgroundColor: tokens.surface,
            fontFamily: "'Inter', sans-serif",
          }}>
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 pb-24 text-center">
            <h1 className="text-4xl font-light leading-tight text-[#1b1c1a] md:text-5xl">
              Nothing in the bag. Yet.
            </h1>
            <p
              className="w-full max-w-none whitespace-normal text-sm leading-relaxed text-[#7A6E63] sm:text-base lg:whitespace-nowrap"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Your next favourite fit is waiting to be discovered. Explore the latest drops and find your style.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-3 px-10 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300"
              style={{
                backgroundColor: tokens.onSurface,
                color: tokens.surface,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = tokens.primary;
                e.currentTarget.style.color = tokens.onSurface;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = tokens.onSurface;
                e.currentTarget.style.color = tokens.surface;
              }}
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
      />
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: tokens.surface,
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {/* ── Main Content ── */}
        <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
            {/* ═══════════════════════════════════════════════
                            LEFT COLUMN — Cart Items (65%)
                        ═══════════════════════════════════════════════ */}
            <div className="w-full lg:w-[65%]">
              {/* Heading */}
              <div className="mb-10">
                <h1
                  className="font-light leading-[1.05] mb-2"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: tokens.onSurface,
                    fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
                  }}
                >
                  Your Selection
                </h1>
                <p
                  className="text-[10px] uppercase tracking-[0.24em] font-medium"
                  style={{ color: tokens.muted }}
                >
                  {cart?.items?.length}{" "}
                  {cart?.items?.length === 1 ? "piece" : "pieces"}
                </p>
              </div>

              {cartActionError && (
                <p className="mb-6 text-sm text-red-600" role="alert">
                  {cartActionError}
                </p>
              )}

              {/* ── Cart Item List ── */}
              <div className="flex flex-col gap-6">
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

                  return (
                    <div
                      key={cartItemId}
                      className="flex gap-6 md:gap-8 p-6 md:p-8 transition-all duration-300"
                      style={{ backgroundColor: tokens.surfaceLow }}
                    >
                      {/* Product Image */}
                      <div
                        className="flex-shrink-0 overflow-hidden"
                        style={{
                          width: "clamp(100px, 15vw, 160px)",
                          aspectRatio: "4/5",
                          backgroundColor: tokens.surfaceHighest,
                        }}
                      >
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={product?.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: tokens.surfaceHigh }}
                          />
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          {/* Title */}
                          <h2
                            className="font-light leading-tight mb-3"
                            style={{
                              fontFamily: "'Cormorant Garamond', serif",
                              fontSize: "clamp(1.2rem, 2.5vw, 1.6rem)",
                              color: tokens.onSurface,
                            }}
                          >
                            {product?.title}
                          </h2>

                          {/* Variant Attribute Chips */}
                          {Object.keys(attributes).length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {Object.entries(attributes).map(([key, val]) => (
                                <span
                                  key={key}
                                  className="px-3 py-1 text-[9px] uppercase tracking-[0.18em] font-medium"
                                  style={{
                                    backgroundColor: tokens.primary,
                                    color: "#fff",
                                  }}
                                >
                                  {val}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Price */}
                          <p
                            className="text-[11px] uppercase tracking-[0.2em] font-medium mb-1"
                            style={{ color: tokens.onSurface }}
                          >
                            {displayPrice
                              ? formatCurrency(
                                  displayPrice.amount,
                                  displayPrice.currency,
                                )
                              : "—"}
                          </p>

                          {/* Stock */}
                          {stock !== undefined && (
                            <p
                              className="text-[10px] uppercase tracking-[0.15em] mb-4"
                              style={{ color: tokens.muted }}
                            >
                              {stock > 0 ? `${stock} in stock` : "Out of stock"}
                            </p>
                          )}
                          {displayPrice.amount !== variantPrice.amount && (
                            <>
                              {displayPrice.amount > variantPrice.amount ? (
                                <p className="text-[10px] uppercase tracking-[0.15em] mb-4 text-green-800 font-bold">
                                  {" "}
                                  you will get this at{" "}
                                  {formatCurrency(
                                    variantPrice.amount,
                                    variantPrice.currency,
                                  )}{" "}
                                  save{" "}
                                  {Math.abs(
                                    variantPrice.amount - displayPrice.amount,
                                  )}
                                  .{" "}
                                </p>
                              ) : (
                                <p className="text-[10px] uppercase tracking-[0.15em] mb-4 text-red-600 font-bold">
                                  {" "}
                                  Warning this product will cost you{" "}
                                  {Math.abs(
                                    variantPrice.amount - displayPrice.amount,
                                  )}{" "}
                                  more.{" "}
                                </p>
                              )}
                            </>
                          )}
                        </div>

                        {/* Bottom Row: Quantity + Remove */}
                        <div className="flex items-center justify-between flex-wrap gap-4">
                          {/* Quantity Stepper */}
                          <div
                            className="flex items-center"
                            style={{
                              border: `1px solid ${tokens.outlineVariant}`,
                            }}
                          >
                            <button
                              id={`qty-dec-${cartItemId}`}
                              onClick={() =>
                                handleQuantityChange(handleDecrementCartItem, {
                                  productId: _id,
                                  variantId,
                                })
                              }
                              disabled={qty <= 1}
                              className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-40"
                              style={{
                                color: tokens.onSurface,
                                borderRight: `1px solid ${tokens.outlineVariant}`,
                              }}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span
                              className="w-10 text-center text-[11px] tracking-[0.12em] font-medium select-none"
                              style={{ color: tokens.onSurface }}
                            >
                              {qty}
                            </span>
                            <button
                              id={`qty-inc-${cartItemId}`}
                              onClick={() =>
                                handleQuantityChange(handleIncrementCartItem, {
                                  productId: _id,
                                  variantId,
                                })
                              }
                              className="w-9 h-9 flex items-center justify-center text-sm font-light transition-colors hover:opacity-60"
                              style={{
                                color: tokens.onSurface,
                                borderLeft: `1px solid ${tokens.outlineVariant}`,
                              }}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Remove */}
                          <button
                            id={`remove-${cartItemId}`}
                            onClick={() =>
                              handleRemove({ productId: _id, variantId })
                            }
                            className="text-[10px] uppercase tracking-[0.22em] font-medium transition-all duration-200 hover:underline hover:opacity-70"
                            style={{ color: tokens.muted }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Policy strip */}
              <div
                className="mt-10 pt-8 grid grid-cols-3 gap-4 text-[10px] uppercase tracking-[0.12em]"
                style={{
                  borderTop: `1px solid ${tokens.surfaceHighest}`,
                  color: tokens.muted,
                }}
              >
                <div>
                  <p
                    className="font-medium mb-1"
                    style={{ color: tokens.secondary }}
                  >
                    Shipping
                  </p>
                  <p>Complimentary over INR 15,000</p>
                </div>
                <div>
                  <p
                    className="font-medium mb-1"
                    style={{ color: tokens.secondary }}
                  >
                    Returns
                  </p>
                  <p>Within 14 days of delivery</p>
                </div>
                <div>
                  <p
                    className="font-medium mb-1"
                    style={{ color: tokens.secondary }}
                  >
                    Authenticity
                  </p>
                  <p>100% Guaranteed</p>
                </div>
              </div>
            </div>

            {/* ═══════════════════════════════════════════════
                            RIGHT COLUMN — Order Summary (35%, Sticky)
                        ═══════════════════════════════════════════════ */}
            <div className="w-full lg:w-[35%] lg:sticky lg:top-28">
              <div
                className="p-8"
                style={{
                  backgroundColor: tokens.surfaceLowest,
                  boxShadow: "0 20px 40px rgba(27,28,26,0.04)",
                }}
              >
                {/* Heading */}
                <h2
                  className="font-light mb-6"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: "1.75rem",
                    color: tokens.onSurface,
                  }}
                >
                  The Total
                </h2>

                {/* Tonal divider */}
                <div
                  className="mb-6"
                  style={{ height: 1, backgroundColor: tokens.surfaceHighest }}
                />

                {/* Line items */}
                <div className="flex flex-col gap-4 mb-6">
                  <div className="flex justify-between items-baseline">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: tokens.secondary }}
                    >
                      Subtotal
                    </span>
                    <span
                      className="text-[11px] uppercase tracking-[0.12em] font-medium"
                      style={{ color: tokens.onSurface }}
                    >
                      {formatCurrency(cart.totalPrice)}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: tokens.secondary }}
                    >
                      Shipping
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.1em]"
                      style={{
                        color:
                          cart.totalPrice >= 15000 ? "#5a7a5a" : tokens.muted,
                      }}
                    >
                      {cart.totalPrice >= 15000
                        ? "Complimentary"
                        : `Complimentary over INR 15,000`}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span
                      className="text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: tokens.secondary }}
                    >
                      Duties & Taxes
                    </span>
                    <span
                      className="text-[10px] uppercase tracking-[0.1em]"
                      style={{ color: tokens.muted }}
                    >
                      Included
                    </span>
                  </div>
                </div>

                {/* Total divider */}
                <div
                  className="mb-6"
                  style={{ height: 1, backgroundColor: tokens.surfaceHighest }}
                />

                {/* Grand Total */}
                <div className="flex justify-between items-baseline mb-8">
                  <span
                    className="text-[10px] uppercase tracking-[0.22em] font-medium"
                    style={{ color: tokens.onSurface }}
                  >
                    Total
                  </span>
                  <span
                    className="text-base uppercase tracking-[0.18em] font-medium"
                    style={{ color: tokens.onSurface }}
                  >
                    {formatCurrency(cart.totalPrice)}
                  </span>
                </div>

                {/* Primary CTA */}
                {checkoutMessage && (
                  <p
                    className="mb-3 text-center text-xs"
                    style={{ color: tokens.secondary }}
                    role="status"
                  >
                    {checkoutMessage}
                  </p>
                )}
                <button
                  id="proceed-checkout"
                  className="w-full py-4 mb-3 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300"
                  style={{
                    backgroundColor: tokens.onSurface,
                    color: tokens.surface,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = tokens.primary;
                    e.currentTarget.style.color = tokens.onSurface;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = tokens.onSurface;
                    e.currentTarget.style.color = tokens.surface;
                  }}
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </button>

                {/* Secondary ghost CTA */}
                <button
                  id="continue-shopping"
                  className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300"
                  style={{
                    backgroundColor: "transparent",
                    border: `1px solid ${tokens.outlineVariant}`,
                    color: tokens.onSurface,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = tokens.primary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = tokens.outlineVariant;
                  }}
                  onClick={() => navigate("/")}
                >
                  Continue Shopping
                </button>

                {/* Policy footnote */}
                <p
                  className="mt-6 text-center text-[9px] uppercase tracking-[0.14em] leading-relaxed"
                  style={{ color: tokens.muted }}
                >
                  Free returns within 14 days · Authenticity guaranteed
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;
