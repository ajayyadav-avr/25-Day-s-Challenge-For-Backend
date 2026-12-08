import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import AddressForm from "../components/AddressForm";
import { getAddressesApi } from "../service/address.api";
import { MAX_ADDRESSES } from "../constants/indiaStates";

const tokens = {
  surface: "#fbf9f6",
  surfaceLow: "#f5f3f0",
  surfaceLowest: "#ffffff",
  onSurface: "#1b1c1a",
  secondary: "#7A6E63",
  primary: "#C9A96E",
  primaryDark: "#745a27",
  outlineVariant: "#d0c5b5",
  outline: "#7f7668",
  error: "#a4473f",
};

const AddressBook = () => {
  const user = useSelector((state) => state.auth.user);
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState("");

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

  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <main
        className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
        style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
      >
        <div className="mx-auto max-w-6xl px-6 py-12 md:px-12 lg:py-20">
          <span
            className="uppercase tracking-[0.2em] text-[10px]"
            style={{ color: tokens.secondary }}
          >
            MY ACCOUNT
          </span>
          <h1
            className="mt-3 text-4xl font-light leading-tight md:text-5xl"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
          >
            My <i className="italic">Addresses</i>
          </h1>

          {error && (
            <p className="mt-4 text-sm" style={{ color: tokens.error }}>
              {error}
            </p>
          )}

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <aside className="lg:col-span-4">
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
                className={`flex flex-col items-center justify-center gap-4 px-8 py-16 text-center transition-colors ${
                  hasReachedLimit
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:bg-[#fbf9f6]"
                }`}
                style={{
                  backgroundColor: tokens.surfaceLowest,
                  border: `1px dashed ${tokens.outlineVariant}`,
                }}
              >
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: tokens.primary, color: tokens.surfaceLowest }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="26"
                    height="26"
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
                <span className="text-base" style={{ color: tokens.onSurface }}>
                  Add a new address
                </span>
                <span className="text-xs" style={{ color: tokens.secondary }}>
                  {hasReachedLimit
                    ? `Limit of ${MAX_ADDRESSES} addresses reached`
                    : `You can save up to ${MAX_ADDRESSES} addresses`}
                </span>
              </div>
            </aside>

            <section className="space-y-6 lg:col-span-8">
              {isLoading ? (
                <div
                  className="px-8 py-16 text-center text-sm"
                  style={{ backgroundColor: tokens.surfaceLow, color: tokens.secondary }}
                >
                  Loading your addresses...
                </div>
              ) : addresses.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center gap-3 px-8 py-16 text-center"
                  style={{ backgroundColor: tokens.surfaceLow }}
                >
                  <p
                    className="text-2xl font-light"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
                  >
                    No addresses yet
                  </p>
                  <p className="text-sm" style={{ color: tokens.secondary }}>
                    Add your first delivery address using the panel on the left.
                  </p>
                </div>
              ) : (
                addresses.map((item, index) => (
                  <div
                    key={item._id || index}
                    className="p-8"
                    style={{
                      backgroundColor: tokens.surfaceLowest,
                      border: `1px solid ${tokens.outlineVariant}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h2
                        className="text-xl"
                        style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
                      >
                        {item.fullName}
                      </h2>
                      <span
                        className="text-[10px] uppercase tracking-[0.2em]"
                        style={{ color: tokens.secondary }}
                      >
                        Address {index + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: tokens.secondary }}>
                      {item.address}
                    </p>
                    <p className="mt-1 text-sm" style={{ color: tokens.secondary }}>
                      {[item.city, item.state, item.pincode].filter(Boolean).join(", ")}
                    </p>
                    {item.contact && (
                      <p className="mt-3 text-sm" style={{ color: tokens.onSurface }}>
                        Contact: {item.contact}
                      </p>
                    )}
                  </div>
                ))
              )}
            </section>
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
