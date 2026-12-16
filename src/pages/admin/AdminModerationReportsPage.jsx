import { useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { adminService } from "../../services/adminService.js";
import { isSuperAdmin } from "../../constants/roles.js";
import { formatDate } from "../../utils/formatters.js";
import Badge from "../../components/ui/Badge.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function AdminModerationReportsPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const superAdmin = isSuperAdmin(user);

  const [complaints, setComplaints] = useState(() =>
    JSON.parse(localStorage.getItem("shatably_complaints") || "[]")
  );

  const handleResolveComplaint = (id) => {
    const next = complaints.map((c) =>
      c.id === id ? { ...c, status: "COMPLETED" } : c
    );
    setComplaints(next);
    localStorage.setItem("shatably_complaints", JSON.stringify(next));
  };

  return (
    <div className="space-y-6">
      <section className="sh-card">
        <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
          {isAr ? "الشكاوى والتقارير التشغيلية" : "COMPLAINTS & EXPORTS"}
        </span>
        <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
          {isAr
            ? "صندوق شكاوى المستخدمين وتقارير المنصة"
            : "User Complaints Inbox & CSV Reports"}
        </h1>
      </section>

      {/* Super Admin CSV Exports */}
      {superAdmin && (
        <section className="sh-card space-y-3">
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr ? "تصدير تقارير البيانات (CSV)" : "Export Platform Reports (CSV)"}
          </h2>
          <div className="flex flex-wrap gap-2">
            {["users", "posts", "contracts", "payments"].map((type) => (
              <a
                key={type}
                href={adminService.getReportDownloadUrl(type, { format: "csv" })}
                target="_blank"
                rel="noreferrer"
                className="sh-btn !min-h-9 !text-xs uppercase"
              >
                {isAr ? `تصدير تقرير ${type}` : `Download ${type} CSV`}
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Footer-Submitted Complaints Inbox */}
      <section className="sh-card space-y-4">
        <h2 className="text-base font-bold text-[#374151] m-0 pb-3 border-b border-[#E2E0DC]">
          {isAr
            ? `الشكاوى والاستفسارات الواردة (${complaints.length})`
            : `Submitted User Inquiries (${complaints.length})`}
        </h2>

        {complaints.length === 0 ? (
          <p className="text-xs text-[#6B7280] m-0">
            {isAr
              ? "لا توجد شكاوى مسجلة من نموذج الفوتر حتى الآن."
              : "No complaints submitted yet."}
          </p>
        ) : (
          <div className="space-y-3">
            {complaints.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-[#F7F6F3] border border-[#E2E0DC] flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-[#374151]">{item.subject}</strong>
                    <Badge
                      status={item.status === "COMPLETED" ? "COMPLETED" : "OPEN"}
                      lang={lang}
                    />
                  </div>
                  <p className="text-xs text-[#4B5563] m-0">{item.message}</p>
                  <span className="text-[11px] text-[#6B7280] block tabular-nums">
                    {item.submittedBy} ·{" "}
                    {formatDate(item.createdAt, isAr ? "ar-EG" : "en-US")}
                  </span>
                </div>

                {item.status !== "COMPLETED" && (
                  <button
                    type="button"
                    onClick={() => handleResolveComplaint(item.id)}
                    className="sh-btn sh-btn--bronze !min-h-8 !px-3 !text-xs"
                  >
                    {isAr ? "إغلاق الشكوى" : "Mark Resolved"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}