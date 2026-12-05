import React, { useEffect } from "react";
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
  }, []);

  return (
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24">
          {sellerProducts?.length > 0 && (
            <div className="flex justify-end pb-10 pt-10">
              <button
                type="button"
                onClick={handleNewListing}
                className="w-full px-8 py-4 text-center text-[11px] font-medium uppercase tracking-[0.3em] transition-all duration-300 md:w-auto"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-24">
              {sellerProducts.map((product) => {
                const imageUrl =
                  product.images && product.images.length > 0
                    ? product.images[0].url
                    : "/snitch_editorial_warm.png"; // Fallback to our warm editorial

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
                      className="aspect-[4/5] overflow-hidden mb-6"
                      style={{ backgroundColor: "#f5f3f0" }}
                    >
                      <img
                        src={imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-4">
                        <h3
                          className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            color: "#1b1c1a",
                          }}
                        >
                          {product.title}
                        </h3>
                      </div>

                      <p
                        className="text-[12px] line-clamp-2 leading-relaxed"
                        style={{ color: "#7A6E63" }}
                      >
                        {product.description}
                      </p>

                      <div className="mt-2">
                        <span
                          className="text-[10px] uppercase tracking-[0.2em] font-medium"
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
              <h2
                className="text-2xl font-medium sm:text-3xl"
              >
                Welcome aboard, {firstName}! 👋
              </h2>

              <p
                className="mt-5 text-lg font-medium leading-relaxed text-[#1b1c1a] sm:text-xl"
              >
                Your store. Your vision. Your success.
              </p>
              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#7A6E63] sm:text-base">
                "Your business deserves the spotlight. Manage, grow, and take
                your store to the next level with SNITCH."
              </p>
              <button
                type="button"
                onClick={handleNewListing}
                className="mt-10 min-w-56 bg-[#1b1c1a] px-10 py-4 text-[11px] font-medium uppercase tracking-[0.25em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a]"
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
