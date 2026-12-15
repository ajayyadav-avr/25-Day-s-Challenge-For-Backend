import { useState } from "react";
import { useAuth } from "../hook/useAuth";
import { useNavigate, Link } from "react-router";
import ContinueWithGoogle from "../components/ContinueWithGoogle";
import {
  getApiErrorMessage,
  getApiFieldErrors,
  validateEmail,
  validateLoginPassword,
} from "../utils/validation";

const Login = () => {
  const { handleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormError("");
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const nextErrors = {
      email: validateEmail(formData.email),
      password: validateLoginPassword(formData.password),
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
      const user = await handleLogin({
        email: formData.email.trim(),
        password: formData.password,
      });
      if (user.role === "seller") navigate("/seller/dashboard");
      else navigate("/");
    } catch (error) {
      const apiFieldErrors = getApiFieldErrors(error);
      if (Object.keys(apiFieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...apiFieldErrors }));
      }
      setFormError(getApiErrorMessage(error, "Unable to sign in. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const errorStyle = { color: "#ef4444", fontSize: "11px", marginTop: "4px" };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden selection:bg-[#C9A96E]/30">
      {/* Full screen background image */}
      <img
        src="/login-bg.png"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Backdrop overlay for optimal contrast */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Overlaid Login Form Card */}
      <div className="relative z-10 w-full max-w-md bg-white/90 dark:bg-black/85 backdrop-blur-xl p-8 sm:p-10 rounded-2xl shadow-2xl border border-white/30 dark:border-white/10 transition-all">
        <div className="mb-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.25em] font-medium text-[#C9A96E] mb-1">
            Sign in to 
          </p>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900 dark:text-white">
            Snitch
          </h1>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* Email */}
          <div className="flex flex-col gap-1.5 text-left">
            <label htmlFor="login-email" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="hello@example.com"
              className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition"
              autoComplete="email"
            />
            {errors.email && <p style={errorStyle}>{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-[10px] uppercase tracking-[0.18em] font-medium text-gray-700 dark:text-gray-300">
                Password
              </label>
              <a
                href="#"
                className="text-[11px] text-gray-500 hover:text-[#C9A96E] transition-colors"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-white/60 dark:bg-white/5 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C9A96E] focus:border-transparent transition pr-10"
                autoComplete="current-password"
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
            {formError && (
              <p role="alert" style={errorStyle}>
                {formError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 text-xs uppercase tracking-[0.2em] font-semibold text-white bg-black dark:bg-white dark:text-black hover:bg-[#C9A96E] dark:hover:bg-[#C9A96E] dark:hover:text-black rounded-lg transition-all duration-300 disabled:opacity-60 shadow-md mt-1"
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>

          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-700" />
            <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500">or</span>
            <div className="flex-1 h-px bg-gray-300 dark:bg-gray-700" />
          </div>

          <ContinueWithGoogle />

          <p className="text-center text-xs text-gray-600 dark:text-gray-400 mt-2">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-[#C9A96E] hover:underline"
            >
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
