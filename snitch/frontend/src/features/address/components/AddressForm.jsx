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
  contact: "",
  form: "",
};

const isValidIndianPincode = (pincode) => /^[1-9][0-9]{5}$/.test(String(pincode).trim());
const isValidIndianPhone = (phone) => /^[6-9]\d{9}$/.test(String(phone).trim());
const isValidName = (name) => /^[A-Za-z ]+$/.test(name);

const AddressForm = ({ user, onClose, onSaved }) => {
  const [fullName, setFullName] = useState((user?.fullName || "").replace(/[^A-Za-z ]/g, "").slice(0, 50));
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [stateQuery, setStateQuery] = useState("");
  const [isStateListOpen, setIsStateListOpen] = useState(false);
  const [errors, setErrors] = useState(emptyErrors);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contact, setContact] = useState((user?.contact || "").replace(/\D/g, "").slice(0, 10));
  const [flashFields, setFlashFields] = useState({});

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
    if (state) return;
    const value = event.target.value;
    setStateQuery(value);
    setState("");
    setIsStateListOpen(true);
  };

  const handleStateKeyDown = (event) => {
    if (!state) return;
    if (event.key === "Backspace" || event.key === "Delete") {
      setState("");
      setStateQuery("");
      setIsStateListOpen(true);
    }
  };

  const handleContactChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 10);
    setContact(digitsOnly);
    if (digitsOnly.length > 0 && !/^[6-9]/.test(digitsOnly)) {
      setErrors((prev) => ({ ...prev, contact: "Please enter valid Indian Phone number" }));
    } else if (errors.contact) {
      setErrors((prev) => ({ ...prev, contact: "" }));
    }
  };

  const flashInvalid = (invalidKeys) => {
    const next = {};
    invalidKeys.forEach((key) => { next[key] = true; });
    setFlashFields(next);
    setTimeout(() => setFlashFields({}), 900);
  };

  const validate = () => {
    const nextErrors = { ...emptyErrors };
    const trimmedName = fullName.trim();
    const trimmedAddress = address.trim();
    const trimmedCity = city.trim();

    if (!trimmedName) nextErrors.fullName = "Name is required";
    else if (!isValidName(trimmedName)) nextErrors.fullName = "Name can contain only letters";
    else if (trimmedName.length > 50) nextErrors.fullName = "name cannot be more than a 50 character";

    if (!trimmedAddress) nextErrors.address = "Address is required";
    else if (trimmedAddress.length > 200) nextErrors.address = "Address cannot be more than a 200 characters.";

    if (!pincode) nextErrors.pincode = "Pincode is required";
    else if (!isValidIndianPincode(pincode)) nextErrors.pincode = "Please enter a valid Indian pincode";

    if (!trimmedCity) nextErrors.city = "City is required";
    else if (trimmedCity.length > 50) nextErrors.city = "City cannot be more than a 50 character.";

    if (!contact) nextErrors.contact = "Contact number is required";
    else if (!isValidIndianPhone(contact)) nextErrors.contact = "Please enter valid Indian Phone number";

    const matchedState = INDIA_STATES.find((item) => item.toLowerCase() === state.toLowerCase());
    if (!matchedState) nextErrors.state = "Please select a state from the list";

    setErrors(nextErrors);
    const invalidKeys = Object.keys(nextErrors).filter((key) => key !== "form" && nextErrors[key]);
    if (invalidKeys.length) flashInvalid(invalidKeys);
    return invalidKeys.length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const data = await addAddressApi({
        fullName: fullName.trim(),
        address: address.trim(),
        contact: contact.trim(),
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
  const fieldWrapStyle = (key) => ({
    backgroundColor: flashFields[key] ? "#fdeaea" : tokens.surfaceLow,
    border: `1px solid ${flashFields[key] ? tokens.error : errors[key] ? tokens.error : tokens.outlineVariant}`,
    transition: "border-color 0.2s ease, background-color 0.2s ease",
  });
  const labelClassName =
    "mb-2 block text-[10px] uppercase tracking-[0.2em]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-address-title"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl"
        style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: tokens.outlineVariant }}
        >
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: tokens.secondary }}>
              NEW ADDRESS
            </span>
            <h2
              id="add-address-title"
              className="mt-1 text-lg font-semibold"
              style={{ fontFamily: "'Inter', sans-serif", color: tokens.onSurface }}
            >
              Add a delivery address
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-black/5"
            style={{ color: tokens.secondary }}
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Username
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle("fullName")}>
              <input
                value={fullName}
                onChange={(event) => {
                  const value = event.target.value.replace(/[^A-Za-z ]/g, "");
                  if (value.length > 50) {
                    setFullName(value.slice(0, 50));
                    setErrors((prev) => ({ ...prev, fullName: "name cannot be more than a 50 character" }));
                    return;
                  }
                  setFullName(value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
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
            <div className="px-4 py-3" style={fieldWrapStyle("address")}>
              <textarea
                value={address}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value.length > 200) {
                    setAddress(value.slice(0, 200));
                    setErrors((prev) => ({
                      ...prev,
                      address: "Address cannot be more than a 200 characters.",
                    }));
                    return;
                  }
                  setAddress(value);
                  if (errors.address)
                    setErrors((prev) => ({ ...prev, address: "" }));
                }}
                className={`${inputClassName} min-h-[80px] resize-none`}
                style={inputStyle}
                placeholder="House no, street, area, landmark"
              />
            </div>
            <div className="mt-1 flex items-start justify-between gap-3">
              {errors.address ? (
                <p className="text-xs" style={{ color: tokens.error }}>
                  {errors.address}
                </p>
              ) : (
                <span />
              )}
              <p className="ml-auto text-[11px]" style={{ color: tokens.secondary }}>
                {address.length}/200
              </p>
            </div>
          </div>

          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Pin Code
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle("pincode")}>
              <input
                value={pincode}
                onChange={(event) => {
                  const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 6);
                  setPincode(digitsOnly);
                  if (digitsOnly.length > 0 && !/^[1-9]/.test(digitsOnly)) {
                    setErrors((prev) => ({ ...prev, pincode: "Please enter a valid Indian pincode" }));
                  } else if (errors.pincode) {
                    setErrors((prev) => ({ ...prev, pincode: "" }));
                  }
                }}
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
            <div className="px-4 py-3" style={fieldWrapStyle("city")}>
              <input
                value={city}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value.length > 50) {
                    setCity(value.slice(0, 50));
                    setErrors((prev) => ({
                      ...prev,
                      city: "City cannot be more than a 50 character.",
                    }));
                    return;
                  }
                  setCity(value);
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
            <div className="px-4 py-3" style={fieldWrapStyle("state")}>
              <input
                value={stateQuery}
                onChange={handleStateInput}
                onKeyDown={handleStateKeyDown}
                onFocus={() => !state && setIsStateListOpen(true)}
                onBlur={() => setTimeout(() => setIsStateListOpen(false), 120)}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter State"
                autoComplete="off"
                readOnly={Boolean(state)}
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

          <div>
            <label className={labelClassName} style={{ color: tokens.outline }}>
              Contact Number
            </label>
            <div className="px-4 py-3" style={fieldWrapStyle("contact")}>
              <input
                value={contact}
                onChange={handleContactChange}
                inputMode="numeric"
                maxLength={10}
                className={inputClassName}
                style={inputStyle}
                placeholder="Enter 10 digit contact number"
              />
            </div>
            {errors.contact && (
              <p className="mt-1 text-xs" style={{ color: tokens.error }}>
                {errors.contact}
              </p>
            )}
          </div>

          {errors.form && (
            <p className="text-sm" style={{ color: tokens.error }}>
              {errors.form}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-lg px-4 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60"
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
              className="flex-1 rounded-lg px-4 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
              style={{
                backgroundColor: tokens.primaryDark,
                color: tokens.surfaceLowest,
              }}
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
