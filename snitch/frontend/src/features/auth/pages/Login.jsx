import { useState } from "react";
import { useAuth } from "../hook/useAuth";
import { useNavigate } from "react-router";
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

  // Validate login fields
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

  const errorStyle = { color: "#b42318", fontSize: "11px", marginTop: "6px" };

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row selection:bg-[#C9A96E]/30"
      style={{ backgroundColor: "#fbf9f6", fontFamily: "'Inter', sans-serif" }}
    >
      {/* Left editorial panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ backgroundColor: "#f5f3f0" }}>
        <img
          src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85"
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
              Welcome
              <br />
              <em>back.</em>
            </p>
            <p className="text-xs sm:text-sm font-light leading-relaxed max-w-xs" style={{ color: "rgba(255,255,255,0.7)" }}>
              Sign in to explore the latest exclusive drops and manage your aesthetic.
            </p>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center min-h-screen px-6 sm:px-12 lg:px-16 py-10" style={{ backgroundColor: "#fbf9f6" }}>
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <span className="text-xs tracking-[0.3em] uppercase" style={{ fontFamily: "'Inter', sans-serif", color: "#C9A96E" }}>
              Snitch.
            </span>
          </div>

          <div className="mb-8">
            <p className="text-[10px] uppercase tracking-[0.22em] mb-2 font-medium" style={{ color: "#C9A96E" }}>
              Sign in to Snitch
            </p>
            <h1 className="text-2xl sm:text-3xl font-light leading-[1.15]" style={{ fontFamily: "'Inter', sans-serif", color: "#1b1c1a" }}>
              Enter the Vault
            </h1>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            {/* Email */}
            <div className="flex flex-col gap-2">
              <label htmlFor="login-email" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="hello@example.com"
                className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300"
                style={{ color: "#1b1c1a", borderBottom: "1px solid #d0c5b5", fontFamily: "'Inter', sans-serif" }}
                onFocus={(e) => (e.target.style.borderBottomColor = "#C9A96E")}
                onBlur={(e) => (e.target.style.borderBottomColor = "#d0c5b5")}
                autoComplete="email"
              />
              {errors.email && <p style={errorStyle}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: "#7A6E63" }}>
                  Password
                </label>
                <a
                  href="#"
                  className="text-[10px] transition-colors duration-200"
                  style={{ color: "#B5ADA3" }}
                  onMouseEnter={(e) => (e.target.style.color = "#C9A96E")}
                  onMouseLeave={(e) => (e.target.style.color = "#B5ADA3")}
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
                  className="w-full bg-transparent outline-none py-3 text-sm transition-colors duration-300 pr-10"
                  style={{ color: "#1b1c1a", borderBottom: "1px solid #d0c5b5", fontFamily: "'Inter', sans-serif" }}
                  onFocus={(e) => (e.target.style.borderBottomColor = "#C9A96E")}
                  onBlur={(e) => (e.target.style.borderBottomColor = "#d0c5b5")}
                  autoComplete="current-password"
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
              {formError && (
                <p role="alert" style={errorStyle}>
                  {formError}
                </p>
              )}
            </div>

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
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px" style={{ backgroundColor: "#e4e2df" }} />
              <span className="text-[10px] uppercase tracking-[0.15em]" style={{ color: "#B5ADA3" }}>or</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "#e4e2df" }} />
            </div>

            <ContinueWithGoogle />

            <p className="text-center text-[11px]" style={{ color: "#B5ADA3" }}>
              Don&apos;t have an account?{" "}
              <a
                href="/register"
                className="transition-colors duration-200"
                style={{ color: "#7A6E63", textDecoration: "underline", textUnderlineOffset: "3px" }}
                onMouseEnter={(e) => (e.target.style.color = "#C9A96E")}
                onMouseLeave={(e) => (e.target.style.color = "#7A6E63")}
              >
                Register
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
