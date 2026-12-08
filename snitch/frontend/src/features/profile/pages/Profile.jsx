import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";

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
};

const Profile = () => {
  const user = useSelector((state) => state.auth.user);
  const { handleLogout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.fullName || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogoutClick = async () => {
    await handleLogout();
    navigate("/");
  };

  const details = [
    { label: "Contact", value: user?.contact || "—" },
    { label: "Gmail", value: user?.email || "—" },
  ];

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
            Your Profile
          </h1>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <aside className="lg:col-span-5">
              <div
                className="flex flex-col items-center px-8 py-10 text-center"
                style={{ backgroundColor: tokens.surfaceLow }}
              >
                <div
                  className="flex h-24 w-24 items-center justify-center rounded-full text-3xl font-medium"
                  style={{ backgroundColor: tokens.primary, color: tokens.surfaceLowest }}
                >
                  {initials}
                </div>
                <h2
                  className="mt-6 text-3xl font-light"
                  style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
                >
                  {user?.fullName || "Guest"}
                </h2>
                <p className="mt-2 text-sm" style={{ color: tokens.secondary }}>
                  {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Member"}
                </p>
              </div>

              <div
                className="mt-6 px-8 py-8"
                style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
              >
                <div className="space-y-8">
                  {details.map(({ label, value }) => (
                    <div key={label} className="space-y-2">
                      <p
                        className="text-[10px] uppercase tracking-[0.2em]"
                        style={{ color: tokens.outline }}
                      >
                        {label}
                      </p>
                      <p
                        className="break-words text-base"
                        style={{ color: tokens.onSurface }}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/address")}
                  className="mt-10 w-full py-4 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "transparent",
                    border: `1px solid ${tokens.outline}`,
                    color: tokens.onSurface,
                  }}
                >
                  My Address
                </button>

                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="mt-4 w-full py-4 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
                  style={{ backgroundColor: tokens.primaryDark, color: tokens.surfaceLowest }}
                >
                  Logout
                </button>
              </div>
            </aside>

            <section className="lg:col-span-7">
              <div
                className="flex h-full flex-col justify-center px-8 py-12 md:px-12 md:py-16"
                style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
              >
                <span
                  className="text-[10px] uppercase tracking-[0.2em]"
                  style={{ color: tokens.secondary }}
                >
                  ORDER HISTORY
                </span>
                <h2
                  className="mt-3 text-3xl font-light md:text-4xl"
                  style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
                >
                  Your Orders
                </h2>
                <p
                  className="mt-4 max-w-md text-sm leading-relaxed"
                  style={{ color: tokens.secondary }}
                >
                  Track your recent purchases, review past orders, and follow the
                  status of every piece you have ordered.
                </p>
                <Link
                  to="/orders"
                  className="mt-8 inline-flex w-full items-center justify-center px-8 py-4 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-90 md:w-auto"
                  style={{ backgroundColor: tokens.primaryDark, color: tokens.surfaceLowest }}
                >
                  View My Orders
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
};

export default Profile;
