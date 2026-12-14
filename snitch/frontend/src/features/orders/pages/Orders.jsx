import { Link } from "react-router";
import { useSelector } from "react-redux";

const Orders = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <main
      className="min-h-[calc(100vh-4rem)] selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "var(--snitch-bg)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <section
          className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border px-6 py-10 text-center sm:px-10 sm:py-12"
          style={{
            backgroundColor: "var(--snitch-surface)",
            borderColor: "var(--snitch-border-soft)",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mb-5"
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#C9A96E"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m12 3 9 5-9 5-9-5 9-5Z" />
            <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
          </svg>
          <h1
            className="mb-2.5 text-xl font-semibold sm:text-2xl"
            style={{
              fontFamily: "'Inter', sans-serif",
              color: "var(--snitch-text)",
            }}
          >
            {user ? "Your orders" : "Your orders are waiting"}
          </h1>
          <p
            className="mb-6 max-w-md text-xs leading-relaxed sm:text-sm"
            style={{ color: "var(--snitch-text-muted)" }}
          >
            {user
              ? "Your order history will appear here after you place an order."
              : "Sign in to view your orders, track deliveries and manage returns."}
          </p>
          <Link
            to={user ? "/" : "/login"}
            className="flex min-h-10 w-full max-w-xs items-center justify-center rounded-full bg-[#1b1c1a] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6] transition-opacity hover:opacity-90 dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
          >
            {user ? "Start Shopping" : "Sign In to Continue"}
          </Link>
          {!user && (
            <p className="mt-4 text-xs" style={{ color: "var(--snitch-text-muted)" }}>
              New here?{" "}
              <Link
                to="/register"
                className="font-medium transition-colors hover:text-[#C9A96E]"
                style={{ color: "var(--snitch-text)" }}
              >
                Create an account
              </Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
};

export default Orders;
