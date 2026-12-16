import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";
import { updateUserProfile } from "../../auth/state/auth.slice";

const tokens = {
  surface: "var(--snitch-bg)",
  surfaceLow: "var(--snitch-surface-soft)",
  surfaceLowest: "var(--snitch-surface)",
  onSurface: "var(--snitch-text)",
  secondary: "var(--snitch-text-muted)",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "var(--snitch-border)",
  outline: "var(--snitch-text-subtle)",
  error: "#a4473f",
  success: "#2e7d32",
};

const Profile = () => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const { handleLogout } = useAuth();
  const navigate = useNavigate();
  const [isAccountDetailsOpen, setIsAccountDetailsOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumberInput, setPhoneNumberInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ firstName: "", lastName: "", phoneNumber: "" });

  // Check if user already has a phone number
  const hasExistingPhone = user && user.contact && user.contact.trim() !== "";

  const handleAccountDetailsClick = () => {
    if (user) {
      const nameParts = user.fullName?.trim().split(" ") || ["", ""];
      setFirstName((nameParts[0] || "").slice(0, 50));
      setLastName((nameParts.slice(1).join(" ") || "").slice(0, 50));
      setPhoneNumberInput(user.contact || "");
    }
    setIsAccountDetailsOpen(true);
    setSaveMessage("");
    setFieldErrors({ firstName: "", lastName: "", phoneNumber: "" });
  };

  const handleSaveAccountDetails = async () => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = phoneNumberInput.trim();
    const nextErrors = { firstName: "", lastName: "", phoneNumber: "" };

    if (!trimmedFirst) nextErrors.firstName = "First name is required";
    else if (!/^[A-Za-z]+$/.test(trimmedFirst)) nextErrors.firstName = "First name should only contain letters";
    else if (trimmedFirst.length > 50) nextErrors.firstName = "name cannot be more than a 50 character";

    if (trimmedLast && !/^[A-Za-z]+$/.test(trimmedLast)) nextErrors.lastName = "Last name should only contain letters";
    else if (trimmedLast.length > 50) nextErrors.lastName = "name cannot be more than a 50 character";

    // Validate phone number if provided and not already set
    if (!hasExistingPhone && trimmedPhone) {
      // Must be 10 digits and start with 6, 7, 8, or 9 (typical for Indian mobile numbers)
      if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
        nextErrors.phoneNumber = "Please enter a valid 10-digit Indian mobile number";
      }
    }

    setFieldErrors(nextErrors);
    if (nextErrors.firstName || nextErrors.lastName || nextErrors.phoneNumber) return;

    setIsSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ firstName: trimmedFirst, lastName: trimmedLast, contact: trimmedPhone }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.user) {
          dispatch(updateUserProfile(data.user));
        }
        setSaveMessage("Profile updated successfully");
        setTimeout(() => {
          setIsAccountDetailsOpen(false);
          setSaveMessage("");
        }, 1500);
      } else {
        setSaveMessage(data.message || "Failed to update profile");
      }
    } catch {
      setSaveMessage("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseAccountDetails = () => {
    setIsAccountDetailsOpen(false);
    setSaveMessage("");
  };

  const handleLogoutClick = async () => {
    await handleLogout();
    navigate("/");
  };

  if (!user) {
    return (
      <main
        className="min-h-[calc(100vh-4rem)] selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
      >
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16 text-center">
          <h1 className="text-2xl font-medium sm:text-3xl" style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}>
            Please sign in
          </h1>
          <p className="mt-3 text-sm" style={{ color: tokens.secondary }}>
            You need to be logged in to view your profile.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90"
            style={{ backgroundColor: tokens.primaryDark, color: "#ffffff" }}
          >
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  const rawFullName = user.fullName || "User";
  const fullName = rawFullName.length > 40 ? `${rawFullName.slice(0, 40)}...` : rawFullName;
  const phoneNumber = user.contact || "Not provided";
  const email = user.email || "Not provided";

  return (
    <>
      <main
        className="min-h-[calc(100vh-4rem)] pb-14 selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
      >
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          {/* Username Section - Large on the left */}
          <div className="mb-10">
            <h1
              className="max-w-full truncate text-4xl font-medium leading-tight sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "'Inter', sans-serif", color: tokens.onSurface }}
              title={rawFullName}
            >
              {fullName}
            </h1>
          </div>

          {/* Contact Info: Phone and Email */}
          <div className="flex flex-col sm:flex-row gap-6 mb-10">
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ color: tokens.secondary }}
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <div>
                <span className="text-xs uppercase tracking-[0.18em]" style={{ color: tokens.secondary }}>Contact Number</span>
                <p className="text-base font-medium" style={{ color: tokens.onSurface }}>{phoneNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="shrink-0"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ color: tokens.secondary }}
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <div>
                <span className="text-xs uppercase tracking-[0.18em]" style={{ color: tokens.secondary }}>Email Address</span>
                <p className="text-base font-medium" style={{ color: tokens.onSurface }}>{email}</p>
              </div>
            </div>
          </div>

          {/* Four Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAccountDetailsClick}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors"
              style={{ backgroundColor: tokens.primaryDark, color: "#ffffff" }}
            >
              Account Details
            </button>
            <Link
              to="/address"
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}`, color: tokens.onSurface }}
            >
              My Address
            </Link>
            <Link
              to="/orders"
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}`, color: tokens.onSurface }}
            >
              Orders
            </Link>
            <Link
              to="/help"
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}`, color: tokens.onSurface }}
            >
              Help &amp; Support
            </Link>
            <button
              type="button"
              onClick={handleLogoutClick}
              className="flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-colors"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}`, color: tokens.error }}
            >
              Logout
            </button>
          </div>
        </div>
      </main>

      {/* Account Details Modal */}
      {isAccountDetailsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          onClick={handleCloseAccountDetails}
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-details-title"
        >
          <div
            className="relative w-full max-w-md rounded-2xl overflow-hidden"
            style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: tokens.outlineVariant }}>
              <h2 id="account-details-title" className="text-lg font-semibold" style={{ fontFamily: "'Inter', sans-serif", color: tokens.onSurface }}>
                Edit Account Details
              </h2>
              <button
                type="button"
                onClick={handleCloseAccountDetails}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-gray-100"
                style={{ color: tokens.secondary }}
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* First Name & Last Name - Editable */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-xs font-medium mb-1.5" style={{ color: tokens.secondary }}>
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const lettersOnly = raw.replace(/[^A-Za-z]/g, "");
                      if (raw !== lettersOnly) {
                        setFirstName(lettersOnly.slice(0, 50));
                        setFieldErrors((prev) => ({ ...prev, firstName: "First name should only contain letters" }));
                        return;
                      }
                      if (lettersOnly.length > 50) {
                        setFirstName(lettersOnly.slice(0, 50));
                        setFieldErrors((prev) => ({ ...prev, firstName: "name cannot be more than a 50 character" }));
                        return;
                      }
                      setFirstName(lettersOnly);
                      if (fieldErrors.firstName) setFieldErrors((prev) => ({ ...prev, firstName: "" }));
                    }}
                    className="w-full rounded-lg border px-4 py-2.5 text-sm transition-colors"
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: fieldErrors.firstName ? tokens.error : tokens.outlineVariant,
                      color: tokens.onSurface,
                    }}
                    placeholder="First Name"
                    disabled={isSaving}
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-xs font-medium mb-1.5" style={{ color: tokens.secondary }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const lettersOnly = raw.replace(/[^A-Za-z]/g, "");
                      if (raw !== lettersOnly) {
                        setLastName(lettersOnly.slice(0, 50));
                        setFieldErrors((prev) => ({ ...prev, lastName: "Last name should only contain letters" }));
                        return;
                      }
                      if (lettersOnly.length > 50) {
                        setLastName(lettersOnly.slice(0, 50));
                        setFieldErrors((prev) => ({ ...prev, lastName: "name cannot be more than a 50 character" }));
                        return;
                      }
                      setLastName(lettersOnly);
                      if (fieldErrors.lastName) setFieldErrors((prev) => ({ ...prev, lastName: "" }));
                    }}
                    className="w-full rounded-lg border px-4 py-2.5 text-sm transition-colors"
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: fieldErrors.lastName ? tokens.error : tokens.outlineVariant,
                      color: tokens.onSurface,
                    }}
                    placeholder="Last Name"
                    disabled={isSaving}
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Phone Number - Editable if not set, otherwise read-only */}
              <div>
                <label htmlFor="phoneNumber" className="block text-xs font-medium mb-1.5" style={{ color: tokens.secondary }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  value={phoneNumberInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const digitsOnly = raw.replace(/\D/g, "");
                    if (raw !== digitsOnly) {
                      setPhoneNumberInput(digitsOnly.slice(0, 10));
                      setFieldErrors((prev) => ({ ...prev, phoneNumber: "Phone number must be 10 digits" }));
                      return;
                    }
                    if (digitsOnly.length > 10) {
                      setPhoneNumberInput(digitsOnly.slice(0, 10));
                      setFieldErrors((prev) => ({ ...prev, phoneNumber: "Phone number must be 10 digits" }));
                      return;
                    }
                    setPhoneNumberInput(digitsOnly);
                    if (fieldErrors.phoneNumber) setFieldErrors((prev) => ({ ...prev, phoneNumber: "" }));
                  }}
                  readOnly={hasExistingPhone}
                  className="w-full rounded-lg border px-4 py-2.5 text-sm transition-colors"
                  style={{
                    backgroundColor: hasExistingPhone ? tokens.surfaceLow : tokens.surface,
                    borderColor: fieldErrors.phoneNumber ? tokens.error : tokens.outlineVariant,
                    color: tokens.onSurface,
                    cursor: hasExistingPhone ? "not-allowed" : "text",
                  }}
                  placeholder="Enter 10-digit phone number"
                  disabled={isSaving}
                  maxLength={10}
                />
                {fieldErrors.phoneNumber && (
                  <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                    {fieldErrors.phoneNumber}
                  </p>
                )}
                <p className="mt-1 text-[11px]" style={{ color: tokens.secondary }}>
                  {hasExistingPhone ? "Phone number cannot be changed" : "Phone number can only be set once"}
                </p>
              </div>

              {/* Email - Read Only */}
              <div>
                <label htmlFor="email" className="block text-xs font-medium mb-1.5" style={{ color: tokens.secondary }}>
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  readOnly
                  className="w-full rounded-lg border px-4 py-2.5 text-sm"
                  style={{
                    backgroundColor: tokens.surfaceLow,
                    borderColor: tokens.outlineVariant,
                    color: tokens.onSurface,
                    cursor: "not-allowed",
                  }}
                />
                <p className="mt-1 text-[11px]" style={{ color: tokens.secondary }}>Email cannot be changed</p>
              </div>

              {/* Save Message */}
              {saveMessage && (
                <div
                  className="text-sm text-center"
                  style={{ color: saveMessage.includes("success") ? tokens.success : tokens.error }}
                  role="alert"
                >
                  {saveMessage}
                </div>
              )}

              {/* Save Button */}
              <button
                type="button"
                onClick={handleSaveAccountDetails}
                disabled={isSaving || !firstName.trim()}
                className="w-full mt-2 rounded-lg px-5 py-3 text-sm font-medium uppercase tracking-[0.18em] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
                style={{ backgroundColor: tokens.primaryDark, color: "#ffffff" }}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Profile;