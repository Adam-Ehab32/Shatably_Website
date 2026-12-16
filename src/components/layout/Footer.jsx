import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import BrandLogo from "../ui/BrandLogo.jsx";

export default function Footer({ lang = "ar" }) {
  const { user } = useAuth();
  const [complaint, setComplaint] = useState({ subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!complaint.subject.trim() || !complaint.message.trim()) return;

    const existing = JSON.parse(localStorage.getItem("shatably_complaints") || "[]");
    existing.unshift({
      id: `cmp_${Date.now()}`,
      submittedBy: user?.email || [user?.fname, user?.lname].filter(Boolean).join(" ") || "Guest",
      subject: complaint.subject.trim(),
      message: complaint.message.trim(),
      status: "OPEN",
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("shatably_complaints", JSON.stringify(existing));

    setComplaint({ subject: "", message: "" });
    setSent(true);
    setTimeout(() => setSent(false), 3500);
  };

  return (
    <footer className="bg-white border-t border-[#E2E0DC] mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Brand & Platform Info */}
        <div className="lg:col-span-5 space-y-3">
          <BrandLogo />
          <p className="text-sm text-[#4B5563] max-w-md m-0">
            {lang === "ar"
              ? "منصة شطبلي للتشطيبات المعمارية والمقاولات — تربط أصحاب الوحدات بأمهر الفنيين وشركات المقاولات المعتمدة وفق مراحل عمل واضحة."
              : "Shatably is an architectural finishing and renovation marketplace connecting property owners with verified craftsmen and contracting companies."}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-[#374151] tabular-nums">
            <span className="px-2.5 py-1 rounded-md bg-[#F7F6F3] border border-[#E2E0DC]">
              {lang === "ar" ? "الخط الساخن: 19820" : "Hotline: 19820"}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#F7F6F3] border border-[#E2E0DC]">
              support@shatably.com
            </span>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#6B7280]">
            <Link to="/jobs" className="hover:text-[#8C6D53]">
              {lang === "ar" ? "تصفح المشاريع" : "Browse Open Jobs"}
            </Link>
            <Link to="/providers" className="hover:text-[#8C6D53]">
              {lang === "ar" ? "دليل مقدمي الخدمات" : "Explore Providers"}
            </Link>
            <Link to="/register" className="hover:text-[#8C6D53]">
              {lang === "ar" ? "انضم كفني أو شركة" : "Join as Provider"}
            </Link>
          </div>
        </div>

        {/* Embedded Complaint / Inquiry Form to Admins */}
        <div className="lg:col-span-7 bg-[#F7F6F3] border border-[#E2E0DC] rounded-xl p-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#374151] m-0">
                {lang === "ar"
                  ? "إرسال شكوى أو استفسار لإدارة المنصة"
                  : "Send Complaint / Inquiry to Admins"}
              </h2>
              {sent && (
                <span className="sh-tag sh-tag--sage">
                  {lang === "ar" ? "تم استلام رسالتك بنجاح" : "Submitted to Admin Inbox"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                maxLength={120}
                className="sh-input"
                placeholder={lang === "ar" ? "موضوع الشكوى أو الاستفسار" : "Subject"}
                value={complaint.subject}
                onChange={(e) => setComplaint((p) => ({ ...p, subject: e.target.value }))}
              />
              <input
                type="text"
                disabled
                className="sh-input !bg-[#F1EFEA] !text-[#6B7280]"
                value={
                  user?.email ||
                  (lang === "ar" ? "إرسال كزائر / مستخدم" : "Submitting as Guest / Member")
                }
              />
            </div>

            <textarea
              rows={2}
              required
              maxLength={1000}
              className="sh-textarea"
              placeholder={
                lang === "ar"
                  ? "اكتب تفاصيل الشكوى أو رقم العقد للمراجعة..."
                  : "Describe your inquiry or contract reference..."
              }
              value={complaint.message}
              onChange={(e) => setComplaint((p) => ({ ...p, message: e.target.value }))}
            />

            <div className="flex justify-end">
              <button type="submit" className="sh-btn sh-btn--bronze !min-h-9 !text-xs">
                {lang === "ar" ? "إرسال للإدارة" : "Send to Admins"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </footer>
  );
}