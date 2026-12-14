import { useCallback, useEffect, useRef, useState } from "react";
import { useProduct } from "../hooks/useProduct";
import { useParams } from "react-router";
import Toast from "../../Shared/Components/Toast";

const AVAILABLE_SIZES = ["S", "M", "L", "XL", "XXL"];
const MAX_VARIANT_IMAGES = 7;

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

const SellerProductDetails = () => {
  const [product, setProduct] = useState(null);
  const [localVariants, setLocalVariants] = useState([]);
  const [selectedMainImage, setSelectedMainImage] = useState(0);
  const [isAddingVariant, setIsAddingVariant] = useState(false);
  const [isSavingVariant, setIsSavingVariant] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [variantColor, setVariantColor] = useState("");
  const [sizeError, setSizeError] = useState("");
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const fileInputRef = useRef(null);

  const [newVariant, setNewVariant] = useState({
    images: [],
    stock: 0,
  });

  const { productId } = useParams();
  const { handleGetProductById, handleAddProductVariant } = useProduct();

  const showToast = useCallback((message, variant = "error") => {
    setToast({ id: ++toastSequence.current, message, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let isActive = true;

    async function loadProductDetails() {
      setLoading(true);
      try {
        const data = await handleGetProductById(productId);
        if (!isActive) return;
        const prod = data?.product || data;
        setProduct(prod);
        setSelectedMainImage(0);
        setLocalVariants(prod?.variants || []);
      } catch (error) {
        console.error("Failed to fetch product details", error);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadProductDetails();
    return () => {
      isActive = false;
    };
  }, [productId, handleGetProductById]);

  const handleStockChange = (index, newStock) => {
    const updatedVariants = [...localVariants];
    updatedVariants[index] = {
      ...updatedVariants[index],
      stock: Number(newStock),
    };
    setLocalVariants(updatedVariants);
  };

  const toggleSize = (size) => {
    setSizeError("");
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size],
    );
  };

  const resetVariantForm = () => {
    newVariant.images.forEach((img) => {
      if (img?.previewUrl) {
        URL.revokeObjectURL(img.previewUrl);
      }
    });
    setSelectedSizes([]);
    setVariantColor("");
    setSizeError("");
    setNewVariant({
      images: [],
      stock: 0,
    });
  };

  const handleAddNewVariant = async () => {
    if (selectedSizes.length === 0) {
      setSizeError("Please select at least one size");
      showToast("Please select at least one size", "error");
      return;
    }

    setIsSavingVariant(true);
    try {
      const trimmedColor = variantColor.trim();
      let latestProduct = null;
      for (const size of selectedSizes) {
        const variantToSave = {
          images: newVariant.images.map((img) => ({
            url: img.previewUrl,
            file: img.file,
          })),
          stock: Number(newVariant.stock) || 0,
          attributes: {
            Size: size,
            ...(trimmedColor ? { Color: trimmedColor } : {}),
          },
        };
        const response = await handleAddProductVariant(productId, variantToSave);
        latestProduct = response?.product || latestProduct;
      }

      if (latestProduct) {
        setProduct(latestProduct);
        setLocalVariants(latestProduct.variants || []);
      }

      setIsAddingVariant(false);
      resetVariantForm();
      showToast(
        selectedSizes.length > 1
          ? "Variants added successfully"
          : "Variant added successfully",
        "success",
      );
    } catch (error) {
      console.error("Failed to add product variant", error);
      showToast(
        error.response?.data?.message || "Failed to save variant. Please try again.",
        "error",
      );
    } finally {
      setIsSavingVariant(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const availableSlots = MAX_VARIANT_IMAGES - newVariant.images.length;
    const filesToAdd = files.slice(0, availableSlots);

    if (files.length > availableSlots) {
      showToast(
        `You can only upload up to ${MAX_VARIANT_IMAGES} images. ${filesToAdd.length} added.`,
        "error",
      );
    }

    const newImageObjects = filesToAdd.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setNewVariant((prev) => ({
      ...prev,
      images: [...prev.images, ...newImageObjects],
    }));

    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    const imageToRemove = newVariant.images[index];
    if (imageToRemove?.previewUrl) {
      URL.revokeObjectURL(imageToRemove.previewUrl);
    }
    const updatedImages = newVariant.images.filter((_, i) => i !== index);
    setNewVariant((prev) => ({ ...prev, images: updatedImages }));
  };

  const labelClass =
    "block text-xs uppercase tracking-[0.14em] font-semibold text-[#7A6E63]";

  if (loading) {
    return (
      <div
        className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6] flex items-center justify-center text-sm font-medium text-[#7A6E63]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        Loading gallery...
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6] flex items-center justify-center text-lg font-semibold text-[#1b1c1a]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        Product Not Found
      </div>
    );
  }

  const productImages = product.images || [];
  const activeImageUrl =
    productImages[selectedMainImage]?.url || productImages[0]?.url;

  return (
    <>
      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
        variant={toast?.variant}
      />

      <div
        className="min-h-[calc(100vh-4rem)] bg-[#fbf9f6] text-[#1b1c1a] pb-14 selection:bg-[#C9A96E]/30"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <main className="w-full px-4 pt-6 sm:px-6 lg:px-10 xl:px-14">
          {/* Base Product Info */}
          <section className="mb-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-10 xl:gap-12">
            <div className="w-full max-w-[320px]">
              {/* Main Image */}
              <div className="aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#f5f3f0]">
                {activeImageUrl ? (
                  <img
                    src={activeImageUrl}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#7A6E63]">
                    No Image
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {productImages.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {productImages.map((img, i) => (
                    <button
                      type="button"
                      key={img._id || i}
                      onClick={() => setSelectedMainImage(i)}
                      className={`h-16 w-14 shrink-0 overflow-hidden rounded-lg border transition-colors cursor-pointer ${
                        selectedMainImage === i
                          ? "border-[#1b1c1a]"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: "var(--snitch-surface-soft)" }}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img
                        src={img.url}
                        alt={`${product.title} ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center lg:pt-2">
              <h1
                className="mb-2 text-xl font-semibold leading-snug tracking-wide sm:text-2xl lg:text-[1.65rem]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {product.title}
              </h1>

              <div className="mb-4">
                <div className="text-base font-semibold tracking-wide text-[#1b1c1a] sm:text-lg">
                  {product.price?.currency}{" "}
                  {product.price?.amount?.toLocaleString()}
                </div>
              </div>

              <div
                className="mb-4 h-px w-12"
                style={{ backgroundColor: "#C9A96E" }}
              />

              <div className="mb-4">
                <span className={labelClass}>Category</span>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A96E] sm:text-sm">
                  {product.category || "Uncategorized"}
                </p>
              </div>

              <div>
                <span className={labelClass}>Description</span>
                <p className="mt-1.5 max-w-2xl text-xs font-normal leading-relaxed text-[#7A6E63] sm:text-sm">
                  {product.description}
                </p>
              </div>
            </div>
          </section>

          {/* Variants & Inventory */}
          <section className="rounded-xl bg-[#f5f3f0] p-5 sm:p-7 lg:p-9">
            <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2
                  className="text-lg font-semibold uppercase tracking-[0.12em] text-[#1b1c1a] sm:text-xl"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Variants &amp; Inventory
                </h2>
                <div
                  className="mt-2 h-px w-12"
                  style={{ backgroundColor: "#C9A96E" }}
                />
              </div>
              {!isAddingVariant && (
                <button
                  type="button"
                  onClick={() => setIsAddingVariant(true)}
                  className="flex items-center gap-2 rounded-lg bg-[#1b1c1a] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#fbf9f6] transition-colors hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] cursor-pointer"
                >
                  <PlusIcon /> Add New Variant
                </button>
              )}
            </div>

            {/* Add New Variant Form */}
            {isAddingVariant && (
              <div className="mb-8 rounded-xl border border-[#e4e2df] bg-[#fbf9f6] p-5 sm:p-7">
                <div className="mb-6 flex items-center justify-between border-b border-[#e4e2df] pb-3">
                  <h3
                    className="text-base font-semibold tracking-wide text-[#1b1c1a] sm:text-lg"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    Create Variant
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingVariant(false);
                      resetVariantForm();
                    }}
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7A6E63] transition-colors hover:text-[#1b1c1a] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
                  {/* Form Left Col: Size Selection & Initial Stock */}
                  <div className="space-y-6">
                    {/* Size Selector */}
                    <div>
                      <label className={`${labelClass} mb-3`}>
                        Size <span style={{ color: "#C9A96E" }}>*</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_SIZES.map((size) => {
                          const isSelected = selectedSizes.includes(size);
                          return (
                            <button
                              type="button"
                              key={size}
                              onClick={() => toggleSize(size)}
                              aria-pressed={isSelected}
                              className={`min-w-11 rounded-lg border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6] dark:border-[#f5f2eb] dark:bg-[#f5f2eb] dark:text-[#0b0b0a]"
                                  : "border-[#d0c5b5] bg-transparent text-[#1b1c1a] hover:border-[#C9A96E]"
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                      {sizeError && (
                        <p
                          className="mt-2 text-xs font-medium text-[#a4473f]"
                          role="alert"
                        >
                          {sizeError}
                        </p>
                      )}
                    </div>

                    {/* Color */}
                    <div>
                      <label
                        htmlFor="variant-color"
                        className={`${labelClass} mb-1.5`}
                      >
                        Color
                      </label>
                      <input
                        id="variant-color"
                        type="text"
                        value={variantColor}
                        onChange={(e) => setVariantColor(e.target.value)}
                        placeholder="e.g. Black, Olive, Ivory"
                        className="w-full border-b border-[#d0c5b5] bg-transparent py-2.5 text-sm font-medium text-[#1b1c1a] placeholder:font-normal placeholder:text-[#B5ADA3] transition-colors focus:border-[#C9A96E] focus:outline-none"
                      />
                    </div>

                    {/* Initial Stock */}
                    <div>
                      <label
                        htmlFor="variant-initial-stock"
                        className={`${labelClass} mb-1.5`}
                      >
                        Initial Stock
                      </label>
                      <input
                        id="variant-initial-stock"
                        type="number"
                        min="0"
                        value={newVariant.stock}
                        onChange={(e) =>
                          setNewVariant({
                            ...newVariant,
                            stock: e.target.value,
                          })
                        }
                        className="w-full border-b border-[#d0c5b5] bg-transparent py-2.5 text-sm font-medium text-[#1b1c1a] transition-colors focus:border-[#C9A96E] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Form Right Col: Images */}
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className={labelClass}>
                        Image Upload (Max {MAX_VARIANT_IMAGES}, Optional)
                      </label>
                      <span className="text-sm font-semibold tabular-nums text-[#7A6E63]">
                        {newVariant.images.length}/{MAX_VARIANT_IMAGES}
                      </span>
                    </div>

                    {newVariant.images.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                        {newVariant.images.map((img, index) => (
                          <div
                            key={index}
                            className="relative aspect-[4/5] bg-[#f5f3f0] overflow-hidden"
                          >
                            <img
                              src={img.previewUrl}
                              alt={`Variant preview ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute top-2 right-2 bg-[#fbf9f6]/90 p-1.5 text-[#a4473f] hover:bg-[#fbf9f6] transition-colors cursor-pointer"
                              aria-label={`Remove variant image ${index + 1}`}
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {newVariant.images.length < MAX_VARIANT_IMAGES && (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border border-dashed border-[#d0c5b5] hover:border-[#C9A96E] px-6 py-10 flex flex-col items-center gap-3 cursor-pointer transition-colors"
                      >
                        <p className="text-base font-medium text-[#7A6E63] text-center">
                          Tap to upload variant images{" "}
                          <span className="font-semibold text-[#C9A96E] underline underline-offset-4">
                            browse files
                          </span>
                        </p>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7A6E63]">
                          Up to {MAX_VARIANT_IMAGES} images
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 flex justify-end">
                  <button
                    type="button"
                    disabled={isSavingVariant}
                    onClick={handleAddNewVariant}
                    className="bg-[#1b1c1a] text-[#fbf9f6] px-10 py-4 uppercase tracking-[0.22em] text-sm sm:text-base font-semibold hover:bg-[#C9A96E] hover:text-[#1b1c1a] dark:bg-[#f5f2eb] dark:text-[#0b0b0a] dark:hover:bg-[#C9A96E] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingVariant ? "Saving..." : "Save Variant"}
                  </button>
                </div>
              </div>
            )}

            {/* Variants List */}
            {localVariants.length === 0 ? (
              <div className="py-12 text-center text-base font-medium text-[#7A6E63]">
                <p>No variants have been created yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {localVariants.map((variant, idx) => (
                  <div
                    key={variant._id || idx}
                    className="bg-[#fbf9f6] border border-[#e4e2df] flex flex-col pt-5"
                  >
                    <div className="px-6 flex gap-4 mb-5">
                      {/* Variant Thumb */}
                      <div className="w-20 h-24 bg-[#f5f3f0] shrink-0 overflow-hidden">
                        {variant.images && variant.images.length > 0 ? (
                          <img
                            src={variant.images[0].url}
                            alt="Variant"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-[#7A6E63]">
                            N/A
                          </div>
                        )}
                      </div>
                      {/* Attributes */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {Object.entries(variant.attributes || {}).map(
                            ([key, val]) => (
                              <span
                                key={key}
                                className="bg-[#f5f3f0] px-3 py-1 text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#1b1c1a]"
                              >
                                <span className="text-[#7A6E63]">{key}:</span>{" "}
                                {val}
                              </span>
                            ),
                          )}
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-[#1b1c1a]">
                          {variant.price?.amount
                            ? `${variant.price.currency || product.price?.currency || ""} ${variant.price.amount}`
                            : `${product.price?.currency || ""} ${product.price?.amount || ""}`}
                        </div>
                      </div>
                    </div>

                    {/* Stock Management Row */}
                    <div className="mt-auto border-t border-[#e4e2df] bg-[#ffffff] flex items-center px-6 py-4 justify-between">
                      <label className="text-xs sm:text-sm font-semibold text-[#7A6E63] uppercase tracking-[0.14em]">
                        Current Stock
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          value={variant.stock || 0}
                          onChange={(e) =>
                            handleStockChange(idx, e.target.value)
                          }
                          className="w-24 bg-transparent border-b border-[#d0c5b5] py-1 text-right focus:outline-none focus:border-[#C9A96E] text-base sm:text-lg font-semibold text-[#1b1c1a]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
};

export default SellerProductDetails;
