import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { providerService } from "../../services/providerService.js";
import { contractService } from "../../services/contractService.js";
import { CONTRACT_STATUSES, PROVIDER_DOC_STATUSES } from "../../constants/statuses.js";
import { buildFriendlyError } from "../../utils/friendlyError.js";
import Badge from "../../components/ui/Badge.jsx";
import FriendlyAlert from "../../components/ui/FriendlyAlert.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";


export default function PortfolioVerificationPage() {
  const { user, refreshMe } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  const provider = user?.provider || {};
  const docStatus = provider.doc_status || PROVIDER_DOC_STATUSES.PENDING;

  const [portfolioItems, setPortfolioItems] = useState([]);
  const [completedContracts, setCompletedContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorAlert, setErrorAlert] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  // Verification Docs Upload
  const [docFiles, setDocFiles] = useState([]);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  // Portfolio Creation Form
  const [contractId, setContractId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [portfolioImages, setPortfolioImages] = useState([]);
  const [creatingItem, setCreatingItem] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.u_id) return;
    try {
      setLoading(true);
      setErrorAlert(null);
      const [portRes, conRes] = await Promise.all([
        providerService.listPortfolio(user.u_id).catch(() => ({ data: { items: [] } })),
        contractService.list({ limit: 50 }).catch(() => ({ data: { items: [] } })),
      ]);

      const items = portRes?.data?.items || portRes?.items || portRes?.data || [];
      setPortfolioItems(Array.isArray(items) ? items : []);

      const allContracts = conRes?.data?.items || conRes?.items || [];
      const completed = allContracts.filter(
        (c) => c.status === CONTRACT_STATUSES.COMPLETED
      );
      setCompletedContracts(completed);
      if (completed.length > 0 && !contractId) {
        setContractId(completed[0].contract_id);
      }
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setLoading(false);
    }
  }, [user?.u_id, contractId, lang]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadDocs = async (e) => {
    e.preventDefault();
    if (docFiles.length === 0) return;
    setErrorAlert(null);
    setSuccessMsg("");

    try {
      setUploadingDocs(true);
      await providerService.uploadMyDocs(docFiles);
      setDocFiles([]);
      if (typeof refreshMe === "function") {
        await refreshMe();
      }
      setSuccessMsg(
        isAr
          ? "تم رفع مستندات التوثيق بنجاح وهي الآن قيد المراجعة."
          : "Verification documents uploaded and queued for review."
      );
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setUploadingDocs(false);
    }
  };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (!contractId || !title.trim()) return;
    setErrorAlert(null);
    setSuccessMsg("");

    try {
      setCreatingItem(true);
      await providerService.createPortfolioItem(
        {
          contract_id: contractId,
          title: title.trim(),
          ...(description.trim() ? { description: description.trim() } : {}),
        },
        portfolioImages
      );
      setTitle("");
      setDescription("");
      setPortfolioImages([]);
      setSuccessMsg(
        isAr
          ? "تمت إضافة المشروع المنجز إلى معرض أعمالك الموثق."
          : "Completed project added to your verified portfolio."
      );
      loadData();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    } finally {
      setCreatingItem(false);
    }
  };

  const handleDeletePortfolio = async (pid) => {
    try {
      await providerService.deletePortfolioItem(pid);
      loadData();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, lang));
    }
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Provider Identity & Verification Documents */}
      <section className="sh-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0DC] pb-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D53]">
              {isAr ? "توثيق الهوية والسجل المهني" : "VERIFICATION CREDENTIALS"}
            </span>
            <h1 className="text-xl font-bold text-[#374151] mt-1 mb-0">
              {isAr ? "مستندات الاعتماد ومعرض الأعمال" : "Verification Docs & Portfolio"}
            </h1>
          </div>
          <Badge status={docStatus} lang={lang} />
        </div>

        <p className="text-xs text-[#4B5563] m-0">
          {isAr
            ? "ارفع صورة بطاقة الرقم القومي أو السجل التجاري والبطاقة الضريبية (PDF, JPG, PNG, WebP — بحد أقصى 5 ملفات)."
            : "Upload your National ID, syndicate card, or commercial registry (PDF, JPG, PNG, WebP — up to 5 files)."}
        </p>

        <form onSubmit={handleUploadDocs} className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sh-input max-w-md !py-1.5 text-xs"
            onChange={(e) => setDocFiles(Array.from(e.target.files || []).slice(0, 5))}
          />
          <button
            type="submit"
            disabled={uploadingDocs || docFiles.length === 0}
            className="sh-btn sh-btn--bronze"
          >
            {uploadingDocs
              ? isAr
                ? "جاري الرفع..."
                : "Uploading..."
              : isAr
              ? "رفع مستندات التوثيق"
              : "Upload Documents"}
          </button>
        </form>
      </section>

      <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} />

      {successMsg && (
        <div className="px-4 py-3 rounded-lg bg-[#EEF5F2] border border-[#2E6F5E]/30 text-[#2E6F5E] text-sm font-semibold">
          {successMsg}
        </div>
      )}

      {/* Section 2: Create Portfolio Item from a Completed Contract */}
      <section className="sh-card space-y-4">
        <div className="border-b border-[#E2E0DC] pb-3">
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr
              ? "إضافة مشروع منجز إلى معرض الأعمال"
              : "Add Completed Contract to Portfolio"}
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5 mb-0">
            {isAr
              ? "يرتبط كل عمل في المعرض بعقد مكتمل على المنصة لتعزيز موثوقيتك أمام العملاء."
              : "Each portfolio item is linked to a verified COMPLETED contract on Shatably."}
          </p>
        </div>

        {completedContracts.length === 0 ? (
          <div className="p-4 rounded-lg bg-[#F7F6F3] border border-[#E2E0DC] text-xs text-[#4B5563]">
            {isAr
              ? "لا توجد عقود مكتملة متاحة حالياً. عند إتمام أول عقد لك ستتمكن من إضافته هنا مع صور التشطيب."
              : "No completed contracts available yet. Once you complete your first contract, you can showcase it here with photos."}
          </div>
        ) : (
          <form onSubmit={handleCreatePortfolio} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "العقد المكتمل" : "Completed Contract"}
                </span>
                <select
                  required
                  className="sh-select"
                  value={contractId}
                  onChange={(e) => setContractId(e.target.value)}
                >
                  {completedContracts.map((c) => (
                    <option key={c.contract_id} value={c.contract_id}>
                      {c.jobPost?.title || `Contract #${String(c.contract_id).slice(0, 8)}`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5563]">
                  {isAr ? "عنوان العمل في المعرض" : "Portfolio Entry Title"}
                </span>
                <input
                  required
                  maxLength={150}
                  className="sh-input"
                  placeholder={
                    isAr
                      ? "مثال: تشطيب ألترا سوبر لوكس — فيلا الشيخ زايد"
                      : "e.g. Ultra Super Lux Finishing — Sheikh Zayed Villa"
                  }
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "تفاصيل التنفيذ والخامات" : "Project Highlights & Materials"}
              </span>
              <textarea
                rows={3}
                maxLength={2000}
                className="sh-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5563]">
                {isAr ? "صور التشطيب النهائي (حتى 10 صور)" : "Finished Work Photos (up to 10)"}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sh-input !py-1.5 text-xs"
                onChange={(e) =>
                  setPortfolioImages(Array.from(e.target.files || []).slice(0, 10))
                }
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={creatingItem}
                className="sh-btn sh-btn--bronze"
              >
                {creatingItem
                  ? isAr
                    ? "جاري الحفظ..."
                    : "Publishing..."
                  : isAr
                  ? "نشر في معرض الأعمال"
                  : "Publish to Portfolio"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Section 3: Existing Portfolio Items */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#374151] m-0">
          {isAr
            ? `الأعمال المنشورة في معرضك (${portfolioItems.length})`
            : `Published Portfolio Items (${portfolioItems.length})`}
        </h2>

        {loading ? (
          <div className="sh-skeleton h-24 w-full" />
        ) : portfolioItems.length === 0 ? (
          <div className="sh-card text-center py-8 text-xs text-[#6B7280]">
            {isAr
              ? "معرض أعمالك فارغ حالياً."
              : "Your portfolio has no published entries yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {portfolioItems.map((item) => {
              const pid = item.p_id || item.id;
              return (
                <article key={pid} className="sh-card space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#374151] m-0">
                      {item.title}
                    </h3>
                    <Badge status="COMPLETED" lang={lang} />
                  </div>
                  {item.description && (
                    <p className="text-xs text-[#4B5563] m-0">{item.description}</p>
                  )}
                  <div className="pt-2 border-t border-[#E2E0DC] flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleDeletePortfolio(pid)}
                      className="text-xs font-semibold text-[#9E4747] hover:underline cursor-pointer"
                    >
                      {isAr ? "حذف من المعرض" : "Delete Entry"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}