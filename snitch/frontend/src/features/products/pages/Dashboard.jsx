import { useEffect } from "react";
import { useProduct } from "../hooks/useProduct";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";

const Dashboard = () => {
  const { handleGetSellerProduct } = useProduct();
  const sellerProducts = useSelector((state) => state.product.sellerProducts);
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || "there";

  const handleNewListing = () => navigate("/seller/create-product");

  useEffect(() => {
    handleGetSellerProduct();
  }, [handleGetSellerProduct]);

  return (
    <div
      className="min-h-[calc(100vh-4rem)] selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "var(--snitch-bg)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
        {sellerProducts?.length > 0 && (
          <div className="flex items-center justify-between gap-4 pb-6 pt-6">
            <h1
              className="text-base font-semibold uppercase tracking-[0.16em] sm:text-lg"
              style={{ color: "var(--snitch-text)" }}
            >
              Your Listings
            </h1>
            <button
              type="button"
              onClick={handleNewListing}
              className="rounded-lg bg-[#1b1c1a] px-5 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[#fbf9f6] transition-all duration-300 hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] sm:text-xs cursor-pointer"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              New Listing
            </button>
          </div>
        )}

        {/* ── Product Grid ── */}
        {sellerProducts && sellerProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 pb-14 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {sellerProducts.map((product) => {
              const imageUrl =
                product.images && product.images.length > 0
                  ? product.images[0].url
                  : "/snitch_editorial_warm.jpg";

              return (
                <div
                  onClick={() => {
                    navigate(`/seller/product/${product._id}`);
                  }}
                  key={product._id}
                  className="group cursor-pointer flex flex-col overflow-hidden rounded-xl border border-[#d0c5b5] bg-[#fbf9f6] transition-shadow hover:shadow-md dark:bg-[#151513]"
                >
                  {/* Image Container */}
                  <div
                    className="aspect-[4/5] overflow-hidden"
                    style={{ backgroundColor: "var(--snitch-surface-soft)" }}
                  >
                    <img
                      src={imageUrl}
                      alt={product.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:p-3.5">
                    {product.category && (
                      <span
                        className="text-[10px] uppercase tracking-[0.16em] font-semibold"
                        style={{ color: "#C9A96E" }}
                      >
                        {product.category}
                      </span>
                    )}

                    <h3
                      className="line-clamp-2 text-xs font-semibold leading-snug transition-colors duration-300 group-hover:text-[#C9A96E] sm:text-sm"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        color: "var(--snitch-text)",
                      }}
                    >
                      {product.title}
                    </h3>

                    <p
                      className="text-xs line-clamp-2 leading-relaxed"
                      style={{ color: "var(--snitch-text-muted)" }}
                    >
                      {product.description}
                    </p>

                    <div className="mt-auto pt-1.5">
                      <span
                        className="text-xs font-semibold tracking-[0.06em] sm:text-[13px]"
                        style={{ color: "var(--snitch-text)" }}
                      >
                        {product.price?.currency}{" "}
                        {product.price?.amount?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <section className="flex min-h-[calc(100vh-8rem)] w-full flex-col items-center justify-center px-4 py-12 text-center text-[#1b1c1a] sm:px-6">
            <h2 className="text-xl font-semibold sm:text-2xl">
              Welcome aboard, {firstName}!
            </h2>

            <p className="mt-3 text-sm font-medium leading-relaxed text-[#1b1c1a] sm:text-base">
              Your store. Your vision. Your success.
            </p>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#7A6E63] sm:text-sm">
              Your business deserves the spotlight. Manage, grow, and take
              your store to the next level with SNITCH.
            </p>
            <button
              type="button"
              onClick={handleNewListing}
              className="mt-6 rounded-full bg-[#1b1c1a] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] cursor-pointer"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              New Listing
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
