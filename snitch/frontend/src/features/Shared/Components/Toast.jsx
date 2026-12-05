import { useEffect } from "react";

const Toast = ({ message, onDismiss, centered = false }) => {
  useEffect(() => {
    if (!message) return undefined;

    const timeoutId = setTimeout(onDismiss, centered ? 2000 : 3000);
    return () => clearTimeout(timeoutId);
  }, [message, onDismiss, centered]);

  if (!message) return null;

  return (
    <div
      className={
        centered
          ? "fixed left-1/2 top-24 z-[100] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border border-[#C9A96E]/40 px-5 py-3 shadow-xl sm:px-7 sm:py-4"
          : "fixed top-24 right-6 z-[100] flex items-center gap-3 px-5 py-4 shadow-xl"
      }
      style={{
        backgroundColor: "#1b1c1a",
        color: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
      role="status"
      aria-live="polite"
    >
      {centered ? (
        <span
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#C9A96E] text-lg font-semibold text-[#1b1c1a]"
          aria-hidden="true"
        >
          ✓
        </span>
      ) : (
        <span style={{ color: "#C9A96E" }} aria-hidden="true">
          ✓
        </span>
      )}
      <span className={centered ? "min-w-0 text-sm font-medium sm:text-base" : "text-xs"}>
        {message}
      </span>
      {!centered && (
        <button
          type="button"
          className="ml-2 text-lg leading-none opacity-70 hover:opacity-100"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Toast;
