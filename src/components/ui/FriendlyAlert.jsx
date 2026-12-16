export default function FriendlyAlert({ error, onDismiss, style = {} }) {
  if (!error) return null;

  const lang =
    (typeof document !== "undefined" && document.documentElement.lang) || "ar";
  const isAr = lang === "ar";

  const item =
    typeof error === "string"
      ? {
          title: isAr ? "تنبيه" : "Notice",
          cause: error,
          solution: isAr
            ? "يرجى المحاولة مرة أخرى."
            : "Please try again.",
        }
      : error;

  return (
    <div
      role="alert"
      style={{
        display: "grid",
        gap: "6px",
        padding: "14px 16px",
        borderRadius: "12px",
        border: "1px solid #e2e0dc",
        borderInlineStart: "4px solid #8c6d53",
        backgroundColor: "#f7f6f3",
        color: "#374151",
        textAlign: "start",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <strong style={{ fontSize: "14.5px", color: "#1f2937" }}>
          {item.title}
        </strong>
        {typeof onDismiss === "function" && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={isAr ? "إغلاق التنبيه" : "Close alert"}
            style={{
              background: "transparent",
              border: "none",
              color: "#4b5563",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              padding: "2px 6px",
            }}
          >
            {isAr ? "إغلاق" : "Dismiss"}
          </button>
        )}
      </div>

      {item.cause && (
        <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.55, color: "#374151" }}>
          <strong>{isAr ? "السبب:" : "Reason:"}</strong> {item.cause}
        </p>
      )}

      {item.solution && (
        <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.55, color: "#4b5563" }}>
          <strong>{isAr ? "الحل:" : "How to fix:"}</strong> {item.solution}
        </p>
      )}
    </div>
  );
}
