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
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          {sellerProducts?.length > 0 && (
            <div className="flex justify-end pb-10 pt-10">
              <button
                type="button"
                onClick={handleNewListing}
                className="w-full px-8 py-4 text-center text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] transition-all duration-300 md:w-auto cursor-pointer"
                style={{
                  backgroundColor: "#1b1c1a",
                  color: "#fbf9f6",
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#C9A96E";
                  e.currentTarget.style.color = "#1b1c1a";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#1b1c1a";
                  e.currentTarget.style.color = "#fbf9f6";
                }}
              >
                New Listing
              </button>
            </div>
          )}

          {/* ── Product Grid ── */}
          {sellerProducts && sellerProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-7 pb-24">
              {sellerProducts.map((product) => {
                const imageUrl =
                  product.images && product.images.length > 0
                    ? product.images[0].url
                    : "/snitch_editorial_warm.png";

                return (
                  <div
                    onClick={() => {
                      navigate(`/seller/product/${product._id}`);
                    }}
                    key={product._id}
                    className="group cursor-pointer flex flex-col"
                  >
                    {/* Image Container */}
                    <div
                      className="aspect-[3/4] overflow-hidden mb-5"
                      style={{ backgroundColor: "#f5f3f0" }}
                    >
                      <img
                        src={imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex flex-col gap-2 flex-1">
                      {product.category && (
                        <span
                          className="text-xs uppercase tracking-[0.16em] font-semibold"
                          style={{ color: "#C9A96E" }}
                        >
                          {product.category}
                        </span>
                      )}

                      <div className="flex items-start justify-between gap-4">
                        <h3
                          className="text-xl sm:text-2xl font-semibold leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            color: "#1b1c1a",
                          }}
                        >
                          {product.title}
                        </h3>
                      </div>

                      <p
                        className="text-sm font-medium line-clamp-2 leading-relaxed"
                        style={{ color: "#7A6E63" }}
                      >
                        {product.description}
                      </p>

                      <div className="mt-auto pt-2">
                        <span
                          className="text-sm sm:text-base uppercase tracking-[0.14em] font-semibold"
                          style={{ color: "#1b1c1a" }}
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
            <section className="relative left-1/2 flex min-h-[calc(100vh-8rem)] w-screen -translate-x-1/2 flex-col items-center justify-center px-6 py-12 text-center text-[#1b1c1a] sm:px-8 lg:min-h-[calc(100vh-5.5rem)]">
              <h2 className="text-2xl font-semibold sm:text-3xl">
                Welcome aboard, {firstName}! 👋
              </h2>

              <p className="mt-5 text-lg font-medium leading-relaxed text-[#1b1c1a] sm:text-xl">
                Your store. Your vision. Your success.
              </p>
              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#7A6E63] sm:text-base">
                "Your business deserves the spotlight. Manage, grow, and take
                your store to the next level with SNITCH."
              </p>
              <button
                type="button"
                onClick={handleNewListing}
                className="mt-10 min-w-56 bg-[#1b1c1a] px-10 py-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] cursor-pointer"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                New Listing
              </button>
            </section>
          )}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
