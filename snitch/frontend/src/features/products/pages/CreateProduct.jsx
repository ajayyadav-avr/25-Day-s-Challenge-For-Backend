import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router";
import { useProduct } from "../hooks/useProduct";
import Toast from "../../Shared/Components/Toast";

const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
];
const MAX_IMAGES = 7;
const MAX_DESCRIPTION_WORDS = 50;
const CATEGORY_SUGGESTIONS = [
  "Hoodies",
  "Jacket",
  "Shoes",
  "Watch",
  "Sweatshirt",
  "Cap",
];

const countWords = (text) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

const limitToMaxWords = (text, maxWords) => {
  if (countWords(text) <= maxWords) return text;
  const match = text.match(new RegExp(`^(?:\\s*\\S+){1,${maxWords}}`));
  return match ? match[0] : "";
};

const CreateProduct = () => {
  const { handleCreateProduct } = useProduct();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priceAmount: "",
    priceCurrency: "INR",
  });
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const fileInputRef = useRef(null);
  const currencyDropdownRef = useRef(null);
  const toastSequence = useRef(0);

  const showToast = useCallback((message, variant = "error") => {
    setToast({ id: ++toastSequence.current, message, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!isCurrencyOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!currencyDropdownRef.current?.contains(event.target)) {
        setIsCurrencyOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCurrencyOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCurrencyOpen]);

  const descriptionWordCount = countWords(formData.description);
  const selectedCurrency =
    CURRENCIES.find((currency) => currency.code === formData.priceCurrency) ||
    CURRENCIES[0];

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "description") {
      const limitedDescription = limitToMaxWords(value, MAX_DESCRIPTION_WORDS);
      setFormData((prev) => ({ ...prev, description: limitedDescription }));
      clearFieldError("description");
      return;
    }

    if (name === "priceAmount") {
      if (value !== "" && !/^\d*\.?\d*$/.test(value)) {
        return;
      }
      setFormData((prev) => ({ ...prev, priceAmount: value }));
      clearFieldError("priceAmount");
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleCurrencySelect = (code) => {
    setFormData((prev) => ({ ...prev, priceCurrency: code }));
    clearFieldError("priceCurrency");
    setIsCurrencyOpen(false);
  };

  const addFiles = useCallback(
    (files) => {
      const remaining = MAX_IMAGES - images.length;
      if (remaining <= 0) return;
      const toAdd = Array.from(files).slice(0, remaining);
      const newImages = toAdd.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }));
      setImages((prev) => [...prev, ...newImages]);
      if (newImages.length > 0) {
        clearFieldError("images");
      }
    },
    [images.length],
  );

  const handleFileChange = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);

  const removeImage = (index) => {
    setImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedTitle = formData.title.trim();
    const trimmedCategory = formData.category.trim();
    const trimmedDescription = formData.description.trim();
    const parsedPrice = Number(formData.priceAmount);

    if (!trimmedTitle) {
      nextErrors.title = "Product title is required";
    }
    if (!trimmedCategory) {
      nextErrors.category = "Category is required";
    }
    if (!trimmedDescription) {
      nextErrors.description = "Description is required";
    } else if (countWords(trimmedDescription) > MAX_DESCRIPTION_WORDS) {
      nextErrors.description = `Description cannot exceed ${MAX_DESCRIPTION_WORDS} words`;
    }
    if (
      formData.priceAmount === "" ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      nextErrors.priceAmount = "Enter a valid price greater than 0";
    }
    if (
      !CURRENCIES.some((currency) => currency.code === formData.priceCurrency)
    ) {
      nextErrors.priceCurrency = "Currency is required";
    }
    if (images.length === 0) {
      nextErrors.images = "At least one product image is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast("Please fill in all required fields before publishing", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("description", formData.description.trim());
      data.append("category", formData.category.trim());
      data.append("priceAmount", formData.priceAmount);
      data.append("priceCurrency", formData.priceCurrency);
      images.forEach((img) => data.append("images", img.file));
      await handleCreateProduct(data);
      navigate("/");
    } catch (err) {
      console.error("Failed to create product", err);
      showToast(
        err.response?.data?.message || "Failed to publish listing. Please try again.",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelClass = "text-xs sm:text-sm uppercase tracking-[0.16em] font-semibold";
  const subLabelClass = "text-xs uppercase tracking-[0.14em] font-semibold";
  const inputClass =
    "w-full bg-transparent outline-none py-4 text-base sm:text-lg font-medium transition-colors duration-300 placeholder:text-[#B5ADA3] placeholder:font-normal";
  const getInputStyle = (field) => ({
    color: "#1b1c1a",
    borderBottom: `1px solid ${errors[field] ? "#a4473f" : "#d0c5b5"}`,
    fontFamily: "'Inter', sans-serif",
  });
  const handleFocus = (e) => {
    e.target.style.borderBottomColor = "#C9A96E";
  };
  const handleBlur = (field) => (e) => {
    e.target.style.borderBottomColor = errors[field] ? "#a4473f" : "#d0c5b5";
  };

  return (
    <>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <Toast
        key={toast?.id}
        message={toast?.message}
        onDismiss={dismissToast}
        variant={toast?.variant}
      />

      <div
        className="min-h-screen selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          {/* ── Page Header ── */}
          <div className="pt-12 pb-0">
            <h1
              className="text-5xl lg:text-6xl font-semibold leading-tight tracking-wide"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              New Listing
            </h1>
            {/* Gold rule separator */}
            <div
              className="mt-4 w-16 h-px"
              style={{ backgroundColor: "#C9A96E" }}
            />
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} noValidate className="pt-14 pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 lg:items-start">
              {/* ── LEFT COLUMN: Text Fields ── */}
              <div className="flex flex-col gap-12">
                {/* Product Title */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="cp-title"
                    className={labelClass}
                    style={{
                      color: "#7A6E63",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Product Title <span style={{ color: "#C9A96E" }}>*</span>
                  </label>
                  <input
                    id="cp-title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.title)}
                    placeholder="e.g. Oversized Linen Shirt"
                    className={inputClass}
                    style={getInputStyle("title")}
                    onFocus={handleFocus}
                    onBlur={handleBlur("title")}
                  />
                  {errors.title && (
                    <p
                      className="text-xs font-medium text-[#a4473f]"
                      role="alert"
                    >
                      {errors.title}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="cp-category"
                    className={labelClass}
                    style={{
                      color: "#7A6E63",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Category <span style={{ color: "#C9A96E" }}>*</span>
                  </label>
                  <input
                    id="cp-category"
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.category)}
                    list="product-category-suggestions"
                    placeholder="Choose or add a category"
                    className={inputClass}
                    style={getInputStyle("category")}
                    onFocus={handleFocus}
                    onBlur={handleBlur("category")}
                  />
                  <datalist id="product-category-suggestions">
                    {CATEGORY_SUGGESTIONS.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                  {errors.category && (
                    <p
                      className="text-xs font-medium text-[#a4473f]"
                      role="alert"
                    >
                      {errors.category}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-4">
                    <label
                      htmlFor="cp-description"
                      className={labelClass}
                      style={{
                        color: "#7A6E63",
                        fontFamily: "'Inter', sans-serif",
                      }}
                    >
                      Description <span style={{ color: "#C9A96E" }}>*</span>
                    </label>
                    <span
                      className="text-sm font-semibold tabular-nums"
                      style={{
                        color:
                          descriptionWordCount >= MAX_DESCRIPTION_WORDS
                            ? "#a4473f"
                            : "#7A6E63",
                        fontFamily: "'Inter', sans-serif",
                      }}
                      aria-live="polite"
                    >
                      {descriptionWordCount}/{MAX_DESCRIPTION_WORDS}
                    </span>
                  </div>
                  <textarea
                    id="cp-description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.description)}
                    rows={5}
                    placeholder="Describe the product — material, fit, details..."
                    className="w-full bg-transparent outline-none py-4 text-base sm:text-lg font-medium transition-colors duration-300 resize-none leading-relaxed placeholder:text-[#B5ADA3] placeholder:font-normal"
                    style={getInputStyle("description")}
                    onFocus={handleFocus}
                    onBlur={handleBlur("description")}
                  />
                  {errors.description && (
                    <p
                      className="text-xs font-medium text-[#a4473f]"
                      role="alert"
                    >
                      {errors.description}
                    </p>
                  )}
                </div>

                {/* Price */}
                <div className="flex flex-col gap-3">
                  <label
                    className={labelClass}
                    style={{
                      color: "#7A6E63",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Price <span style={{ color: "#C9A96E" }}>*</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-6 items-stretch sm:items-end">
                    {/* Amount */}
                    <div className="flex flex-col gap-1 flex-[3]">
                      <label
                        htmlFor="cp-priceAmount"
                        className={subLabelClass}
                        style={{
                          color: "#7A6E63",
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        Amount
                      </label>
                      <input
                        id="cp-priceAmount"
                        type="text"
                        inputMode="decimal"
                        name="priceAmount"
                        value={formData.priceAmount}
                        onChange={handleChange}
                        required
                        aria-required="true"
                        aria-invalid={Boolean(errors.priceAmount)}
                        placeholder="0.00"
                        className={inputClass}
                        style={getInputStyle("priceAmount")}
                        onFocus={handleFocus}
                        onBlur={handleBlur("priceAmount")}
                      />
                    </div>
                    {/* Currency */}
                    <div
                      className="flex flex-col gap-1 flex-[2] relative"
                      ref={currencyDropdownRef}
                    >
                      <label
                        htmlFor="cp-priceCurrency"
                        className={subLabelClass}
                        style={{
                          color: "#7A6E63",
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        Currency
                      </label>
                      <div
                        className="flex items-center transition-colors duration-300"
                        style={{
                          borderBottom: `1px solid ${
                            isCurrencyOpen
                              ? "#C9A96E"
                              : errors.priceCurrency
                                ? "#a4473f"
                                : "#d0c5b5"
                          }`,
                        }}
                      >
                        <input
                          id="cp-priceCurrency"
                          type="text"
                          name="priceCurrency"
                          readOnly
                          required
                          aria-required="true"
                          value={`${selectedCurrency.code} (${selectedCurrency.symbol})`}
                          onClick={() => setIsCurrencyOpen((prev) => !prev)}
                          className="w-full bg-transparent outline-none py-4 text-base sm:text-lg font-medium cursor-pointer"
                          style={{
                            color: "#1b1c1a",
                            fontFamily: "'Inter', sans-serif",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setIsCurrencyOpen((prev) => !prev)}
                          className="py-4 pl-2 pr-1 flex items-center justify-center cursor-pointer transition-colors duration-200"
                          style={{ color: "#7A6E63" }}
                          aria-label="Select currency"
                          aria-haspopup="listbox"
                          aria-expanded={isCurrencyOpen}
                        >
                          <svg
                            className={`w-5 h-5 transition-transform duration-200 ${
                              isCurrencyOpen ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                      </div>

                      {isCurrencyOpen && (
                        <ul
                          role="listbox"
                          aria-label="Available currencies"
                          className="absolute left-0 right-0 top-full z-30 mt-2 border shadow-lg max-h-64 overflow-y-auto"
                          style={{
                            backgroundColor: "#fbf9f6",
                            borderColor: "#d0c5b5",
                            fontFamily: "'Inter', sans-serif",
                          }}
                        >
                          {CURRENCIES.map((currency) => {
                            const isSelected =
                              currency.code === formData.priceCurrency;
                            return (
                              <li key={currency.code}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() =>
                                    handleCurrencySelect(currency.code)
                                  }
                                  className="w-full px-4 py-3 text-left text-sm sm:text-base font-medium flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer hover:bg-[#f2ede4]"
                                  style={{
                                    backgroundColor: isSelected
                                      ? "#f2ede4"
                                      : "transparent",
                                    color: "#1b1c1a",
                                  }}
                                >
                                  <span>
                                    {currency.code} — {currency.name}
                                  </span>
                                  <span
                                    className="font-semibold"
                                    style={{ color: "#C9A96E" }}
                                  >
                                    {currency.symbol}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                  {(errors.priceAmount || errors.priceCurrency) && (
                    <p
                      className="text-xs font-medium text-[#a4473f]"
                      role="alert"
                    >
                      {errors.priceAmount || errors.priceCurrency}
                    </p>
                  )}
                </div>
              </div>

              {/* ── RIGHT COLUMN: Images ── */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <label
                    className={labelClass}
                    style={{
                      color: "#7A6E63",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Images <span style={{ color: "#C9A96E" }}>*</span>
                  </label>
                  <span
                    className="text-sm font-semibold tabular-nums"
                    style={{
                      color: "#7A6E63",
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {images.length}/{MAX_IMAGES}
                  </span>
                </div>

                {/* Drop Zone */}
                {images.length < MAX_IMAGES && (
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-dashed px-8 py-14 lg:py-20 flex flex-col items-center gap-4 cursor-pointer transition-all duration-300"
                    style={{
                      borderColor: errors.images
                        ? "#a4473f"
                        : isDragging
                          ? "#C9A96E"
                          : "#d0c5b5",
                      backgroundColor: isDragging
                        ? "rgba(201,169,110,0.04)"
                        : "transparent",
                    }}
                  >
                    {/* Upload icon */}
                    <div
                      className="w-11 h-11 flex items-center justify-center border transition-colors duration-300"
                      style={{
                        borderColor: isDragging ? "#C9A96E" : "#d0c5b5",
                        color: isDragging ? "#C9A96E" : "#7A6E63",
                      }}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                        />
                      </svg>
                    </div>
                    <div className="text-center">
                      <p
                        className="text-base font-medium leading-relaxed"
                        style={{ color: "#7A6E63" }}
                      >
                        Drop images here or{" "}
                        <span
                          className="font-semibold"
                          style={{
                            color: "#C9A96E",
                            textDecoration: "underline",
                            textUnderlineOffset: "3px",
                          }}
                        >
                          tap to upload
                        </span>
                      </p>
                      <p
                        className="text-xs font-semibold uppercase tracking-[0.14em] mt-2"
                        style={{ color: "#7A6E63" }}
                      >
                        Up to {MAX_IMAGES} images
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      required={images.length === 0}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                )}

                {errors.images && (
                  <p className="text-xs font-medium text-[#a4473f]" role="alert">
                    {errors.images}
                  </p>
                )}

                {/* Image Previews */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2 mt-1">
                    {images.map((img, index) => (
                      <div
                        key={index}
                        className="relative aspect-square overflow-hidden group"
                        style={{ backgroundColor: "#eae8e5" }}
                      >
                        <img
                          src={img.preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {/* Remove overlay */}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs font-semibold tracking-widest uppercase"
                          style={{
                            backgroundColor: "rgba(27,24,20,0.55)",
                            color: "#fbf9f6",
                          }}
                          aria-label={`Remove image ${index + 1}`}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── Submit Button ── */}
            <div className="mt-16 lg:mt-20">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-5 text-sm sm:text-base uppercase tracking-[0.25em] font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  backgroundColor: isSubmitting ? "#7A6E63" : "#1b1c1a",
                  color: "#fbf9f6",
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    e.currentTarget.style.backgroundColor = "#C9A96E";
                    e.currentTarget.style.color = "#1b1c1a";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting) {
                    e.currentTarget.style.backgroundColor = "#1b1c1a";
                    e.currentTarget.style.color = "#fbf9f6";
                  }
                }}
              >
                {isSubmitting ? "Publishing..." : "Publish Listing"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateProduct;
