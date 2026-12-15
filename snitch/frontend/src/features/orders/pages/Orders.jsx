import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { getMyOrders } from "../../cart/service/cart.api";
import Toast from "../../Shared/Components/Toast";


const ORDER_TABS = [
  { id: "all", label: "All" },
  { id: "ongoing", label: "Ongoing Delivery" },
  { id: "cancelled", label: "Cancel Order" },
];

const CATEGORY_IMAGES = [
  { name: "Shoes", image: "/shoes.jpg" },
  { name: "Jacket", image: "/jacket.jpg" },
  { name: "Sweatshirt", image: "/sweatshirt.jpg" },
  { name: "Cap", image: "/cap.jpg" },
  { name: "Hoodies", image: "/hoodies.jpg" },
  { name: "Watch", image: "/watch.jpg" },
];

const FooterItem = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap text-left text-xs font-medium tracking-wide text-[#1b1c1a]/80 transition-colors hover:text-[#C9A96E] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C9A96E] dark:text-[#f5f2eb]/85 sm:text-[13px]"
  >
    {children}
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-3.5 w-3.5 flex-none -translate-x-1 opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100">
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  </button>
);

const formatCurrency = (amount, currency = "INR") =>
  `${currency} ${Number(amount || 0).toLocaleString("en-IN")}`;

