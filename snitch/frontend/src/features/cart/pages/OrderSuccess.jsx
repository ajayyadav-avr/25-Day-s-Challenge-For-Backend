import { useLocation, Link } from "react-router";

const tokens = {
  surface: "var(--snitch-bg)",
  surfaceLow: "var(--snitch-surface-soft)",
  surfaceLowest: "var(--snitch-surface)",
  surfaceHigh: "var(--snitch-surface-elevated)",
  onSurface: "var(--snitch-text)",
  onSurfaceVariant: "var(--snitch-text-muted)",
  secondary: "var(--snitch-text-muted)",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "var(--snitch-border)",
  outline: "var(--snitch-text-subtle)",
};

const OrderSuccess = () => {
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const orderId = queryParams.get("order_id") || "SN-00000";

  return (
    <div
      className="min-h-[calc(100vh-4rem)] pb-14 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: tokens.surface,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <main className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Success Message & Summary */}
          <div className="space-y-8 lg:col-span-7">
            <section className="space-y-3">
              <span
                className="uppercase tracking-[0.2em] text-[10px]"
                style={{ color: tokens.secondary }}
              >
                TRANSACTION COMPLETE
              </span>
              <h1
                className="text-3xl font-light leading-tight tracking-tight sm:text-4xl"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: tokens.onSurface,
                }}
              >
                A piece of our <br />
                <i className="italic">Atelier</i> is yours.
              </h1>
              <div className="mt-4 space-y-1">
                <p
                  className="text-xs uppercase tracking-widest"
                  style={{ color: tokens.secondary }}
                >
                  Order Reference
                </p>
                <p
                  className="text-lg sm:text-xl"
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    color: tokens.primaryDark,
                  }}
                >
                  #{orderId}
                </p>
              </div>
            </section>

            <section
              className="space-y-5 rounded-xl p-5 sm:p-7"
              style={{ backgroundColor: tokens.surfaceLow }}
            >
              <h3
                className="pb-3 text-base font-medium sm:text-lg"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  borderBottom: `1px solid ${tokens.outlineVariant}`,
                }}
              >
                Order Summary
              </h3>

              <div className="flex items-center gap-4">
                <div
                  className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-lg"
                  style={{ backgroundColor: tokens.surfaceHigh }}
                >
                  <img
                    className="h-full w-full object-cover grayscale-[20%]"
                    alt="Close-up of a high-end luxury wool coat"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD2RecxLWsxoaJynjbfvLhuprDTMGsixBfioU4mbbHAwGqbpMf6F_huInjecTUxna_Zu_L7Gi4m-t0JDR9fsydoDl1zu3a-c0YusFQtRSFCdag1T6MBqd8acu7PunJfNXzTc5uK4eBNrw1lh0lgL_9CbR2AZs24nUxgGwKlUYjOEqEof9FSZrlOpzDmxlNMsvGmGAEPWFT42HixJtHAGEYo2R4TR2b-IV0kxjCslE4okGTbl-Ikc7WyUMQtSnfcurwHAc1qshFN3Ho"
                  />
                </div>
                <div className="flex-grow space-y-1">
                  <h4
                    className="text-base font-medium"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    Architectural Wool Overcoat
                  </h4>
                  <p
                    className="text-xs uppercase tracking-wider"
                    style={{ color: tokens.secondary }}
                  >
                    Camel / Large
                  </p>
                  <p className="mt-1 text-sm font-semibold">$1,450.00</p>
                </div>
              </div>

              <div
                className="space-y-2.5 pt-3"
                style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
              >
                <div
                  className="flex justify-between text-xs uppercase tracking-widest"
                  style={{ color: tokens.secondary }}
                >
                  <span>Subtotal</span>
                  <span>$1,450.00</span>
                </div>
                <div
                  className="flex justify-between text-xs uppercase tracking-widest"
                  style={{ color: tokens.secondary }}
                >
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div
                  className="flex justify-between pt-2 text-base font-medium"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  <span>Total</span>
                  <span style={{ color: tokens.primaryDark }}>$1,450.00</span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Delivery Details & Actions */}
          <div className="space-y-7 lg:col-span-5 lg:sticky lg:top-24">
            <div className="space-y-6">
              <div className="space-y-2">
                <h3
                  className="text-lg italic"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Arrival Estimate
                </h3>
                <p
                  className="text-xs leading-relaxed sm:text-sm"
                  style={{ color: tokens.onSurfaceVariant }}
                >
                  Your curated selection is being prepared for transit. Expect
                  arrival between{" "}
                  <span
                    className="font-semibold"
                    style={{ color: tokens.onSurface }}
                  >
                    October 24th — 26th
                  </span>
                  .
                </p>
              </div>

              <div className="space-y-2">
                <h3
                  className="text-lg italic"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  Shipping Address
                </h3>
                <p
                  className="text-xs uppercase leading-relaxed tracking-wider"
                  style={{ color: tokens.onSurfaceVariant }}
                >
                  Julianne V. Sterling
                  <br />
                  742 Avenue Montaigne, Apt 4B
                  <br />
                  Paris, France 75008
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {/* Primary CTA */}
                <Link
                  to="/orders"
                  className="rounded-lg px-6 py-3.5 text-center text-xs font-medium uppercase tracking-[0.18em] transition-opacity duration-300 hover:opacity-90"
                  style={{
                    backgroundColor: tokens.primaryDark,
                    color: "#ffffff",
                  }}
                >
                  View Order Status
                </Link>

                {/* Secondary CTA */}
                <Link
                  to="/"
                  className="rounded-lg px-6 py-3.5 text-center text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-300 hover:opacity-80"
                  style={{
                    backgroundColor: "transparent",
                    border: `1px solid ${tokens.outlineVariant}`,
                    color: tokens.onSurface,
                  }}
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

            <div
              className="pt-6"
              style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
            >
              <p
                className="text-[10px] uppercase tracking-widest leading-relaxed"
                style={{ color: tokens.secondary }}
              >
                A confirmation email has been dispatched. For bespoke
                alterations or inquiries, please contact our private
                concierge.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderSuccess;
