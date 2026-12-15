// Auth form validation helpers

export const NAME_MAX = 25;

export const validateFullName = (value) => {
  const name = value.trim();
  if (!name) return "Full name is required";
  if (!/^[A-Za-z ]+$/.test(name)) return "Full name can contain only letters and spaces";
  if (name.length < 2) return "Full name must be at least 2 characters";
  if (name.length > NAME_MAX) return `Full name cannot be more than ${NAME_MAX} characters`;
  return "";
};

export const validateIndianPhone = (value) => {
  const phone = value.trim();
  if (!phone) return "Contact number is required";
  if (!/^\d+$/.test(phone)) return "Contact number must contain only digits";
  if (phone.length > 10) return "Contact number cannot be more than 10 digits";
  if (!/^[6-9]\d{9}$/.test(phone)) return "Please enter a valid Indian phone number";
  return "";
};

export const validateEmail = (value) => {
  const email = value.trim();
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address";
  return "";
};

export const validatePassword = (value) => {
  if (!value) return "Password is required";
  if (value.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(value)) return "Password must include one uppercase letter";
  if (!/[a-z]/.test(value)) return "Password must include one lowercase letter";
  if (!/\d/.test(value)) return "Password must include one number";
  if (!/[^A-Za-z0-9]/.test(value)) return "Password must include one special character";
  return "";
};

export const validateLoginPassword = (value) => {
  if (!value) return "Password is required";
  return "";
};

// Pick first API error message
export const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback;

export const getApiFieldErrors = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, item) => {
    if (item?.path && item?.msg && !acc[item.path]) acc[item.path] = item.msg;
    return acc;
  }, {});
};
