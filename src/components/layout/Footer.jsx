import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Footer({ lang = "en" }) {
  const { user } = useAuth();
  const [complaint, setComplaint] = useState({ subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!complaint.subject.trim() || !complaint.message.trim()) return;
    const existing = JSON.parse(localStorage.getItem("shatably_complaints") || "[]");
    existing.unshift({
      id: `cmp_${Date.now()}`,
      submittedBy: user?.email || user?.fname || "Guest",
      subject: complaint.subject.trim(),
      message: complaint.message.trim(),
      status: "OPEN",
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("shatably_complaints", JSON.stringify(existing));
    setComplaint({ subject: "", message: "" });
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <footer className="sh-footer">
      <div className="sh-footer__grid">
        <div>
          <div className="sh-brand" style={{ marginBottom: "10px" }}>
            <img src="/shatably-logo.png" alt="Shatably" className="sh-brand__logo" />
            <span>{lang === "ar" ? "شطبلي — Shatably" : "شطبلي — Shatably"}</span>
          </div>
          <p style={{ color: "var(--ink-secondary)", fontSize: "14px", margin: "0 0 8px" }}>
            {lang === "ar"
              ? "منصة متكاملة للتشطيبات والترميمات وإدارة المراحل والعقود للأفراد والشركات."
              : "Finishing, renovation, milestone tracking, and contract workflows for clients and providers."}
          </p>
          <p className="tabular-nums" style={{ color: "var(--ink-muted)", fontSize: "13px", margin: 0 }}>
            support@shatably.eg · +20 2 2700 4190
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px" }}>
          <strong style={{ fontSize: "14px" }}>
            {lang === "ar" ? "إرسال شكوى أو دعم فني للإدارة" : "Submit Complaint / Support to Admin"}
          </strong>
          <input
            className="sh-input"
            placeholder={lang === "ar" ? "عنوان البلاغ" : "Complaint subject"}
            value={complaint.subject}
            onChange={(e) => setComplaint((p) => ({ ...p, subject: e.target.value }))}
          />
          <textarea
            className="sh-textarea"
            rows={2}
            placeholder={lang === "ar" ? "اشرح المشكلة بالتفصيل..." : "Describe your issue..."}
            value={complaint.message}
            onChange={(e) => setComplaint((p) => ({ ...p, message: e.target.value }))}
          />
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button type="submit" className="sh-btn sh-btn--bronze">
              {lang === "ar" ? "إرسال البلاغ" : "Send to Admin"}
            </button>
            {sent && (
              <span className="sh-tag sh-tag--bronze">
                {lang === "ar" ? "تم الإرسال للإدارة" : "Sent to Admin"}
              </span>
            )}
          </div>
        </form>
      </div>
    </footer>
  );
}
