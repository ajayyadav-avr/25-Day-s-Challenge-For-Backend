import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import AddressForm from "../components/AddressForm";
import { deleteAddressApi, getAddressesApi } from "../service/address.api";
import { MAX_ADDRESSES } from "../constants/indiaStates";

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
};

const AddressBook = () => {
  const user = useSelector((state) => state.auth.user);
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");

  const hasReachedLimit = addresses.length >= MAX_ADDRESSES;

  useEffect(() => {
    let isActive = true;

    getAddressesApi()
      .then((data) => {
        if (isActive) setAddresses(data.addresses || []);
      })
      .catch(() => {
        if (isActive) setError("Unable to load your addresses.");
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const handleOpenForm = () => {
    if (hasReachedLimit) return;
    setError("");
    setIsFormOpen(true);
  };

  const handleSaved = (address) => {
    setAddresses((current) => [address, ...current]);
    setIsFormOpen(false);
  };

  const handleRemove = async (id) => {
    if (!id || removingId) return;
    setRemovingId(id);
    setError("");
    try {
      await deleteAddressApi(id);
      setAddresses((current) => current.filter((item) => item._id !== id));
    } catch {
      setError("Unable to remove this address.");
    } finally {
      setRemovingId("");
    }
  };

  const shortAddress = (value) => {
    const text = (value || "").trim();
    if (text.length <= 30) return text;
    return `${text.slice(0, 30)}...`;
  };

  const accountEmail = user?.email || "Not provided";

  return (
    <>
      <main
        className="min-h-[calc(100vh-4rem)] pb-14 selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
      >
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span
                className="uppercase tracking-[0.2em] text-[10px]"
                style={{ color: tokens.secondary }}
              >
                MY ACCOUNT
              </span>
              <h1
                className="mt-1.5 text-3xl font-semibold leading-tight sm:text-4xl"
                style={{ fontFamily: "'Inter', sans-serif", color: tokens.onSurface }}
              >
                My Address
              </h1>
            </div>
            <img
              src="/address-illustration.png"
              alt="Address illustration"
              className="w-20 shrink-0 object-contain opacity-95 sm:w-58 lg:w-70"
              loading="lazy"
            />
          </div>

          {error && (
            <p className="mt-3 text-xs sm:text-sm" style={{ color: tokens.error }}>
              {error}
            </p>
          )}

          <div className="mt-6">
            {isLoading ? (
              <div
                className="rounded-xl px-6 py-12 text-center text-xs sm:text-sm"
                style={{ backgroundColor: tokens.surfaceLow, color: tokens.secondary }}
              >
                Loading your addresses...
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div
                  role="button"
                  tabIndex={hasReachedLimit ? -1 : 0}
                  aria-disabled={hasReachedLimit}
                  onClick={handleOpenForm}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleOpenForm();
                    }
                  }}
                  className={`flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl px-6 py-8 text-center transition-colors ${
                    hasReachedLimit
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer hover:opacity-90"
                  }`}
                  style={{
                    backgroundColor: tokens.surfaceLowest,
                    border: `1px dashed ${tokens.outlineVariant}`,
                  }}
                >
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full"
                    style={{ backgroundColor: tokens.primary, color: "#ffffff" }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium" style={{ color: tokens.onSurface }}>
                    Add a new address
                  </span>
                  <span className="text-xs" style={{ color: tokens.secondary }}>
                    {hasReachedLimit
                      ? `Limit of ${MAX_ADDRESSES} addresses reached`
                      : `You can save up to ${MAX_ADDRESSES} addresses`}
                  </span>
                </div>

                {addresses.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="flex min-h-[220px] flex-col rounded-xl p-5"
                    style={{
                      backgroundColor: tokens.surfaceLowest,
                      border: `1px solid ${tokens.outlineVariant}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2
                        className="min-w-0 truncate text-base font-medium leading-snug"
                        style={{ fontFamily: "'Inter', sans-serif", color: tokens.onSurface }}
                        title={item.fullName}
                      >
                        {item.fullName}
                      </h2>
                      <span
                        className="shrink-0 text-[10px] uppercase tracking-[0.18em]"
                        style={{ color: tokens.secondary }}
                      >
                        #{index + 1}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <p className="truncate text-xs sm:text-sm" style={{ color: tokens.secondary }} title={item.address}>
                        <span style={{ color: tokens.onSurface }}>Address: </span>
                        {shortAddress(item.address)}
                      </p>
                      <p className="text-xs sm:text-sm" style={{ color: tokens.secondary }}>
                        <span style={{ color: tokens.onSurface }}>Contact: </span>
                        {item.contact || "Not provided"}
                      </p>
                      <p className="truncate text-xs sm:text-sm" style={{ color: tokens.secondary }}>
                        <span style={{ color: tokens.onSurface }}>Gmail: </span>
                        {accountEmail}
                      </p>
                    </div>

                    <div className="mt-auto flex justify-end pt-5">
                      <button
                        type="button"
                        onClick={() => handleRemove(item._id)}
                        disabled={removingId === item._id}
                        className="rounded-md px-3 py-2 text-[10px] uppercase tracking-[0.16em] transition-opacity hover:opacity-80 disabled:cursor-wait disabled:opacity-60"
                        style={{
                          color: tokens.error,
                          border: `1px solid ${tokens.outlineVariant}`,
                          backgroundColor: "transparent",
                        }}
                      >
                        {removingId === item._id ? "Removing..." : "Remove"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {isFormOpen && (
        <AddressForm
          user={user}
          onClose={() => setIsFormOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
};

export default AddressBook;
