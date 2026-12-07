import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { useCart } from "../../cart/hook/useCart";
import Toast from "../../Shared/Components/Toast";
import { toggleWishlistProduct } from "../../wishlist/state/wishlist.slice";

const COLOR_SWATCH_MAP = {
  black: "#1b1c1a",
  white: "#ffffff",
  ivory: "#f7f3eb",
  cream: "#f3ead8",
  beige: "#e5d8c5",
  sand: "#dcd0bc",
  khaki: "#c3b091",
  camel: "#c19a6b",
  tan: "#d2b48c",
  brown: "#6f4e37",
  coffee: "#5c4033",
  mocha: "#7b5e4b",
  charcoal: "#36454f",
  grey: "#8b8b8b",
  gray: "#8b8b8b",
  silver: "#c0c0c0",
  olive: "#556b2f",
  sage: "#9caf88",
  green: "#2f6b47",
  emerald: "#1b6b4d",
  navy: "#1e293b",
  blue: "#2563eb",
  sky: "#87ceeb",
  denim: "#3b5998",
  maroon: "#6b1d2f",
  burgundy: "#6b1d2f",
  wine: "#722f37",
  red: "#b91c1c",
  rust: "#b7410e",
  terracotta: "#c25e40",
  orange: "#ea580c",
  yellow: "#eab308",
  mustard: "#ca8a04",
  gold: "#c9a96e",
  pink: "#ec4899",
  rose: "#e11d48",
  purple: "#7e22ce",
  lavender: "#b57edc",
  teal: "#0f766e",
};

const getSwatchColor = (colorName) => {
  if (!colorName) return "#d0c5b5";
  const normalized = colorName.trim().toLowerCase();
  if (COLOR_SWATCH_MAP[normalized]) return COLOR_SWATCH_MAP[normalized];

  const matchedKey = Object.keys(COLOR_SWATCH_MAP).find((key) =>
    normalized.includes(key),
  );
  if (matchedKey) return COLOR_SWATCH_MAP[matchedKey];

  if (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("color", normalized)
  ) {
    return normalized;
  }
  return "#d0c5b5";
};

