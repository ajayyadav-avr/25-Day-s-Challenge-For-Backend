import { useEffect } from "react";

const Toast = ({
  message,
  onDismiss,
  centered = true,
  variant = "success",
}) => {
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
        backgroundColor: variant === "error" ? "#a4473f" : "#1b1c1a",
        borderColor: variant === "error" ? "#a4473f" : "#C9A96E",
        color: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
    >
      {centered ? (
        <span
          className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-lg font-semibold ${
            variant === "error"
              ? "bg-[#fbf9f6] text-[#a4473f]"
              : "bg-[#C9A96E] text-[#1b1c1a]"
          }`}
          aria-hidden="true"
        >
          {variant === "error" ? "!" : "✓"}
        </span>
      ) : (
        <span
          style={{ color: variant === "error" ? "#fbf9f6" : "#C9A96E" }}
          aria-hidden="true"
        >
          {variant === "error" ? "!" : "✓"}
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
