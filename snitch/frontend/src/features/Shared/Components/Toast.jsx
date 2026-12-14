import { useEffect } from "react";

const Toast = ({
  message,
  onDismiss,
  centered = true,
  variant = "success",
}) => {
  useEffect(() => {
    if (!message) return undefined;

    const timeoutId = setTimeout(onDismiss, centered ? 1500 : 2500);
    return () => clearTimeout(timeoutId);
  }, [message, onDismiss, centered]);

  if (!message) return null;

  return (
    <div
      className={
        centered
          ? "fixed left-1/2 top-[4.5rem] z-[100] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-[#C9A96E]/40 px-3.5 py-1.5 shadow-lg"
          : "fixed right-4 top-[4.5rem] z-[100] flex items-center gap-2 rounded-lg border px-3.5 py-2 shadow-lg"
      }
      style={{
        backgroundColor: variant === "error" ? "#a4473f" : "#181816",
        borderColor: variant === "error" ? "#a4473f" : "#C9A96E",
        color: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
    >
      {centered ? (
        <span
          className={`flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold ${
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
          className="text-xs font-bold"
          style={{ color: variant === "error" ? "#fbf9f6" : "#C9A96E" }}
          aria-hidden="true"
        >
          {variant === "error" ? "!" : "✓"}
        </span>
      )}
      <span className="min-w-0 text-xs font-medium tracking-wide">
        {message}
      </span>
      {!centered && (
        <button
          type="button"
          className="ml-1.5 text-sm leading-none opacity-70 hover:opacity-100 cursor-pointer"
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
