import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../auth/hook/useAuth";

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
    <main
      className="min-h-[calc(100vh-4rem)] pb-14 selection:bg-[#C9A96E]/30"
      style={{ backgroundColor: tokens.surface, fontFamily: "'Inter', sans-serif" }}
    >
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <span
          className="uppercase tracking-[0.2em] text-[10px]"
          style={{ color: tokens.secondary }}
        >
          MY ACCOUNT
        </span>
        <h1
          className="mt-1.5 text-2xl font-medium leading-tight sm:text-3xl"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
        >
          Your Profile
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-5">
            <div
              className="flex flex-col items-center rounded-t-xl px-6 py-7 text-center"
              style={{ backgroundColor: tokens.surfaceLow }}
            >
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-medium"
                style={{ backgroundColor: tokens.primary, color: "#ffffff" }}
              >
                {initials}
              </div>
              <h2
                className="mt-4 text-xl font-medium sm:text-2xl"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
              >
                {user?.fullName || "Guest"}
              </h2>
              <p className="mt-1 text-xs" style={{ color: tokens.secondary }}>
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Member"}
              </p>
            </div>

            <div
              className="mt-4 rounded-xl px-6 py-6"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
            >
              <div className="space-y-5">
                {details.map(({ label, value }) => (
                  <div key={label} className="space-y-1">
                    <p
                      className="text-[10px] uppercase tracking-[0.2em]"
                      style={{ color: tokens.secondary }}
                    >
                      {label}
                    </p>
                    <p
                      className="break-words text-sm"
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
                className="mt-6 w-full rounded-lg py-3 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-85 cursor-pointer"
                style={{
                  backgroundColor: "transparent",
                  border: `1px solid ${tokens.outlineVariant}`,
                  color: tokens.onSurface,
                }}
              >
                My Address
              </button>

              <button
                type="button"
                onClick={handleLogoutClick}
                className="mt-3 w-full rounded-lg py-3 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: tokens.primaryDark, color: "#ffffff" }}
              >
                Logout
              </button>
            </div>
          </aside>

          <section className="lg:col-span-7">
            <div
              className="flex h-full flex-col justify-center rounded-xl px-6 py-8 sm:px-8 sm:py-10"
              style={{ backgroundColor: tokens.surfaceLowest, border: `1px solid ${tokens.outlineVariant}` }}
            >
              <span
                className="text-[10px] uppercase tracking-[0.2em]"
                style={{ color: tokens.secondary }}
              >
                ORDER HISTORY
              </span>
              <h2
                className="mt-2 text-2xl font-medium sm:text-3xl"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: tokens.onSurface }}
              >
                Your Orders
              </h2>
              <p
                className="mt-3 max-w-md text-xs leading-relaxed sm:text-sm"
                style={{ color: tokens.secondary }}
              >
                Track your recent purchases, review past orders, and follow the
                status of every piece you have ordered.
              </p>
              <Link
                to="/orders"
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90 md:w-fit"
                style={{ backgroundColor: tokens.primaryDark, color: "#ffffff" }}
              >
                View My Orders
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Profile;
