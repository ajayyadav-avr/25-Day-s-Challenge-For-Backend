import { useMemo, useState } from "react";
import { INDIA_STATES } from "../constants/indiaStates";
import { addAddressApi } from "../service/address.api";

const tokens = {
  surfaceLow: "#f5f3f0",
  surfaceLowest: "#ffffff",
  onSurface: "#1b1c1a",
  secondary: "#7A6E63",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
  error: "#a4473f",
};

const emptyErrors = {
  fullName: "",
  address: "",
  pincode: "",
  city: "",
  state: "",
  form: "",
};

const AddressForm = ({ user, onClose, onSaved }) => {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [stateQuery, setStateQuery] = useState("");
  const [isStateListOpen, setIsStateListOpen] = useState(false);
  const [errors, setErrors] = useState(emptyErrors);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contact = user?.contact || "";

  const filteredStates = useMemo(() => {
    const query = stateQuery.trim().toLowerCase();
    if (!query) return INDIA_STATES;
    return INDIA_STATES.filter((item) =>
      item.toLowerCase().includes(query),
    );
  }, [stateQuery]);

  const handlePincodeChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 6);
    setPincode(digitsOnly);
    if (errors.pincode) setErrors((prev) => ({ ...prev, pincode: "" }));
  };

  const handleSelectState = (value) => {
    setState(value);
    setStateQuery(value);
    setIsStateListOpen(false);
    if (errors.state) setErrors((prev) => ({ ...prev, state: "" }));
  };

  const handleStateInput = (event) => {
    const value = event.target.value;
    setStateQuery(value);
    setState("");
    setIsStateListOpen(true);
  };

  const validate = () => {
    const nextErrors = { ...emptyErrors };

    if (!fullName.trim()) nextErrors.fullName = "Name is required";
    if (!address.trim()) nextErrors.address = "Address is required";
    if (!/^\d{6}$/.test(pincode))
      nextErrors.pincode = "Pincode must be exactly 6 digits";
    if (!city.trim()) nextErrors.city = "City is required";

    const matchedState = INDIA_STATES.find(
      (item) => item.toLowerCase() === state.toLowerCase(),
    );
    if (!matchedState) {
      nextErrors.state = "Please select a state from the list";
    }

    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const data = await addAddressApi({
        fullName: fullName.trim(),
        address: address.trim(),
        contact,
        pincode,
        city: city.trim(),
        state,
      });
      onSaved(data.address);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        form:
          error.response?.data?.message ||
          error.response?.data?.errors?.[0]?.msg ||
          "Unable to save the address. Please try again.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClassName = "w-full bg-transparent text-base outline-none";
  const inputStyle = {
    color: tokens.onSurface,
    fontFamily: "'Inter', sans-serif",
  };
  const fieldWrapStyle = {
    backgroundColor: tokens.surfaceLow,
    border: `1px solid ${tokens.outlineVariant}`,
  };
  const labelClassName =
    "mb-2 block text-[10px] uppercase tracking-[0.2em]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-10"
      style={{ backgroundColor: "rgba(27, 28, 26, 0.45)" }}
    >
      <div
        className="w-full max-w-2xl p-6 md:p-10"
        style={{ backgroundColor: tokens.surfaceLowest }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className="text-[10px] uppercase tracking-[0.2em]"
              style={{ color: tokens.secondary }}
            >
              NEW ADDRESS
            </span>
            <h2
              className="mt-2 text-3xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: tokens.onSurface,
              }}
            >
              Add a delivery address
            </h2>
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Username
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle}>
              <input
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (errors.fullName)
                    setErrors((prev) => ({ ...prev, fullName: "" }));
                }}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter first name and last name"
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Address
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle}>
              <textarea
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  if (errors.address)
                    setErrors((prev) => ({ ...prev, address: "" }));
                }}
                className={`${inputClassName} min-h-[80px] resize-none`}
                style={inputStyle}
                placeholder="House no, street, area, landmark"
              />
            </div>
            {errors.address && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.address}
              </p>
            )}
          </div>

          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Pin Code
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle}>
              <input
                value={pincode}
                onChange={handlePincodeChange}
                inputMode="numeric"
                maxLength={6}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter 6 digit pincode"
              />
            </div>
            {errors.pincode && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.pincode}
              </p>
            )}
          </div>

          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              City
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle}>
              <input
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  if (errors.city)
                    setErrors((prev) => ({ ...prev, city: "" }));
                }}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter city"
              />
            </div>
            {errors.city && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.city}
              </p>
            )}
          </div>

          <div className="relative">
            <label className={labelClassName} style={{ color: tokens.outline }}>
              State
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle}>
              <input
                value={stateQuery}
                onChange={handleStateInput}
                onFocus={() => setIsStateListOpen(true)}
                onBlur={() => setTimeout(() => setIsStateListOpen(false), 120)}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter State"
                autoComplete="off"
              />
            </div>
            {isStateListOpen && filteredStates.length > 0 && (
              <ul
                className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto"
                style={{
                  backgroundColor: tokens.surfaceLowest,
                  border: `1px solid ${tokens.outlineVariant}`,
                }}
              >
                {filteredStates.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        handleSelectState(item);
                      }}
                      className="w-full px-4 py-3 text-left text-base transition-colors hover:bg-[#f5f3f0]"
                      style={{ color: tokens.onSurface }}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {errors.state && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.state}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4 pt-2 md:flex-row md:items-end md:justify-between">
            <div className="flex-1">
              <label className={labelClassName} style={{ color: tokens.outline }}>
                Contact Number
              </label>
              <div
                className="px-4 py-3"
                style={{
                  backgroundColor: tokens.surfaceLow,
                  border: `1px solid ${tokens.outlineVariant}`,
                }}
              >
                <input
                  value={contact}
                  readOnly
                  disabled
                  className={`${inputClassName} cursor-not-allowed`}
                  style={{ ...inputStyle, color: tokens.secondary }}
                  placeholder="Not available"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-8 py-4 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{
                  backgroundColor: "transparent",
                  border: `1px solid ${tokens.outline}`,
                  color: tokens.onSurface,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSubmitting}
                className="px-8 py-4 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
                style={{
                  backgroundColor: tokens.primaryDark,
                  color: tokens.surfaceLowest,
                }}
              >
                {isSubmitting ? "Saving..." : "Save"}
              </button>
            </div>
          </div>

          {errors.form && (
            <p className="text-sm" style={{ color: tokens.error }}>
              {errors.form}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
