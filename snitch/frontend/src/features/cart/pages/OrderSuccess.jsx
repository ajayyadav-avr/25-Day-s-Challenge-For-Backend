import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { getMyOrders } from "../service/cart.api";
import { getAddressesApi } from "../../address/service/address.api";
import { useCart } from "../hook/useCart";
import Toast from "../../Shared/Components/Toast";

const formatCurrency = (amount, currency = "INR") =>
  `${currency} ${Number(amount || 0).toLocaleString("en-IN")}`;

const formatArrival = (seed) => {
  const base = seed ? new Date(seed) : new Date();
  const offsetDays = 3 + (String(seed || "").length % 4);
  const arrival = new Date(base.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  const date = arrival.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
  const hours = 10 + (String(seed || "0").charCodeAt(0) % 8);
  const mins = (String(seed || "0").charCodeAt(1) || 48) % 2 === 0 ? "00" : "30";
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours > 12 ? hours - 12 : hours;
  return `${date}, ${hour12}:${mins} ${suffix}`;
};

const OrderSuccess = () => {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();
  const { handleAddItem, handleGetCart } = useCart();
  const [order, setOrder] = useState(null);
  const [address, setAddress] = useState(null);
  const [loadedFor, setLoadedFor] = useState("");
  const [reordering, setReordering] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [toast, setToast] = useState(null);
  const toastSeq = useRef(0);

  const showToast = useCallback((message, variant = "success") => {
    setToast({ id: ++toastSeq.current, message, variant });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const orderId = useMemo(
    () => new URLSearchParams(location.search).get("order_id"),
    [location.search],
  );

  useEffect(() => {
    if (orderId) {
      try { localStorage.setItem("snitch-last-order-id", orderId); } catch { /* ignore */ }
    }
  }, [orderId]);
  const requestKey = user ? `${user.id || user._id || "u"}:${orderId || "latest"}` : "";

  useEffect(() => {
    if (!user) return;
    let active = true;
    let attempt = 0;
    let retryTimer;

    // Retry briefly while payment verification is finishing
    async function loadOrder() {
      try {
        const [ordersRes, addrRes] = await Promise.all([
          getMyOrders(orderId || ""),
          getAddressesApi().catch(() => ({ addresses: [] })),
        ]);
        if (!active) return;
        const list = ordersRes.orders || [];
        setAddress((addrRes.addresses || [])[0] || null);

        if (list[0]) {
          setOrder(list[0]);
          setLoadedFor(requestKey);
          return;
        }
        if (orderId && attempt < 5) {
          attempt += 1;
          retryTimer = setTimeout(loadOrder, 400);
          return;
        }
        setOrder(null);
        setLoadedFor(requestKey);
      } catch {
        if (!active) return;
        if (orderId && attempt < 5) {
          attempt += 1;
          retryTimer = setTimeout(loadOrder, 400);
          return;
        }
        setOrder(null);
        setLoadedFor(requestKey);
      }
    }

    loadOrder();
    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [user, orderId, requestKey]);

  const loading = !!user && loadedFor !== requestKey;

  const handleReorder = async () => {
    const list = order?.orderItems || [];
    if (!list.length || reordering) return;
    setReordering(true);
    setActionMsg("");
    try {
      for (const item of list) {
        const qty = Math.max(1, Number(item.quantity || 1));
        for (let i = 0; i < qty; i += 1) {
          await handleAddItem({ productId: item.productId, variantId: item.variantId });
        }
      }
      await handleGetCart();
      navigate("/cart");
    } catch {
      setActionMsg("Unable to reorder right now. Please try again.");
    } finally {
      setReordering(false);
    }
  };

  const handleCancelOrder = () => {
    const key = order?.razorpay?.orderId || order?._id || orderId;
    try {
      const raw = localStorage.getItem("snitch-cancelled-orders");
      const list = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(list) ? list : [];
      if (key && !next.includes(key)) next.push(key);
      localStorage.setItem("snitch-cancelled-orders", JSON.stringify(next));
      if (key) localStorage.setItem("snitch-last-cancelled-order-id", key);
    } catch { /* ignore */ }
    showToast("Order cancelled");
    navigate("/orders", { replace: true, state: { toastMessage: "Order cancelled" } });
  };

  if (!user) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="mx-auto max-w-4xl px-4 py-14 text-center">
          <h1 className="text-2xl font-semibold text-[#1b1c1a]">My Order</h1>
          <p className="mt-3 text-sm text-[#7A6E63]">Sign in to view your order.</p>
          <Link to="/login" className="mt-6 inline-flex rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6]">Sign In</Link>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
          <h1 className="text-2xl font-semibold text-[#1b1c1a] sm:text-3xl">My Order</h1>
          <p className="mt-6 text-sm text-[#7A6E63]">Loading your order...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-10">
          <h1 className="text-2xl font-semibold text-[#1b1c1a] sm:text-3xl">My Order</h1>
          <div className="mt-8 rounded-2xl border border-[#e4e2df] bg-white px-6 py-12 text-center">
            <p className="text-sm text-[#7A6E63]">Order not found.</p>
            <Link to="/" className="mt-5 inline-flex rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6]">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  const items = order.orderItems || [];
  const currency = order.price?.currency || items[0]?.price?.currency || "INR";
  const subtotal = items.reduce((sum, it) => sum + Number(it.price?.amount || 0) * Number(it.quantity || 0), 0);
  const total = Number(order.price?.amount ?? subtotal);
  const displayOrderId = order.razorpay?.orderId || order._id;
  const arrival = formatArrival(order.createdAt || displayOrderId);
  const deliverName = address?.fullName || user?.fullName || "Customer";
  const deliverAddress = address
    ? [address.address, address.city, address.state, address.pincode].filter(Boolean).join(", ")
    : "Address not available";
  const deliverEmail = user?.email || "Not provided";
  const deliverContact = address?.contact || user?.contact || "Not provided";

  const steps = ["Order placed", "In Transit", "Out for delivery", "Delivered"];
  const activeStep = 0;

  // Redirect cancelled orders back to order history
  const cancelledKey = order?.razorpay?.orderId || order?._id || orderId;
  const isOrderCancelled = (() => {
    try {
      const raw = localStorage.getItem("snitch-cancelled-orders");
      const parsed = raw ? JSON.parse(raw) : [];
      return Boolean(cancelledKey) && Array.isArray(parsed) && parsed.includes(cancelledKey);
    } catch {
      return false;
    }
  })();
  if (isOrderCancelled) {
    return <Navigate to="/orders" replace state={{ toastMessage: "Order cancelled" }} />;
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6] pb-10" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Toast key={toast?.id} message={toast?.message} onDismiss={dismissToast} variant={toast?.variant} />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1b1c1a] sm:text-3xl">My Order</h1>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
          <section className="flex min-h-[320px] flex-col rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1b1c1a]">Order detail</p>
                <p className="mt-1 text-[11px] text-[#7A6E63] break-all">Order ID: <span className="text-[#1b1c1a]">{displayOrderId}</span></p>
              </div>
              <span className="shrink-0 text-xs font-medium text-[#745a27]">Details</span>
            </div>

            <div className="mt-5">
              <p className="text-sm font-semibold text-[#2e7d32]">On Time</p>
              <p className="mt-2 text-base font-medium text-[#1b1c1a]">
                Arriving <span className="font-semibold">{arrival}</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#7A6E63]">
                Your order is confirmed and it&apos;s being prepared.
              </p>
            </div>

            <div className="mt-auto pt-8">
              <div className="flex items-start justify-between">
                {steps.map((label, idx) => (
                  <div key={label} className="relative flex flex-1 flex-col items-center text-center">
                    {idx < steps.length - 1 && (
                      <div className="absolute left-1/2 top-[7px] h-[2px] w-full bg-[#d8d2c9]">
                        <div className={`h-full ${idx < activeStep ? "bg-[#745a27]" : "bg-[#d8d2c9]"}`} />
                      </div>
                    )}
                    <span
                      className={`relative z-10 h-3.5 w-3.5 rounded-full border-2 ${idx <= activeStep ? "border-[#745a27] bg-[#745a27]" : "border-[#cfc6b8] bg-white"}`}
                    />
                    <span className={`mt-3 text-[10px] leading-tight sm:text-[11px] ${idx <= activeStep ? "font-medium text-[#1b1c1a]" : "text-[#8a8178]"}`}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="flex h-[340px] flex-col rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
            <p className="text-sm font-semibold text-[#1b1c1a]">
              {items.length} {items.length === 1 ? "product" : "products"}
            </p>
            <div className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
              {items.map((item, idx) => {
                const img = item.images?.[0]?.url || item.images?.[0]?.thumbnail || item.images?.[0];
                const imgSrc = typeof img === "string" ? img : img?.url;
                return (
                  <div key={`${item.productId}-${idx}`} className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f5f3f0]">
                      {imgSrc ? (
                        <img src={imgSrc} alt={item.title || "Product"} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-[#7A6E63]">No image</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1b1c1a]" title={item.title}>{item.title}</p>
                      <p className="mt-1 text-xs text-[#7A6E63]">Qty: {item.quantity}</p>
                    </div>
                    <p className="shrink-0 text-sm font-medium text-[#1b1c1a]">
                      {formatCurrency(item.price?.amount, item.price?.currency || currency)}
                    </p>
                  </div>
                );
              })}
            </div>

            {actionMsg && (
              <p className={`mt-3 text-xs ${actionMsg === "Order canceled." ? "text-[#2e7d32]" : "text-[#a4473f]"}`}>{actionMsg}</p>
            )}

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handleReorder}
                disabled={reordering}
                className="inline-flex flex-1 items-center justify-center rounded-full bg-[#1b1c1a] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fbf9f6] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reordering ? "Adding..." : "Reorder"}
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                className="inline-flex flex-1 items-center justify-center rounded-full border border-[#d0c5b5] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a4473f] transition-opacity hover:opacity-90"
              >
                Cancel Order
              </button>
            </div>
          </section>

          <section className="flex min-h-[320px] flex-col rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
            <p className="text-sm font-semibold text-[#1b1c1a]">Shipping details</p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63]">Deliver to</p>
                <p className="mt-1 text-sm font-medium text-[#1b1c1a]">{deliverName}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63]">Address</p>
                <p className="mt-1 text-sm leading-relaxed text-[#4d463a]">{deliverAddress}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63]">Gmail</p>
                <p className="mt-1 text-sm text-[#4d463a] break-all">{deliverEmail}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7A6E63]">Contact number</p>
                <p className="mt-1 text-sm text-[#4d463a]">{deliverContact}</p>
              </div>
            </div>
          </section>

          <section className="flex min-h-[320px] flex-col rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
            <p className="text-sm font-semibold text-[#1b1c1a]">Order summary</p>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#4d463a]">Subtotal</span>
                <span className="font-medium text-[#1b1c1a]">{formatCurrency(subtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#4d463a]">Shipping</span>
                <span className="font-medium text-[#1b1c1a]">FREE</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#4d463a]">Duties &amp; Taxes</span>
                <span className="font-medium text-[#1b1c1a]">Included</span>
              </div>
              <div className="border-t border-[#e4e2df] pt-3 flex items-center justify-between gap-4">
                <span className="text-base font-semibold text-[#1b1c1a]">Total</span>
                <span className="text-base font-semibold text-[#1b1c1a]">{formatCurrency(total, currency)}</span>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <Link
                to="/"
                className="inline-flex w-full items-center justify-center rounded-full bg-[#1b1c1a] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6] transition-opacity hover:opacity-90"
              >
                Continue Shopping
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default OrderSuccess;
