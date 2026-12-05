import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { useCart } from "../../cart/hook/useCart";
import Toast from "../../Shared/Components/Toast";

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
  const cartItems = useSelector((state) => state.cart?.items ?? []);
  const user = useSelector((state) => state.auth.user);
  const isAuthLoading = useSelector((state) => state.auth.loading);
  const { handleGetAllProducts } = useProduct();
  const {
    handleAddItem,
    handleGetCart,
    handleIncrementCartItem,
    handleDecrementCartItem,
    handleRemoveCartItem,
  } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search")?.trim() ?? "";
  const [isLoadingProducts, setIsLoadingProducts] = useState(
    products.length === 0,
  );
  const [productsError, setProductsError] = useState("");
  const [cartError, setCartError] = useState(null);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);
  const [pendingProductId, setPendingProductId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const categoryCarouselRef = useRef(null);
  const [categoryScrollState, setCategoryScrollState] = useState({
    left: false,
    right: false,
  });

  const showToast = useCallback((message) => {
    setToast({ id: ++toastSequence.current, message });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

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
  }, [handleGetAllProducts]);

  useEffect(() => {
    if (isAuthLoading || user?.role !== "buyer") return;

    handleGetCart().catch((error) => {
      console.error("Failed to load the cart", error);
    });
  }, [handleGetCart, isAuthLoading, user?.role]);

  useEffect(() => {
    if (!isAuthPromptOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsAuthPromptOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthPromptOpen]);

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

  const getCartQuantity = (product, variant) =>
    Number(
      cartItems.find(
        (item) =>
          String(item.product?._id ?? item.product) === String(product._id) &&
          String(item.variant) === String(variant?._id),
      )?.quantity ?? 0,
    );

  const handleAddToCart = async (product, variant) => {
    if (!variant) {
      setCartError({
        productId: product._id,
        message: "This product has no available variant yet.",
      });
      return;
    }

    setCartError(null);
    setPendingProductId(product._id);
    try {
      await handleAddItem({
        productId: product._id,
        variantId: variant._id,
      });
      showToast("Cart updated successfully");
    } catch (error) {
      if (error.response?.status === 401) {
        setIsAuthPromptOpen(true);
        return;
      }

      setCartError({
        productId: product._id,
        message:
          error.response?.data?.message ||
          "Unable to add this item to cart. Please try again.",
      });
    } finally {
      setPendingProductId(null);
    }
  };

  const handleQuantityChange = async (product, variant, direction) => {
    setCartError(null);
    setPendingProductId(product._id);
    try {
      const item = { productId: product._id, variantId: variant._id };
      if (direction === "increase") {
        await handleIncrementCartItem(item);
      } else if (getCartQuantity(product, variant) === 1) {
        await handleRemoveCartItem(item);
      } else {
        await handleDecrementCartItem(item);
      }
      showToast("Cart updated successfully");
    } catch (error) {
      if (error.response?.status === 401) {
        setIsAuthPromptOpen(true);
        return;
      }

      setCartError({
        productId: product._id,
        message:
          error.response?.data?.message ||
          "Unable to update this item. Please try again.",
      });
    } finally {
      setPendingProductId(null);
    }
  };

  return (
    <>
      {isAuthPromptOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1b1c1a]/50 px-4"
          onClick={() => setIsAuthPromptOpen(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cart-auth-title"
            aria-describedby="cart-auth-description"
            className="relative w-full max-w-md bg-[#fbf9f6] p-8 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAuthPromptOpen(false)}
              className="absolute right-4 top-4 text-2xl leading-none text-[#7A6E63] hover:text-[#1b1c1a]"
              aria-label="Close sign-up prompt"
              autoFocus
            >
              ×
            </button>
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.24em] text-[#C9A96E]">
              Sign-up required
            </p>
            <h2
              id="cart-auth-title"
              className="mb-3 text-3xl font-light text-[#1b1c1a]"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Sign up to continue
            </h2>
            <p
              id="cart-auth-description"
              className="mb-7 text-sm leading-relaxed text-[#7A6E63]"
            >
              Please sign up to add products to your cart.
            </p>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="bg-[#1b1c1a] px-5 py-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a]"
              >
                Sign up
              </button>
            </div>
          </div>
        </div>
      )}
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
      />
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
            <section
              aria-label="Collection"
              className="relative left-1/2 w-screen -translate-x-1/2 pb-32"
            >
              <div className="px-4 sm:px-8 lg:px-16 xl:px-24">
                {!searchTerm && (
                  <h2
                    className="mb-8 text-center text-3xl font-semibold tracking-[0.2em] text-[#1b1c1a] sm:text-[2rem]"
                    style={{ fontFamily: "'Cormorant Garamond', serif" }}
                  >
                    Collection
                  </h2>
                )}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {matchingProducts.map((product) => {
                  const imageUrl =
                    product.images && product.images.length > 0
                      ? product.images[0].url
                      : "/snitch_editorial_warm.png";
                  const existingCartItem = cartItems.find(
                    (item) =>
                      String(item.product?._id ?? item.product) ===
                      String(product._id),
                  );
                  const variant =
                    product.variants?.find(
                      (productVariant) =>
                        String(productVariant._id) ===
                        String(existingCartItem?.variant),
                    ) ??
                    product.variants?.find(
                      (productVariant) => Number(productVariant.stock) > 0,
                    ) ??
                    product.variants?.[0];
                  const quantity = getCartQuantity(product, variant);
                  const stock = variant?.stock;
                  const isAtStockLimit =
                    stock !== undefined &&
                    stock !== null &&
                    Number.isFinite(Number(stock)) &&
                    Number(stock) <= quantity;
                  const isPending = pendingProductId !== null;

                  return (
                    <article
                      onClick={() => navigate(`/product/${product._id}`)}
                      key={product._id}
                      className="group flex aspect-[4/5] cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#d0c5b5] bg-[#fbf9f6] transition-shadow hover:shadow-md"
                    >
                      <div
                        className="min-h-0 flex-1 overflow-hidden"
                        style={{ backgroundColor: "#f5f3f0" }}
                      >
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>

                      <div className="flex flex-none flex-col p-3 md:p-4">
                        <h3
                          className="mb-3 line-clamp-2 min-h-10 text-base leading-snug transition-colors duration-300 group-hover:text-[#C9A96E] md:text-lg"
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            color: "#1b1c1a",
                          }}
                        >
                          {product.title}
                        </h3>

                        <div className="mt-auto border-t border-[#e4e2df] pt-2">
                          {quantity > 0 ? (
                            <div
                              className="flex h-11 items-center justify-between"
                              onClick={(event) => event.stopPropagation()}
                              aria-label={`Quantity for ${product.title}`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    product,
                                    variant,
                                    "decrease",
                                  )
                                }
                                disabled={isPending}
                                className="flex h-10 w-10 items-center justify-center border border-[#d0c5b5] text-lg text-[#1b1c1a] transition-colors hover:bg-[#eae8e5] disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Decrease ${product.title} quantity`}
                              >
                                −
                              </button>
                              <span
                                className="min-w-8 text-center text-sm font-medium text-[#1b1c1a]"
                                aria-live="polite"
                              >
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantityChange(
                                    product,
                                    variant,
                                    "increase",
                                  )
                                }
                                disabled={isPending || isAtStockLimit}
                                className="flex h-10 w-10 items-center justify-center border border-[#d0c5b5] text-lg text-[#1b1c1a] transition-colors hover:bg-[#eae8e5] disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Increase ${product.title} quantity`}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleAddToCart(product, variant);
                              }}
                              disabled={
                                isPending || !variant || isAtStockLimit
                              }
                              className="h-11 w-full bg-[#1b1c1a] text-[10px] font-medium uppercase tracking-[0.2em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {!variant
                                ? "Unavailable"
                                : isAtStockLimit
                                  ? "Sold Out"
                                  : "Add"}
                            </button>
                          )}
                          {cartError?.productId === product._id && (
                            <p
                              className="mt-2 text-center text-xs text-red-600"
                              role="alert"
                            >
                              {cartError.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
                </div>
              </div>
            </section>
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
