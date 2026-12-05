import { useSelector } from "react-redux";
import { Link } from "react-router";

const Wishlist = () => {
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
            className="mb-4 text-3xl font-medium sm:text-4xl"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            {user ? "Your wishlist" : "Save your favorites"}
          </h1>
          <p
            className="mb-8 max-w-3xl text-base leading-relaxed sm:text-lg"
            style={{ color: "#7A6E63" }}
          >
            {user
              ? "Your favorite pieces will appear here. Browse the collection to find something you love."
              : "Sign in to save products to your wishlist. You can keep browsing the collection without an account."}
          </p>
          <div className="flex w-full max-w-4xl flex-col gap-3 sm:flex-row">
            {!user && (
              <Link
                to="/login"
                className="flex min-h-[58px] flex-1 items-center justify-center rounded-full px-6 text-lg font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#1b1c1a", color: "#ffffff" }}
              >
                Sign In to Save Products
              </Link>
            )}
            <Link
              to="/"
              className="flex min-h-[58px] flex-1 items-center justify-center rounded-full border px-6 text-lg font-medium transition-colors hover:border-[#C9A96E]"
              style={{ borderColor: "#e4e2df", color: "#1b1c1a" }}
            >
              Browse Products
            </Link>
          </div>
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

export default Wishlist;
