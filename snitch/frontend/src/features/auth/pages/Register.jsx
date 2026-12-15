import { useState } from "react";
import { useAuth } from "../hook/useAuth";
import { useNavigate } from "react-router";
import ContinueWithGoogle from "../components/ContinueWithGoogle";
import {
  getApiErrorMessage,
  getApiFieldErrors,
  validateEmail,
  validateFullName,
  validateIndianPhone,
  validatePassword,
} from "../utils/validation";

const Register = () => {
  const { handleRegister } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    contactNumber: "",
    email: "",
    password: "",
    isSeller: false,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let nextValue = type === "checkbox" ? checked : value;

    // Input masking: fullName - only letters and spaces
    if (name === "fullName") {
      nextValue = value.replace(/[^A-Za-z ]/g, "").slice(0, 25);
    }
    // Input masking: contactNumber - only digits, max 10
    if (name === "contactNumber") {
      nextValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    setFormError("");
    setErrors((prev) => ({ ...prev, [name === "contactNumber" ? "contact" : name]: "" }));
  };

  // Validate register fields
  const validateForm = () => {
    const nextErrors = {
      fullName: validateFullName(formData.fullName),
      contact: validateIndianPhone(formData.contactNumber),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
    };
    setErrors(nextErrors);
    return Object.values(nextErrors).every((msg) => !msg);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await handleRegister({
        email: formData.email.trim(),
        contact: formData.contactNumber.trim(),
        password: formData.password,
        isSeller: formData.isSeller,
        fullName: formData.fullName.trim(),
      });
      navigate("/");
    } catch (error) {
      const apiFieldErrors = getApiFieldErrors(error);
      if (Object.keys(apiFieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...apiFieldErrors }));
      }
      setFormError(getApiErrorMessage(error, "Unable to create account. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    color: "#1b1c1a",
    borderBottom: "1px solid #d0c5b5",
    fontFamily: "'Inter', sans-serif",
  };

  const handleFocus = (e) => {
    e.target.style.borderBottomColor = "#C9A96E";
  };
  const handleBlur = (e) => {
    e.target.style.borderBottomColor = "#d0c5b5";
  };

  const errorStyle = { color: "#b42318", fontSize: "11px", marginTop: "6px" };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row selection:bg-[#C9A96E]/30"
      style={{ backgroundColor: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Left editorial panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ backgroundColor: "#f5f3f0" }}>
        <img
          src="/snitch_editorial_warm.jpg"
          alt="Snitch Fashion Editorial"
          className="absolute inset-0 w-full h-full object-cover object-top"
          style={{ filter: "brightness(0.97)" }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(27,24,20,0.62) 0%, rgba(27,24,20,0.08) 45%, transparent 100%)" }}
        />
        <div className="absolute inset-0 p-10 flex flex-col justify-between z-10">
          <span className="text-xs font-medium tracking-[0.3em] uppercase" style={{ fontFamily: "'Inter', sans-serif", color: "#C9A96E" }}>
            Snitch.
          </span>
          <div>
            <p className="text-3xl xl:text-4xl font-light leading-[1.12] text-white mb-3" style={{ fontFamily: "'Inter', sans-serif" }}>
              Define your
              <br />
              <em>aesthetic.</em>
            </p>
            <p className="text-xs sm:text-sm font-light leading-relaxed max-w-xs" style={{ color: "rgba(255,255,255,0.7)" }}>
              Join the exclusive movement of creators and brands redefining the modern fashion landscape.
            </p>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center min-h-screen px-6 sm:px-12 lg:px-16 py-10 overflow-y-auto" style={{ backgroundColor: "#fbf9f6" }}>
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <span className="text-xs tracking-[0.3em] uppercase" style={{ fontFamily: "'Inter', sans-serif", color: "#C9A96E" }}>
              Snitch.
            </span>
          </div>

          <div className="mb-8">
            <p className="text-[10px] uppercase tracking-[0.22em] mb-2 font-medium" style={{ color: "#C9A96E" }}>
              Welcome to Snitch
            </p>
            <h1 className="text-2xl sm:text-3xl font-light leading-[1.15]" style={{ fontFamily: "'Inter', sans-serif", color: "#1b1c1a" }}>
              Elevate Your Style
            </h1>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {formError && (
              <p role="alert" style={{ ...errorStyle, marginTop: 0 }}>
                {formError}
              </p>
            )}

            {/* Full Name */}
            <div className="flex flex-col gap-2">
              <label htmlFor="reg-fullName" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                Full Name
              </label>
              <input
                id="reg-fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={inputStyle}
                onFocus={handleFocus}
                onBlur={handleBlur}
                autoComplete="name"
              />
              {errors.fullName && <p style={errorStyle}>{errors.fullName}</p>}
            </div>

            {/* Contact Number */}
            <div className="flex flex-col gap-2">
              <label htmlFor="reg-contact" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                Contact Number
              </label>
              <input
                id="reg-contact"
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                placeholder="9876543210"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={inputStyle}
                onFocus={handleFocus}
                onBlur={handleBlur}
                inputMode="numeric"
                autoComplete="tel"
              />
              {errors.contact && <p style={errorStyle}>{errors.contact}</p>}
            </div>

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label htmlFor="reg-email" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="hello@example.com"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={inputStyle}
                onFocus={handleFocus}
                onBlur={handleBlur}
                autoComplete="email"
              />
              {errors.email && <p style={errorStyle}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label htmlFor="reg-password" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300 pr-10"
                  style={inputStyle}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <p style={errorStyle}>{errors.password}</p>}
            </div>

            {/* Register as Seller */}
            <label htmlFor="reg-isSeller" className="flex items-center gap-4 cursor-pointer group">
              <div className="relative flex-shrink-0">
                <input
                  id="reg-isSeller"
                  type="checkbox"
                  name="isSeller"
                  checked={formData.isSeller}
                  onChange={handleChange}
                  className="peer sr-only"
                />
                <div
                  className="w-4 h-4 border transition-all duration-200 flex items-center justify-center peer-checked:border-[#C9A96E]"
                  style={{ borderColor: formData.isSeller ? "#C9A96E" : "#d0c5b5", backgroundColor: formData.isSeller ? "#C9A96E" : "transparent" }}
                >
                  {formData.isSeller && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
              <span className="text-[11px] uppercase tracking-[0.14em] transition-colors duration-200" style={{ color: formData.isSeller ? "#1b1c1a" : "#7A6E63" }}>
                Register as a Seller
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 mt-2 disabled:opacity-60"
              style={{ backgroundColor: "#1b1c1a", color: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#C9A96E";
                e.currentTarget.style.color = "#1b1c1a";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1b1c1a";
                e.currentTarget.style.color = "#fbf9f6";
              }}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px" style={{ backgroundColor: "#e4e2df" }} />
              <span className="text-[10px] uppercase tracking-[0.15em]" style={{ color: "#B5ADA3" }}>or</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "#e4e2df" }} />
            </div>

            <ContinueWithGoogle />

            <p className="text-center text-[11px]" style={{ color: "#B5ADA3" }}>
              Already a member?{" "}
              <a
                href="/login"
                className="transition-colors duration-200"
                style={{ color: "#7A6E63", textDecoration: "underline", textUnderlineOffset: "3px" }}
                onMouseEnter={(e) => (e.target.style.color = "#C9A96E")}
                onMouseLeave={(e) => (e.target.style.color = "#7A6E63")}
              >
                Sign In
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
