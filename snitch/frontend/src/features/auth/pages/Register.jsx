import { useState } from "react";
import { useAuth } from "../hook/useAuth";
import { useNavigate, Link } from "react-router";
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

  const errorStyle = { color: "#ef4444", fontSize: "11px", marginTop: "4px" };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden selection:bg-[#C9A96E]/30">
      {/* Full screen background image */}
      <img
        src="/register-bg.jpg"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Backdrop overlay for optimal contrast */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Overlaid Registration Form Card */}
      <div className="relative z-10 w-full max-w-md bg-white/90 dark:bg-black/85 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-white/30 dark:border-white/10 transition-all">
        <div className="mb-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#C9A96E] mb-1">
            Welcome to
          </p>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900 dark:text-white">
            Snitch
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* Full Name */}
          <div className="flex flex-col gap-1.5 text-left">
            <label htmlFor="reg-fullName" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
              Full Name
            </label>
            <input
              id="reg-fullName"
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter Your Name"
              className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition"
              autoComplete="name"
            />
            {errors.fullName && <p style={errorStyle}>{errors.fullName}</p>}
          </div>

          {/* Contact Number */}
          <div className="flex flex-col gap-1.5 text-left">
            <label htmlFor="reg-contact" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
              Contact Number
            </label>
            <input
              id="reg-contact"
              type="tel"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              placeholder="Enter Your Contact"
              className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition"
              inputMode="numeric"
              autoComplete="tel"
            />
            {errors.contact && <p style={errorStyle}>{errors.contact}</p>}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5 text-left">
            <label htmlFor="reg-email" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter Your Email"
              className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition"
              autoComplete="email"
            />
            {errors.email && <p style={errorStyle}>{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 text-left">
            <label htmlFor="reg-password" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
              Password
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter Your Password"
                className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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

          {formError && (
            <p role="alert" style={errorStyle}>
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 text-xs uppercase tracking-[0.2em] font-semibold text-white bg-black dark:bg-white dark:text-black hover:bg-[#C9A96E] dark:hover:bg-[#C9A96E] dark:hover:text-black rounded-lg transition-all duration-300 disabled:opacity-60 shadow-md mt-1"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>

          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-700" />
            <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500">or</span>
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-700" />
          </div>

          <ContinueWithGoogle />

          <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">
            Already a member?{" "}
            <Link
              to="/login"
              className="font-medium text-[#C9A96E] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;