import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";

const PRODUCT_CATEGORIES = [
  {
    name: "Shoes",
    terms: ["shoe", "sneaker", "footwear"],
    image: "/shoes.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
  {
    name: "Jacket",
    terms: ["jacket", "coat", "outerwear"],
    image: "/jacket.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
  {
    name: "Sweatshirt",
    terms: ["sweatshirt", "crewneck", "sweat shirt"],
    image: "/sweatshirt.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
  {
    name: "Cap",
    terms: ["cap", "hat"],
    image: "/cap.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
  {
    name: "Hoodies",
    terms: ["hoodie", "hooded"],
    image: "/hoodies.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
  {
    name: "Watch",
    terms: ["watch", "wristwatch"],
    image: "/watch.jpg",
    fallbackImage: "/snitch_editorial_warm.jpg",
    fallbackPosition: "center",
  },
];

const Home = () => {
  const products = useSelector((state) => state.product.products);
  const user = useSelector((state) => state.auth.user);
  const { handleGetAllProducts } = useProduct();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search")?.trim() ?? "";
  const [isLoadingProducts, setIsLoadingProducts] = useState(
    products.length === 0,
  );
  const [productsError, setProductsError] = useState("");
  const categoryCarouselRef = useRef(null);
  const [categoryScrollState, setCategoryScrollState] = useState({
    left: false,
    right: false,
  });

  useEffect(() => {
    let isActive = true;
    handleGetAllProducts()
      .catch((error) => {
        console.error("Failed to load products", error);
        if (isActive) {
          setProductsError("Unable to load products. Please try again.");
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingProducts(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const carousel = categoryCarouselRef.current;
    if (!carousel) return undefined;

    const updateScrollState = () => {
      const maxScrollLeft = carousel.scrollWidth - carousel.clientWidth;
      setCategoryScrollState({
        left: carousel.scrollLeft > 0,
        right: carousel.scrollLeft < maxScrollLeft - 1,
      });
    };

    updateScrollState();
    carousel.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      carousel.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/" || location.hash !== "#categories") {
      return undefined;
    }

    const categorySection = document.getElementById("categories");
    if (!categorySection) return undefined;

    const scrollToCategories = () =>
      categorySection.scrollIntoView({ behavior: "smooth", block: "start" });
    const bannerImage = document.querySelector("header img");

    if (!bannerImage || bannerImage.complete) {
      const animationFrame = window.requestAnimationFrame(scrollToCategories);
      return () => window.cancelAnimationFrame(animationFrame);
    }

    bannerImage.addEventListener("load", scrollToCategories, { once: true });
    bannerImage.addEventListener("error", scrollToCategories, { once: true });

    return () => {
      bannerImage.removeEventListener("load", scrollToCategories);
      bannerImage.removeEventListener("error", scrollToCategories);
    };
  }, [location.hash, location.pathname]);

  const matchingProducts = useMemo(() => {
    const availableProducts = Array.isArray(products) ? products : [];
    if (!searchTerm) return availableProducts;

    const normalize = (text) =>
      String(text ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    const searchTerms = normalize(searchTerm).split(/\s+/).filter(Boolean);

    if (searchTerms.length === 0) return availableProducts;

    return availableProducts.filter((product) => {
      const variantAttributes = (product.variants ?? []).flatMap((variant) =>
        Object.entries(variant.attributes ?? {}).flat(),
      );
      const searchableText = normalize(
        [
          product.title,
          product.description,
          product.category,
          product.brand,
          ...(product.tags ?? []),
          ...variantAttributes,
        ].join(" "),
      );

      return searchTerms.every((term) => searchableText.includes(term));
    });
  }, [products, searchTerm]);

  const categoryCards = useMemo(() => {
    const categories = [...PRODUCT_CATEGORIES];
    const categoryNames = new Set(
      categories.map((category) => category.name.trim().toLowerCase()),
    );

    products.forEach((product) => {
      const name =
        typeof product.category === "string" ? product.category.trim() : "";
      const normalizedName = name.toLowerCase();
      if (!name || categoryNames.has(normalizedName)) return;

      categoryNames.add(normalizedName);
      categories.push({
        name,
        terms: [normalizedName],
        fallbackImage: "/snitch_editorial_warm.jpg",
        fallbackPosition: "center",
      });
    });

    return categories;
  }, [products]);

  const scrollCategories = (direction) => {
    const carousel = categoryCarouselRef.current;
    const firstCard = carousel?.querySelector("[data-category-card]");
    if (!carousel || !firstCard) return;

    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
    carousel.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  };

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
        <div
          id="products"
          className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24"
        >
          {/* ── Hero / Header ── */}
          {searchTerm ? (
            <div className="pt-14 pb-10">
              <span
                className="text-[10px] uppercase tracking-[0.24em] font-medium"
                style={{ color: "#C9A96E" }}
              >
                Search results
              </span>
              <h1
                className="mt-3 text-4xl lg:text-5xl font-light"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                “{searchTerm}”
              </h1>
            </div>
          ) : (
            <header
              className="relative left-1/2 w-screen -translate-x-1/2 bg-[#fbf9f6] pb-12 pt-[4.5rem] md:pt-14"
            >
              <img
                src="/snitch-home-banner.jpg"
                alt="Snitch streetwear collection"
                className="block h-auto w-full"
              />
            </header>
          )}

          {!searchTerm && (
            <section
              id="categories"
              aria-label="Product categories"
              className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-36 bg-[#fbf9f6] pb-14 md:scroll-mt-24"
            >
              <div className="px-4 sm:px-8 lg:px-16 xl:px-24">
                <div className="group relative">
                  <div
                    ref={categoryCarouselRef}
                    className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth py-1 [&::-webkit-scrollbar]:hidden"
                    style={{ scrollbarWidth: "none" }}
                    aria-label="Browse product categories"
                  >
                    {categoryCards.map((category) => {
                      const matchingProduct = products.find((product) => {
                        const productText = [
                          product.title,
                          product.description,
                          product.category,
                          ...(product.tags ?? []),
                        ]
                          .join(" ")
                          .toLowerCase();

                        return category.terms.some((term) =>
                          productText.includes(term),
                        );
                      });
                      const productImageUrl = matchingProduct?.images?.[0]?.url;
                      const imageUrl =
                        category.image ??
                        productImageUrl ??
                        category.fallbackImage;

                      return (
                        <article
                          key={category.name}
                          data-category-card
                          className="group/card relative aspect-[4/5] w-[80%] flex-none snap-start overflow-hidden rounded-2xl bg-[#f5f3f0] sm:w-[calc(50%_-_0.75rem)] md:w-[calc(33.333%_-_1rem)] lg:w-[calc(25%_-_1.125rem)]"
                        >
                          <img
                            src={imageUrl}
                            alt=""
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = category.fallbackImage;
                              event.currentTarget.style.objectPosition =
                                category.fallbackPosition;
                            }}
                            style={{
                              objectPosition: category.image || productImageUrl
                                ? "center"
                                : category.fallbackPosition,
                            }}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 border-t border-[#e4e2df] bg-[#fbf9f6]/95 px-4 py-4">
                            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#1b1c1a]">
                              {category.name}
                            </h3>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {categoryScrollState.left && (
                    <button
                      type="button"
                      onClick={() => scrollCategories(-1)}
                      className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#e4e2df] bg-[#fbf9f6] text-[#1b1c1a] shadow-md transition-opacity focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                      aria-label="Scroll categories left"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                  )}

                  {categoryScrollState.right && (
                    <button
                      type="button"
                      onClick={() => scrollCategories(1)}
                      className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#e4e2df] bg-[#fbf9f6] text-[#1b1c1a] shadow-md transition-opacity focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                      aria-label="Scroll categories right"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ── Product Grid ── */}
          {isLoadingProducts && products.length === 0 ? (
            <div className="py-24 text-center text-sm" style={{ color: "#7A6E63" }}>
              Loading products...
            </div>
          ) : productsError && products.length === 0 ? (
            <div className="py-24 text-center text-sm text-red-600" role="alert">
              {productsError}
            </div>
          ) : matchingProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-32">
              {matchingProducts.map((product) => {
                const imageUrl =
                  product.images && product.images.length > 0
                    ? product.images[0].url
                    : "/snitch_editorial_warm.png"; // Fallback

                return (
                  <div
                    onClick={() => navigate(`/product/${product._id}`)}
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
                      <h3
                        className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                        style={{
                          fontFamily: "'Cormorant Garamond', serif",
                          color: "#1b1c1a",
                        }}
                      >
                        {product.title}
                      </h3>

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
          ) : searchTerm ? (
            <div className="py-24 text-center flex flex-col items-center">
              <h2
                className="text-2xl mb-4"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                No product found.
              </h2>
            </div>
          ) : (
            <div className="py-24 text-center flex flex-col items-center">
              <h2
                className="text-2xl mb-4"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                No pieces available.
              </h2>
              <p
                className="max-w-md mx-auto text-sm leading-relaxed"
                style={{ color: "#7A6E63" }}
              >
                We are currently preparing our next collection. Please check
                back later.
              </p>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <footer
          className="border-t py-12 text-center"
          style={{ borderColor: "#e4e2df" }}
        >
          <span
            className="text-[10px] uppercase tracking-[0.35em]"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#C9A96E",
            }}
          >
            Snitch. © {new Date().getFullYear()}
          </span>
        </footer>
      </div>
    </>
  );
};

export default Home;
