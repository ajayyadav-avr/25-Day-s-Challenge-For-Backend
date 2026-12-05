import { Link } from "react-router";
import { useSelector } from "react-redux";

const Orders = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <main
      className="min-h-screen selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="mx-auto max-w-7xl px-8 py-16 lg:px-16 lg:py-24">
        <section
          className="mx-auto flex max-w-5xl flex-col items-center rounded-3xl border px-6 py-12 text-center sm:px-12 sm:py-16"
          style={{ backgroundColor: "#ffffff", borderColor: "#e4e2df" }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mb-8"
            width="52"
            height="52"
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
            className="mb-4 text-3xl font-medium sm:text-4xl"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            {user ? "Your orders" : "Your orders are waiting"}
          </h1>
          <p
            className="mb-8 max-w-3xl text-base leading-relaxed sm:text-lg"
            style={{ color: "#7A6E63" }}
          >
            {user
              ? "Your order history will appear here after you place an order."
              : "Sign in to view your orders, track deliveries and manage returns."}
          </p>
          <Link
            to={user ? "/" : "/login"}
            className="flex min-h-[58px] w-full max-w-4xl items-center justify-center rounded-full px-6 text-lg font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#1b1c1a", color: "#ffffff" }}
          >
            {user ? "Start Shopping" : "Sign In to Continue"}
          </Link>
          {!user && (
            <p className="mt-5 text-base" style={{ color: "#7A6E63" }}>
              New here?{" "}
              <Link
                to="/register"
                className="font-medium transition-colors hover:text-[#C9A96E]"
                style={{ color: "#1b1c1a" }}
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