const countWords = (text) => {
  if (!text) return 0;
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

const ProductDetail = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [cartMessage, setCartMessage] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [addingRecommendedProductId, setAddingRecommendedProductId] =
    useState(null);
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const thumbnailRailRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const products = useSelector((state) => state.product.products);
  const wishlistProducts = useSelector((state) => state.wishlist);
  const { handleGetProductById, handleGetAllProducts } = useProduct();
  const { handleAddItem } = useCart();

  const showToast = useCallback((message) => {
    setToast({ id: ++toastSequence.current, message });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let isActive = true;

    async function fetchProductDetails() {
      try {
        const data = await handleGetProductById(productId);
        if (!isActive) return;
        const loadedProduct = data?.product || data;
        setProduct(loadedProduct);
        setSelectedImage(0);
        setCartMessage("");
        setSelectedAttributes(
          loadedProduct?.variants?.length > 0
            ? loadedProduct.variants[0].attributes || {}
            : {},
        );
      } catch (error) {
        console.error("Failed to fetch product details", error);
      }
    }

    fetchProductDetails();
    return () => {
      isActive = false;
    };
  }, [productId, handleGetProductById]);

  useEffect(() => {
    if (products.length > 0) return;

    handleGetAllProducts().catch((error) => {
      console.error("Failed to load recommended products", error);
    });
  }, [handleGetAllProducts, products.length]);

  const activeVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return product.variants.find((v) => {
      if (!v.attributes) return false;
      const vKeys = Object.keys(v.attributes);
      const sKeys = Object.keys(selectedAttributes);
      const isMatch = vKeys.every(
        (k) => v.attributes[k] === selectedAttributes[k],
      );
      return vKeys.length === sKeys.length && isMatch;
    });
  }, [product, selectedAttributes]);

  const availableAttributes = useMemo(() => {
    if (!product?.variants) return {};
    const attrs = {};
    product.variants.forEach((variant) => {
      if (variant.attributes) {
        Object.entries(variant.attributes).forEach(([key, value]) => {
          if (!attrs[key]) attrs[key] = new Set();
          attrs[key].add(value);
        });
      }
    });
    Object.keys(attrs).forEach((key) => {
      attrs[key] = Array.from(attrs[key]);
    });
    return attrs;
  }, [product]);

  const recommendedProducts = useMemo(() => {
    if (!product) return [];

    const otherProducts = products.filter(
      (item) => String(item._id) !== String(product._id),
    );
    const matchingCategory = otherProducts.filter(
      (item) =>
        product.category &&
        String(item.category).toLowerCase() ===
          String(product.category).toLowerCase(),
    );

    return [
      ...matchingCategory,
      ...otherProducts.filter((item) => !matchingCategory.includes(item)),
    ].slice(0, 5);
  }, [product, products]);

  const isWishlisted = wishlistProducts.some(
    (item) => String(item._id) === String(product?._id),
  );

  const handleAttributeChange = (attrName, value) => {
    const newAttrs = { ...selectedAttributes, [attrName]: value };

    const exactMatch = product.variants.find((v) => {
      const vAttrs = v.attributes || {};
      return (
        Object.keys(newAttrs).every((k) => newAttrs[k] === vAttrs[k]) &&
        Object.keys(vAttrs).every((k) => newAttrs[k] === vAttrs[k])
      );
    });

    if (exactMatch) {
      setSelectedAttributes(exactMatch.attributes);
    } else {
      const fallbackVariant = product.variants.find(
        (v) => v.attributes && v.attributes[attrName] === value,
      );
      if (fallbackVariant) {
        setSelectedAttributes(fallbackVariant.attributes);
      } else {
        setSelectedAttributes(newAttrs);
      }
    }
    setSelectedImage(0);
  };

  if (!product) {
    return (
      <div
        className="min-h-screen flex items-center justify-center selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: "var(--snitch-bg)", fontFamily: "'Inter', sans-serif" }}
      >
        <p
          style={{ color: "var(--snitch-text-muted)" }}
          className="text-sm uppercase tracking-[0.2em] font-semibold animate-pulse"
        >
          Retrieving piece...
        </p>
      </div>
    );
  }

  const displayImages =
    activeVariant?.images && activeVariant.images.length > 0
      ? activeVariant.images
      : product.images && product.images.length > 0
        ? product.images
        : [{ url: "/snitch_editorial_warm.png" }];

  const safeSelectedImage =
    selectedImage < displayImages.length ? selectedImage : 0;

  const selectImage = (index) => {
    setSelectedImage(index);
    thumbnailRailRef.current?.children[index]?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: "smooth",
    });
  };

  const scrollThumbnails = (direction) => {
    const rail = thumbnailRailRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.7, 160),
      behavior: "smooth",
    });
  };

  const displayPrice = activeVariant?.price?.amount
    ? activeVariant.price
    : product.price;

  const colorAttrEntry = Object.entries(availableAttributes).find(
    ([key]) => key.toLowerCase() === "color",
  );
  const sizeAttrEntry = Object.entries(availableAttributes).find(
    ([key]) => key.toLowerCase() === "size",
  );
  const otherAttrEntries = Object.entries(availableAttributes).filter(
    ([key]) => key.toLowerCase() !== "color" && key.toLowerCase() !== "size",
  );

  const selectedColorName = colorAttrEntry
    ? selectedAttributes[colorAttrEntry[0]] || colorAttrEntry[1][0]
    : "";
  const descriptionWordCount = countWords(product.description);

  const addActiveVariantToCart = async () => {
    if (!activeVariant) {
      setCartMessage("This product has no available variant to add to cart.");
      return false;
    }

    setCartMessage("");
    setIsAddingToCart(true);

    try {
      await handleAddItem({
        productId: product._id,
        variantId: activeVariant._id,
      });
      return true;
    } catch (error) {
      setCartMessage(
        error.response?.data?.message || "Unable to add this item to cart.",
      );
      return false;
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleAddToCart = async () => {
    if (await addActiveVariantToCart()) {
      showToast("Cart updated successfully");
    }
  };

  const handleBuyNow = async () => {
    if (await addActiveVariantToCart()) {
      navigate("/cart", {
        state: { toastMessage: "Cart updated successfully" },
      });
    }
  };

  const handleRecommendedAddToCart = async (item) => {
    const variant =
      item.variants?.find((itemVariant) => Number(itemVariant.stock) > 0) ||
      item.variants?.[0];
    const stock = Number(variant?.stock);

    if (!variant || (Number.isFinite(stock) && stock <= 0)) {
      showToast("Oops! This item is sold out");
      return;
    }

    setAddingRecommendedProductId(item._id);
    try {
      await handleAddItem({
        productId: item._id,
        variantId: variant._id,
      });
      showToast("Cart updated successfully");
    } catch (error) {
      console.error("Failed to add recommended product to cart", error);
      showToast(
        error.response?.data?.message || "Unable to add this item to cart.",
      );
    } finally {
      setAddingRecommendedProductId(null);
    }
  };

  return (
    <>
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
      />

      <div
        className="flex min-h-[calc(100vh-5.5rem)] w-full flex-col selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "var(--snitch-bg)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <main className="w-full flex-1 px-4 pb-16 pt-6 sm:px-8 lg:px-12 xl:px-16">
          {/* ── Top Two-Column Product Showcase ── */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,480px)_1fr] lg:gap-12 xl:grid-cols-[minmax(0,520px)_1fr] xl:gap-16">
            {/* ── LEFT DIV: Framed Gallery with Top Lines, Main Image, Bottom Scrollable Mini Images ── */}
            <div className="w-full rounded-2xl border border-[#d0c5b5] bg-[#ffffff] p-4 sm:p-5">
              {/* Top Slider Lines */}
              <div
                className="mb-4 flex items-center gap-2.5"
                role="tablist"
                aria-label="Product image slides"
              >
                {displayImages.map((_, index) => {
                  const isActive = safeSelectedImage === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show image ${index + 1}`}
                      onClick={() => selectImage(index)}
                      className="flex-1 py-2 cursor-pointer group focus:outline-none"
                    >
                      <span
                        className={`block w-full rounded-full transition-all duration-300 ${
                          isActive
                            ? "h-[4px] bg-[#1b1c1a] dark:bg-[#f5f2eb]"
                            : "h-[1.5px] bg-[#d0c5b5] group-hover:bg-[#7A6E63] dark:bg-[#36332c] dark:group-hover:bg-[#a39b8e]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Main Image */}
              <div
                className="relative aspect-[4/5] max-h-[470px] w-full overflow-hidden rounded-xl"
                style={{ backgroundColor: "var(--snitch-surface-soft)" }}
              >
                <img
                  src={
                    displayImages[safeSelectedImage]?.url ||
                    displayImages[0].url
                  }
                  alt={product.title}
                  className="h-full w-full object-cover transition-opacity duration-300"
                />
              </div>

              {/* Bottom Scrollable Mini Images (3 visible across, scroll left/right) */}
              <div className="relative mt-4 flex items-center gap-2">
                {displayImages.length > 3 && (
                  <button
                    type="button"
                    aria-label="Scroll thumbnails left"
                    onClick={() => scrollThumbnails(-1)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d0c5b5] bg-[#fbf9f6] text-[#1b1c1a] transition-colors hover:border-[#C9A96E] hover:bg-[#f5f3f0] cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                      className="h-4 w-4"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                )}

                <div
                  ref={thumbnailRailRef}
                  className="flex flex-1 gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1 [&::-webkit-scrollbar]:hidden"
                  style={{ scrollbarWidth: "none" }}
                >
                  {displayImages.map((image, index) => {
                    const isActive = safeSelectedImage === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        aria-label={`Select product thumbnail ${index + 1}`}
                        onClick={() => selectImage(index)}
                        className={`w-[calc((100%-1.5rem)/3)] flex-none snap-start aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer ${
                          isActive
                            ? "border-[#1b1c1a] ring-2 ring-[#1b1c1a]/20 opacity-100 dark:border-[#C9A96E] dark:ring-[#C9A96E]/30"
                            : "border-[#d0c5b5] opacity-75 hover:opacity-100 hover:border-[#C9A96E]"
                        }`}
                        style={{ backgroundColor: "var(--snitch-surface-soft)" }}
                      >
                        <img
                          src={image.url}
                          alt={`Thumbnail ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                {displayImages.length > 3 && (
                  <button
                    type="button"
                    aria-label="Scroll thumbnails right"
                    onClick={() => scrollThumbnails(1)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d0c5b5] bg-[#fbf9f6] text-[#1b1c1a] transition-colors hover:border-[#C9A96E] hover:bg-[#f5f3f0] cursor-pointer"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                      className="h-4 w-4"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* ── RIGHT DIV: Product Name, Price, Color, Select Size, Add to Cart + Heart, Description ── */}
            <div className="flex w-full flex-col gap-6 pt-1">
              {/* Product Name & Price */}
              <div>
                <h1 className="text-3xl font-semibold leading-tight text-[#1b1c1a] sm:text-4xl lg:text-5xl">
                  {product.title}
                </h1>
                <p className="mt-3 text-xl font-semibold uppercase tracking-[0.12em] text-[#1b1c1a] sm:text-2xl">
                  {displayPrice?.currency}{" "}
                  {displayPrice?.amount?.toLocaleString()}
                </p>
              </div>

              {/* Dynamic Color Selector */}
              {colorAttrEntry && (
                <div>
                  <p className="mb-3 text-sm font-semibold text-[#7A6E63] sm:text-base">
                    Color :{" "}
                    <span className="text-[#1b1c1a]">{selectedColorName}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {colorAttrEntry[1].map((colorVal) => {
                      const isSelected =
                        selectedAttributes[colorAttrEntry[0]] === colorVal;
                      return (
                        <button
                          key={colorVal}
                          type="button"
                          title={colorVal}
                          aria-label={`Select color ${colorVal}`}
                          aria-pressed={isSelected}
                          onClick={() =>
                            handleAttributeChange(colorAttrEntry[0], colorVal)
                          }
                          className={`h-9 w-9 rounded-full border transition-transform cursor-pointer ${
                            isSelected
                              ? "ring-2 ring-[#1b1c1a] ring-offset-2 ring-offset-[#fbf9f6] border-[#1b1c1a] scale-105 dark:ring-[#f5f2eb] dark:ring-offset-[#0b0b0a] dark:border-[#f5f2eb]"
                              : "border-[#d0c5b5] hover:scale-105 hover:border-[#1b1c1a] dark:hover:border-[#f5f2eb]"
                          }`}
                          style={{
                            backgroundColor: getSwatchColor(colorVal),
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Select Size */}
              {sizeAttrEntry && (
                <div>
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#7A6E63]">
                    Select Size
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {sizeAttrEntry[1].map((sizeVal) => {
                      const isSelected =
                        selectedAttributes[sizeAttrEntry[0]] === sizeVal;
                      return (
                        <button
                          type="button"
                          key={sizeVal}
                          onClick={() =>
                            handleAttributeChange(sizeAttrEntry[0], sizeVal)
                          }
                          aria-pressed={isSelected}
                          className={`min-w-14 h-12 rounded-xl border px-4 text-sm font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6] dark:border-[#f5f2eb] dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                              : "border-[#d0c5b5] bg-transparent text-[#1b1c1a] hover:border-[#1b1c1a] dark:hover:border-[#f5f2eb]"
                          }`}
                        >
                          {sizeVal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Any Other Attributes */}
              {otherAttrEntries.map(([attrName, values]) => (
                <div key={attrName}>
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#7A6E63]">
                    {attrName}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {values.map((val) => {
                      const isSelected = selectedAttributes[attrName] === val;
                      return (
                        <button
                          type="button"
                          key={val}
                          onClick={() => handleAttributeChange(attrName, val)}
                          aria-pressed={isSelected}
                          className={`min-w-14 h-12 rounded-xl border px-4 text-sm font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                            isSelected
                              ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6] dark:border-[#f5f2eb] dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                              : "border-[#d0c5b5] bg-transparent text-[#1b1c1a] hover:border-[#1b1c1a] dark:hover:border-[#f5f2eb]"
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Stock & Errors */}
              {activeVariant && activeVariant.stock !== undefined && (
                <div>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.16em] ${
                      activeVariant.stock > 0
                        ? "text-green-700 dark:text-green-400"
                        : "text-red-700 dark:text-red-400"
                    }`}
                  >
                    {activeVariant.stock > 0
                      ? `${activeVariant.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>
              )}

              {cartMessage && (
                <p className="text-sm font-medium text-red-700" role="status">
                  {cartMessage}
                </p>
              )}
              {!activeVariant && (
                <p className="text-sm font-medium text-red-700" role="status">
                  No available variant for this product.
                </p>
              )}

              {/* Add to Cart + Buy Now + Heart Icon */}
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <button
                  type="button"
                  disabled={!activeVariant || isAddingToCart}
                  className="h-14 flex-1 rounded-xl bg-[#1b1c1a] px-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] dark:hover:text-[#0b0b0a] cursor-pointer"
                  onClick={handleAddToCart}
                >
                  {isAddingToCart ? "Adding..." : "Add to Cart"}
                </button>
                <button
                  type="button"
                  disabled={!activeVariant || isAddingToCart}
                  className="h-14 flex-1 rounded-xl border-2 border-[#1b1c1a] bg-transparent px-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#1b1c1a] transition-colors hover:bg-[#1b1c1a] hover:text-[#fbf9f6] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#f5f2eb] dark:text-[#f5f2eb] dark:hover:bg-[#f5f2eb] dark:hover:text-[#0b0b0a] cursor-pointer"
                  onClick={handleBuyNow}
                >
                  {isAddingToCart ? "Processing..." : "Buy Now"}
                </button>
                <button
                  type="button"
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  aria-pressed={isWishlisted}
                  onClick={() => dispatch(toggleWishlistProduct(product))}
                  className={`flex h-14 w-14 flex-none items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    isWishlisted
                      ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6] dark:border-[#C9A96E] dark:bg-[#C9A96E] dark:text-[#0b0b0a]"
                      : "border-[#d0c5b5] bg-transparent text-[#1b1c1a] hover:border-[#1b1c1a] hover:bg-[#f5f3f0] dark:hover:border-[#C9A96E] dark:hover:bg-[#1a1a17]"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={isWishlisted ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                    className="h-6 w-6"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                  </svg>
                </button>
              </div>

              {/* Description Box */}
              <div className="rounded-2xl border border-[#d0c5b5] bg-[#ffffff] p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#7A6E63]">
                    Description
                  </h2>
                  <span className="text-xs font-semibold tabular-nums text-[#7A6E63]">
                    {descriptionWordCount}/50
                  </span>
                </div>
                <p className="text-base font-medium leading-relaxed text-[#1b1c1a]">
                  {product.description}
                </p>
              </div>
            </div>
          </div>

          {/* ── You May Also Like ── */}
          {recommendedProducts.length > 0 && (
            <section className="mt-16" aria-labelledby="recommendations-title">
              <div className="mb-8 flex items-end justify-between border-b border-[#e4e2df] pb-3">
                <h2
                  id="recommendations-title"
                  className="text-2xl font-semibold tracking-[0.14em] text-[#1b1c1a] sm:text-3xl"
                >
                  You may also like
                </h2>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A6E63]">
                  {recommendedProducts.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {recommendedProducts.map((item) => {
                  const imageUrl =
                    item.images?.[0]?.url ||
                    item.variants?.[0]?.images?.[0]?.url ||
                    "/snitch_editorial_warm.png";
                  const variant =
                    item.variants?.find(
                      (itemVariant) => Number(itemVariant.stock) > 0,
                    ) || item.variants?.[0];
                  const isSoldOut =
                    !variant ||
                    (Number.isFinite(Number(variant.stock)) &&
                      Number(variant.stock) <= 0);
                  const itemPrice =
                    variant?.price?.amount != null
                      ? variant.price
                      : item.price;

                  return (
                    <article
                      key={item._id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#d0c5b5] bg-[#fbf9f6] transition-shadow hover:shadow-md dark:bg-[#151513]"
                    >
                      <Link
                        to={`/product/${item._id}`}
                        className="aspect-[4/5] w-full overflow-hidden bg-[#f5f3f0]"
                      >
                        <img
                          src={imageUrl}
                          alt={item.title}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "/snitch_editorial_warm.png";
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col p-3.5 md:p-4">
                        <Link
                          to={`/product/${item._id}`}
                          className="mb-1.5 line-clamp-2 min-h-11 text-base font-semibold leading-snug text-[#1b1c1a] transition-colors hover:text-[#C9A96E] md:text-lg"
                          title={item.title}
                        >
                          {item.title}
                        </Link>
                        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#1b1c1a]">
                          {itemPrice?.currency}{" "}
                          {itemPrice?.amount != null
                            ? Number(itemPrice.amount).toLocaleString()
                            : ""}
                        </p>
                        <button
                          type="button"
                          disabled={
                            isSoldOut || addingRecommendedProductId !== null
                          }
                          onClick={() => handleRecommendedAddToCart(item)}
                          className="mt-auto h-11 w-full bg-[#1b1c1a] text-xs font-semibold uppercase tracking-[0.18em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-[#36332c] dark:bg-[#1e1d19] dark:text-[#f5f2eb] dark:hover:border-[#C9A96E] dark:hover:bg-[#C9A96E] dark:hover:text-[#0b0b0a] cursor-pointer"
                        >
                          {addingRecommendedProductId === item._id
                            ? "Adding..."
                            : isSoldOut
                              ? "Sold Out"
                              : "Add to Cart"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        {/* ── Sticky Bottom Footer ── */}
        <footer
          aria-label="Shopping benefits"
          className="sticky bottom-0 z-20 mt-auto grid w-full grid-cols-1 divide-y divide-[#e4e2df] border-t border-[#e4e2df] bg-[#f5f3f0] py-3 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          {[
            {
              title: "Complimentary Shipping",
              detail: "On orders over INR 15,000",
            },
            { title: "Easy Returns", detail: "Within 14 days of delivery" },
            { title: "Authenticity", detail: "100% guaranteed" },
          ].map((benefit) => (
            <div
              key={benefit.title}
              className="flex flex-col items-center justify-center gap-0.5 px-4 py-2 text-center"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1b1c1a]">
                {benefit.title}
              </h3>
              <p className="text-xs font-medium text-[#7A6E63]">
                {benefit.detail}
              </p>
            </div>
          ))}
        </footer>
      </div>
    </>
  );
};

export default ProductDetail;