const Orders = () => {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [cancelledIds, setCancelledIds] = useState([]);
  // Order status filter
  const [activeTab, setActiveTab] = useState("all");
  const [loadedFor, setLoadedFor] = useState("");
  const [toast, setToast] = useState(null);
  const toastSeq = useRef(0);

  const trackRef = useRef(null);

  const requestKey = user ? `${user.id || user._id || "u"}:all` : "";

  const showToast = useCallback((message, variant = "success") => {
    setToast({ id: ++toastSeq.current, message, variant });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!location.state?.toastMessage) return;
    showToast(location.state.toastMessage);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, showToast]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const res = await getMyOrders("");
        if (!active) return;
        // Cancelled orders are stored locally
        let cancelled = [];
        try {
          const raw = localStorage.getItem("snitch-cancelled-orders");
          const parsed = raw ? JSON.parse(raw) : [];
          cancelled = Array.isArray(parsed) ? parsed : [];
        } catch { cancelled = []; }
        setCancelledIds(cancelled);
        setOrders(res.orders || []);
      } catch {
        if (active) setOrders([]);
      } finally {
        if (active) setLoadedFor(requestKey);
      }
    })();
    return () => { active = false; };
  }, [user, requestKey]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    let raf;
    let last;
    const speed = 0.5;
    const tick = (ts) => {
      if (!last) last = ts;
      const delta = ts - last;
      last = ts;
      el.scrollLeft += speed * (delta / 16);
      if (el.scrollLeft >= el.scrollWidth / 2) {
        el.scrollLeft = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const pause = () => cancelAnimationFrame(raf);
    const resume = () => { last = 0; raf = requestAnimationFrame(tick); };
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("touchend", resume, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("touchend", resume);
    };
  }, []);

  const loading = !!user && loadedFor !== requestKey;
  const handleFooterHelpClick = () => navigate("/help");
  const loopImages = useMemo(() => [...CATEGORY_IMAGES, ...CATEGORY_IMAGES], []);

  // Show ongoing, cancelled, or both
  const visibleOrders = useMemo(() => {
    if (activeTab === "ongoing") {
      return orders.filter((order) => !cancelledIds.includes(order?.razorpay?.orderId || order?._id));
    }
    if (activeTab === "cancelled") {
      return orders.filter((order) => cancelledIds.includes(order?.razorpay?.orderId || order?._id));
    }
    return orders;
  }, [orders, cancelledIds, activeTab]);



  if (!user) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="mx-auto max-w-4xl px-4 py-14 text-center">
          <h1 className="text-2xl font-semibold text-[#1b1c1a]">Order History</h1>
          <p className="mt-3 text-sm text-[#7A6E63]">Sign in to view your orders.</p>
          <Link to="/login" className="mt-6 inline-flex rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6]">Sign In</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Toast key={toast?.id} message={toast?.message} onDismiss={dismissToast} variant={toast?.variant} />
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-10">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1b1c1a] sm:text-3xl">Order History</h1>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-wrap gap-2 px-4 sm:px-6 lg:px-10" role="tablist" aria-label="Order filters">
        {ORDER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6] dark:border-[#f5f2eb] dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                : "border-[#d0c5b5] bg-transparent text-[#1b1c1a] hover:border-[#C9A96E] hover:text-[#745a27] dark:border-[#36332c] dark:text-[#f5f2eb]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 w-full overflow-hidden">
        <div ref={trackRef} className="flex gap-4 overflow-x-hidden" aria-label="Category highlights">
          {loopImages.map((item, idx) => (
            <div key={`${item.name}-${idx}`} className="h-40 w-32 flex-none overflow-hidden bg-[#f5f3f0] sm:h-48 sm:w-40 md:h-52 md:w-44">
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" loading="lazy" draggable="false" />
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-10">
        <div className="mt-10 flex flex-col items-center gap-5">
          {loading ? (
            <div className="w-full max-w-2xl rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
              <p className="text-sm text-[#7A6E63]">Loading your orders...</p>
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="w-full max-w-2xl rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6">
              <div className="py-6 text-center">
                <p className="text-sm text-[#7A6E63]">
                  {activeTab === "cancelled"
                    ? "No cancelled orders."
                    : activeTab === "ongoing"
                      ? "No ongoing orders."
                      : "No previous orders yet."}
                </p>
                <Link to="/" className="mt-4 inline-flex rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6]">Start Shopping</Link>
              </div>
            </div>
          ) : (
            visibleOrders.map((order) => {
              const items = order?.orderItems || [];
              const currency = order?.price?.currency || items[0]?.price?.currency || "INR";
              const total = Number(order?.price?.amount ?? items.reduce((s, it) => s + Number(it.price?.amount || 0) * Number(it.quantity || 0), 0));
              const displayOrderId = order?.razorpay?.orderId || order?._id || "";
              const key = displayOrderId || order?._id;
              const isCancelled = cancelledIds.includes(key);

              const orderLink = displayOrderId ? `/order-success?order_id=${encodeURIComponent(displayOrderId)}` : "/order-success";
              return (
                <div
                  key={key}
                  // Cancelled cards stay static: no redirect, no toast
                  role={isCancelled ? undefined : "button"}
                  tabIndex={isCancelled ? undefined : 0}
                  onClick={isCancelled ? undefined : () => navigate(orderLink)}
                  onKeyDown={isCancelled ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(orderLink); } }}
                  className={`w-full max-w-2xl rounded-2xl border border-[#e4e2df] bg-white p-5 sm:p-6 ${
                    isCancelled ? "cursor-default" : "cursor-pointer transition-colors hover:border-[#cfc6b8]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className={`text-sm font-semibold ${isCancelled ? "text-red-700" : "text-[#2e7d32]"}`}>
                        {isCancelled ? "Order cancelled" : "Ongoing delivery"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#1b1c1a]">
                        <span className="font-medium">{formatCurrency(total, currency)}</span>
                        <span className="text-[#7A6E63] break-all">Order ID: <span className="text-[#1b1c1a]">{displayOrderId}</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#ece8e2] pt-4">
                    <div className="space-y-2">
                      {items.map((item, idx) => (
                        <p key={`${item.productId || item.title}-${idx}`} className="text-sm text-[#1b1c1a]">
                          {item.title || "Product"}
                          {item.quantity > 1 ? <span className="text-[#7A6E63]"> x{item.quantity}</span> : null}
                        </p>
                      ))}
                    </div>
                  </div>



                  <div className="mt-6">
                    {isCancelled ? (
                      <span className="inline-flex items-center justify-center rounded-full bg-[#f5f3f0] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#7A6E63]">
                        Cancelled
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); navigate(orderLink); }}
                        className="inline-flex items-center justify-center rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6] transition-opacity hover:opacity-90"
                      >
                        Track Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <footer className="mt-12 border-t border-[#e4e2df] bg-[#fbf9f6] px-4 pb-6 pt-10 text-[#1b1c1a] sm:px-6 lg:px-10 xl:px-14 md:pt-12" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="w-full">
          <div className="grid grid-cols-1 gap-8 border-b border-[#e4e2df] pb-8 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr_1fr] lg:gap-10 md:pb-10">
            <div className="space-y-2.5">
              <FooterItem onClick={handleFooterHelpClick}>Customer Service</FooterItem>
              <FooterItem onClick={handleFooterHelpClick}>Help &amp; Support</FooterItem>
              <FooterItem onClick={() => navigate("/orders")}>Track Order</FooterItem>
            </div>
            <div className="max-w-md">
              <h2 className="text-base font-semibold tracking-wide text-[#1b1c1a] sm:text-lg" style={{ fontFamily: "'Inter', sans-serif" }}>Stay Connected</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#7A6E63] sm:text-[13px]">Follow us on social media for updates, offers and new arrivals.</p>
              <div className="mt-4 flex items-center gap-2.5">
                <span role="img" aria-label="Instagram" title="Instagram" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1b1c1a]/25 text-[#1b1c1a]"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" /></svg></span>
                <span role="img" aria-label="Facebook" title="Facebook" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1b1c1a]/25 text-[#1b1c1a]"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.3V10H7.5v3h2.8v8h3.2Z" /></svg></span>
                <span role="img" aria-label="X" title="X" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1b1c1a]/25 text-[#1b1c1a]"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5"><path d="M18.9 1.2h3.7l-8.1 9.2L24 22.9h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9 6.1-6.9Zm-1.3 19.5h2L6.5 3.2h-2l13.1 17.5Z" /></svg></span>
                <span role="img" aria-label="WhatsApp" title="WhatsApp" className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1b1c1a]/25 text-[#1b1c1a]"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M20.5 11.8a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.3-4.1a8.4 8.4 0 1 1 16.2-4.6Z" /><path d="M8.2 7.7c.3-.4.5-.5.8-.5h.4c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .6l-.6.7c-.2.2-.2.4-.1.6.4.8 1.1 1.5 1.8 2 .7.5 1.3.8 1.7.9.2.1.4 0 .6-.2l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.3.3.3.5 0 .4-.2 1.2-.8 1.6-.5.4-1.1.6-1.8.5-.8-.1-1.8-.4-3.2-1.2-1.8-1-3.1-2.7-3.5-3.3-.4-.7-1-1.8-1-2.8 0-.8.4-1.3.9-1.5Z" /></svg></span>
              </div>
            </div>
            <div className="space-y-2.5 lg:justify-self-center">
              <FooterItem onClick={handleFooterHelpClick}>About Us</FooterItem>
              <FooterItem onClick={handleFooterHelpClick}>Our Story</FooterItem>
              <FooterItem onClick={handleFooterHelpClick}>About Our Store</FooterItem>
            </div>
            <div className="space-y-2.5 lg:justify-self-end">
              <FooterItem onClick={handleFooterHelpClick}>Policies</FooterItem>
              <FooterItem onClick={handleFooterHelpClick}>Privacy Policy</FooterItem>
              <FooterItem onClick={handleFooterHelpClick}>Terms &amp; Conditions</FooterItem>
            </div>
          </div>
          <div className="pt-6 text-center">
            <p className="text-lg font-semibold tracking-[0.22em] text-[#C9A96E] sm:text-xl" style={{ fontFamily: "'Cormorant Garamond', serif" }}>SNITCH</p>
            <p className="mt-1.5 text-[11px] tracking-wide text-[#7A6E63] sm:text-xs">© {new Date().getFullYear()} Snitch. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Orders;
