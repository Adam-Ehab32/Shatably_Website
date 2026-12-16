import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { adminService } from "../../services/adminService.js";
import { isSuperAdmin } from "../../constants/roles.js";
import { USER_STATUSES } from "../../constants/statuses.js";
import { formatCurrency } from "../../utils/formatters.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";


export default function AdminOverviewPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const superAdmin = isSuperAdmin(user);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);

  const loadOverview = async () => {
    try {
      setLoading(true);
      setErrorAlert(null);
      const [statsRes, usersRes] = await Promise.all([
        superAdmin ? adminService.getStats().catch(() => null) : Promise.resolve(null),
        adminService.listUsers({ limit: 20 }),
      ]);
      setStats(statsRes?.data || statsRes || null);
      setUsers(usersRes?.data?.items || usersRes?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [superAdmin]);

  const handleToggleUserStatus = async (targetUser, nextStatus) => {
    try {
      await adminService.updateUserStatus(targetUser.u_id, { status: nextStatus });
      loadOverview();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  return (
    <div className="space-y-6">
      <section className="sh-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
            {superAdmin
              ? isAr
                ? "لوحة المدير العام (Super Admin)"
                : "SUPER ADMIN GOVERNANCE"
              : isAr
              ? "لوحة إشراف المنصة (Moderator)"
              : "PLATFORM MODERATION"}
          </span>
          <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
            {isAr ? "نظرة عامة وإدارة المستخدمين" : "Platform Governance & Directory"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/approvals" className="sh-btn sh-btn--bronze">
            {isAr ? "اعتماد الوثائق والمدفوعات" : "Approvals Queue"}
          </Link>
          <Link to="/admin/reports" className="sh-btn">
            {isAr ? "الشكاوى والتقارير" : "Complaints & Reports"}
          </Link>
        </div>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {/* Super Admin KPIs */}
      {superAdmin && stats && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="sh-card">
            <span className="text-xs text-[#6B7280]">
              {isAr ? "إجمالي المستخدمين" : "Total Users"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1">
              {stats.users?.total ?? stats.totalUsers ?? "—"}
            </div>
          </div>
          <div className="sh-card">
            <span className="text-xs text-[#6B7280]">
              {isAr ? "المشاريع المنشورة" : "Total Job Posts"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1">
              {stats.posts?.total ?? stats.totalPosts ?? "—"}
            </div>
          </div>
          <div className="sh-card">
            <span className="text-xs text-[#6B7280]">
              {isAr ? "العقود المسجلة" : "Total Contracts"}
            </span>
            <div className="text-2xl font-bold text-[#374151] mt-1">
              {stats.contracts?.total ?? stats.totalContracts ?? "—"}
            </div>
          </div>
          <div className="sh-card">
            <span className="text-xs text-[#6B7280]">
              {isAr ? "إجمالي المدفوعات المعتمدة" : "Settled Volume"}
            </span>
            <div className="text-2xl font-bold text-[#2E6F5E] mt-1">
              {formatCurrency(
                stats.payments?.completedAmount ?? stats.totalRevenue ?? 0,
                "EGP"
              )}
            </div>
          </div>
        </section>
      )}

      {/* User Directory & Status Control */}
      <section className="sh-card !p-0 overflow-x-auto">
        <div className="p-4 border-b border-[#E2E0DC]">
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr ? "دليل الحسابات وحالة التفعيل" : "Registered Accounts Directory"}
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <div className="sh-skeleton h-32 w-full" />
          </div>
        ) : (
          <table className="w-full text-start border-collapse text-sm">
            <thead>
              <tr className="bg-[#F7F6F3] border-b border-[#E2E0DC] text-xs font-bold text-[#4B5563]">
                <th className="py-3 px-4 text-start">{isAr ? "الاسم" : "Name"}</th>
                <th className="py-3 px-4 text-start">{isAr ? "البريد الإلكتروني" : "Email"}</th>
                <th className="py-3 px-4 text-start">{isAr ? "الدور" : "Role"}</th>
                <th className="py-3 px-4 text-start">{isAr ? "الحالة" : "Status"}</th>
                <th className="py-3 px-4 text-end">{isAr ? "إجراءات" : "Governance"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0DC]">
              {users.map((u) => (
                <tr key={u.u_id}>
                  <td className="py-3 px-4 font-semibold text-[#374151]">
                    {u.fname} {u.lname}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6B7280]">{u.email}</td>
                  <td className="py-3 px-4 uppercase text-xs font-bold text-[#8C6D53]">
                    {u.role}
                  </td>
                  <td className="py-3 px-4">
                    <Badge status={u.status} lang={lang} />
                  </td>
                  <td className="py-3 px-4 text-end space-x-2 rtl:space-x-reverse">
                    {u.status === USER_STATUSES.ACTIVE ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleUserStatus(u, USER_STATUSES.SUSPENDED)
                        }
                        className="sh-btn !min-h-8 !px-2.5 !text-xs !text-[#9E4747]"
                      >
                        {isAr ? "إيقاف مؤقت" : "Suspend"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleUserStatus(u, USER_STATUSES.ACTIVE)
                        }
                        className="sh-btn !min-h-8 !px-2.5 !text-xs !text-[#2E6F5E]"
                      >
                        {isAr ? "إعادة تفعيل" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}