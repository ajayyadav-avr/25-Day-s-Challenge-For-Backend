import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { useCart } from "../../cart/hook/useCart";
import Toast from "../../Shared/Components/Toast";
import { toggleWishlistProduct } from "../../wishlist/state/wishlist.slice";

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
 

  async function fetchProductDetails() {
    try {
      const data = await handleGetProductById(productId);
      // Handle both cases depending on how API is structured
      setProduct(data?.product || data);
    } catch (error) {
      console.error("Failed to fetch product details", error);
    }
  }

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  useEffect(() => {
    if (products.length > 0) return;

    handleGetAllProducts().catch((error) => {
      console.error("Failed to load recommended products", error);
    });
  }, [handleGetAllProducts, products.length]);

  useEffect(() => {
    if (product?.variants?.length > 0) {
      setSelectedAttributes(product.variants[0].attributes || {});
    }
  }, [product]);

  const activeVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return product.variants.find((v) => {
      if (!v.attributes) return false;
      const vKeys = Object.keys(v.attributes);
      const sKeys = Object.keys(selectedAttributes);
      const isMatch = vKeys.every(
        (k) => v.attributes[k] === selectedAttributes[k],
      );
      // If they don't have exactly the same keys, they shouldn't perfectly match,
      // but we might only care about matching what's available.
      return vKeys.length === sKeys.length && isMatch;
    });
  }, [product, selectedAttributes]);

  //console.log({ product, activeVariant });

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

  useEffect(() => {
    setSelectedImage(0);
  }, [activeVariant]);

  const handleAttributeChange = (attrName, value) => {
    const newAttrs = { ...selectedAttributes, [attrName]: value };

    // Find if an exact match exists for this combination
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
      // Find any variant that has this newly selected attribute to fallback nicely
      const fallbackVariant = product.variants.find(
        (v) => v.attributes && v.attributes[attrName] === value,
      );
      if (fallbackVariant) {
        setSelectedAttributes(fallbackVariant.attributes);
      } else {
        setSelectedAttributes(newAttrs);
      }
    }
  };

  if (!product) {
    return (
      <div
        className="min-h-screen flex items-center justify-center selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: "#fbf9f6" }}
      >
        <p
          style={{ fontFamily: "'Inter', sans-serif", color: "#B5ADA3" }}
          className="text-[10px] uppercase tracking-[0.2em] font-medium animate-pulse"
        >
          Retrieving piece...
        </p>
      </div>
    );
  }

  //console.log(product);

  // Fallbacks
  const displayImages =
    activeVariant?.images && activeVariant.images.length > 0
      ? activeVariant.images
      : product.images && product.images.length > 0
        ? product.images
        : [{ url: "/snitch_editorial_warm.png" }];

  const navigateGallery = (direction) => {
    const nextIndex =
      (selectedImage + direction + displayImages.length) % displayImages.length;
    setSelectedImage(nextIndex);
    thumbnailRailRef.current?.children[nextIndex]?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  };

  const displayPrice = activeVariant?.price?.amount
    ? activeVariant.price
    : product.price;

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
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />

      <div
        className="min-h-screen w-full selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <main className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-8 sm:pt-6 lg:px-16 lg:pt-8 xl:px-24">
          <div
            className={`grid grid-cols-1 items-start gap-4 md:justify-center md:gap-3 ${
              displayImages.length > 1
                ? "md:grid-cols-[4rem_300px_300px]"
                : "md:grid-cols-[300px_300px]"
            }`}
          >
            {/* ── LEFT: Image Gallery ── */}
            <div className="flex w-full items-center justify-center gap-3 md:contents">
              {displayImages.length > 1 && (
                <div className="flex h-[376px] w-16 flex-none flex-col gap-2 md:h-[376px] md:w-16">
                  <div
                    ref={thumbnailRailRef}
                    className="flex h-[344px] flex-none flex-col gap-1 overflow-y-auto overscroll-contain"
                  >
                    {displayImages.map((image, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={`View product image ${index + 1}`}
                        onClick={() => setSelectedImage(index)}
                        className={`h-[112px] w-full flex-none overflow-hidden border-b border-[#fbf9f6] transition-opacity duration-300 ${selectedImage === index ? "opacity-100 ring-1 ring-[#C9A96E] ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                        style={{
                          backgroundColor: "#f5f3f0",
                          "--tw-ring-offset-color": "#fbf9f6",
                        }}
                      >
                        <img
                          src={image.url}
                          alt={`View ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex h-6 flex-none justify-center gap-1">
                    <button
                      type="button"
                      aria-label="Show previous product image"
                      onClick={() => navigateGallery(-1)}
                      className="flex h-6 w-6 items-center justify-center border border-[#d0c5b5] text-[#1b1c1a] transition-colors hover:border-[#C9A96E] hover:bg-[#f5f3f0]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        aria-hidden="true"
                        className="h-3 w-3"
                      >
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-label="Show next product image"
                      onClick={() => navigateGallery(1)}
                      className="flex h-6 w-6 items-center justify-center border border-[#d0c5b5] text-[#1b1c1a] transition-colors hover:border-[#C9A96E] hover:bg-[#f5f3f0]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        aria-hidden="true"
                        className="h-3 w-3"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* Main Image */}
              <div
                className="relative aspect-[4/5] w-full max-w-[300px] min-w-0 flex-1 overflow-hidden md:h-[375px] md:w-[300px] md:flex-none"
                style={{ backgroundColor: "#f5f3f0" }}
              >
                <img
                  src={
                    displayImages[selectedImage]?.url || displayImages[0].url
                  }
                  alt={product.title}
                  className="w-full h-full object-cover transition-opacity duration-500"
                />
              </div>
            </div>

            {/* ── RIGHT: Product Details ── */}
            <div className="flex w-full flex-col pt-1 md:w-[300px]">
              <h1
                className="mb-2 text-2xl font-light leading-tight"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: "#1b1c1a",
                }}
              >
                {product.title}
              </h1>

              <div className="mb-3">
                <span
                  className="text-sm font-medium uppercase tracking-[0.16em]"
                  style={{ color: "#1b1c1a" }}
                >
                  {displayPrice?.currency}{" "}
                  {displayPrice?.amount?.toLocaleString()}
                </span>
              </div>

              <div
                className="mb-3 h-px w-full"
                style={{ backgroundColor: "#e4e2df" }}
              />

              {/* Options/Variants */}
              {Object.entries(availableAttributes).map(([attrName, values]) => (
                <div key={attrName} className="mb-2">
                  <h3
                    className="mb-1 text-[10px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: "#C9A96E" }}
                  >
                    {attrName}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {values.map((val) => {
                      const isSelected = selectedAttributes[attrName] === val;
                      return (
                        <button
                          type="button"
                          key={val}
                          onClick={() => handleAttributeChange(attrName, val)}
                          className={`border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${isSelected ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]" : "border-[#d0c5b5] text-[#1b1c1a] hover:border-[#1b1c1a]"}`}
                          style={
                            isSelected ? {} : { backgroundColor: "transparent" }
                          }
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Stock Information */}
              {activeVariant && activeVariant.stock !== undefined && (
                <div className="mb-3">
                  <span
                    className={`text-[10px] font-medium uppercase tracking-[0.16em] ${activeVariant.stock > 0 ? "text-green-700" : "text-red-700"}`}
                  >
                    {activeVariant.stock > 0
                      ? `${activeVariant.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>
              )}

              {cartMessage && (
                <p
                  className="mb-2 text-xs text-red-700"
                  role="status"
                >
                  {cartMessage}
                </p>
              )}
              {!activeVariant && (
                <p className="mb-2 text-xs text-red-700" role="status">
                  No available variant for this product.
                </p>
              )}

              <div className="mb-3 flex gap-2">
                <button
                  type="button"
                  disabled={!activeVariant || isAddingToCart}
                  className="h-9 flex-1 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  style={{
                    backgroundColor: "#1b1c1a",
                    color: "#fbf9f6",
                    fontFamily: "'Inter', sans-serif",
                  }}
                  onMouseEnter={(event) => {
                    if (!activeVariant || isAddingToCart) return;
                    event.currentTarget.style.backgroundColor = "#C9A96E";
                    event.currentTarget.style.color = "#1b1c1a";
                  }}
                  onMouseLeave={(event) => {
                    event.currentTarget.style.backgroundColor = "#1b1c1a";
                    event.currentTarget.style.color = "#fbf9f6";
                  }}
                  onClick={handleAddToCart}
                >
                  {isAddingToCart ? "Adding..." : "Add to Cart"}
                </button>
                <button
                  type="button"
                  aria-label={
                    isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  aria-pressed={isWishlisted}
                  onClick={() => dispatch(toggleWishlistProduct(product))}
                  className={`flex h-9 w-9 flex-none items-center justify-center border transition-colors ${isWishlisted ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]" : "border-[#d0c5b5] text-[#1b1c1a] hover:border-[#1b1c1a] hover:bg-[#f5f3f0]"}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={isWishlisted ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                  </svg>
                </button>
              </div>

              <div className="rounded-sm border border-[#e4e2df] p-2">
                <h3
                  className="mb-1 text-[10px] font-medium uppercase tracking-[0.2em]"
                  style={{ color: "#C9A96E" }}
                >
                  Description
                </h3>
                <p
                  className="line-clamp-3 text-[11px] leading-4"
                  style={{ color: "#7A6E63" }}
                >
                  {product.description}
                </p>
              </div>

              <button
                type="button"
                disabled={!activeVariant || isAddingToCart}
                onClick={handleBuyNow}
                className="mt-2 self-end text-[10px] font-medium uppercase tracking-[0.14em] text-[#7A6E63] underline underline-offset-4 transition-colors hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAddingToCart ? "Processing..." : "Buy Now"}
              </button>
            </div>
          </div>

          {recommendedProducts.length > 0 && (
            <section className="mt-8" aria-labelledby="recommendations-title">
              <div className="mb-4 flex items-end justify-between border-b border-[#e4e2df] pb-2">
                <h2
                  id="recommendations-title"
                  className="text-2xl font-light leading-none text-[#1b1c1a]"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  You may also like
                </h2>
                <span className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#7A6E63]">
                  {recommendedProducts.length} selected
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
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

                  return (
                    <article
                      key={item._id}
                      className="group flex aspect-[4/5] flex-col overflow-hidden rounded-xl border border-[#e4e2df] bg-white"
                    >
                      <Link
                        to={`/product/${item._id}`}
                        className="min-h-0 flex-1 overflow-hidden bg-[#f5f3f0]"
                      >
                        <img
                          src={imageUrl}
                          alt={item.title}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src =
                              "/snitch_editorial_warm.png";
                          }}
                          className="h-full w-full scale-[1.02] object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>
                      <div className="flex h-28 flex-none flex-col p-2">
                        <Link
                          to={`/product/${item._id}`}
                          className="line-clamp-2 min-h-8 text-xs leading-4 text-[#1b1c1a] transition-colors hover:text-[#7A6E63]"
                          title={item.title}
                        >
                          {item.title}
                        </Link>
                        <p className="mb-1 mt-1 text-[10px] font-medium text-[#1b1c1a]">
                          {item.price?.currency}{" "}
                          {item.price?.amount?.toLocaleString()}
                        </p>
                        <button
                          type="button"
                          disabled={
                            isSoldOut || addingRecommendedProductId !== null
                          }
                          onClick={() => handleRecommendedAddToCart(item)}
                          className="mt-auto h-7 w-full bg-[#1b1c1a] text-[9px] font-medium uppercase tracking-[0.16em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {addingRecommendedProductId === item._id
                            ? "Adding..."
                            : isSoldOut
                              ? "Sold Out"
                              : "Add"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        <section
          aria-label="Shopping benefits"
          className="grid grid-cols-1 divide-y divide-[#e4e2df] bg-[#f5f3f0] py-3 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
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
              className="flex flex-col items-center justify-center gap-1 px-4 py-3 text-center"
            >
              <h3 className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#1b1c1a]">
                {benefit.title}
              </h3>
              <p className="text-[10px] text-[#7A6E63]">{benefit.detail}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
};

export default ProductDetail;
