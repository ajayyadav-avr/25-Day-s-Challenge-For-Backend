import { useEffect } from "react";

const Toast = ({ message, onDismiss }) => {
  useEffect(() => {
    if (!message) return undefined;

    const timeoutId = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timeoutId);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div
      className="fixed top-24 right-6 z-[100] flex items-center gap-3 px-5 py-4 shadow-xl"
      style={{
        backgroundColor: "#1b1c1a",
        color: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
      role="status"
      aria-live="polite"
    >
      <span style={{ color: "#C9A96E" }} aria-hidden="true">
        ✓
      </span>
      <span className="text-xs">{message}</span>
      <button
        type="button"
        className="ml-2 text-lg leading-none opacity-70 hover:opacity-100"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
