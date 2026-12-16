import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import BrandLogo from "../components/ui/BrandLogo.jsx";
import { TRADES } from "../constants/trades.js";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function LandingPage() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  return (
    <div className="space-y-8 py-2">
      {/* Architectural Studio Hero */}
      <section className="sh-card !p-7 md:!p-12 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F1ED] border border-[#8C6D53]/30 text-[#8C6D53] text-xs font-bold">
              <span>{isAr ? "منصة التشطيبات والمقاولات المعتمدة" : "ARCHITECTURAL FINISHING STUDIO"}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#374151] tracking-tight leading-snug m-0">
              {isAr
                ? "شطّب وحدتك السكنية والتجارية بعقود واضحة ومراحل تسليم مضمونة"
                : "Finishing & Renovation Workflows Built on Verified Milestones"}
            </h1>

            <p className="text-sm sm:text-base text-[#4B5563] max-w-2xl m-0 leading-relaxed">
              {isAr
                ? "اربط مشروعك بأمهر الفنيين المستقلين وشركات المقاولات المعتمدة في مصر. قارن العروض، تابع تنفيذ كل مرحلة بالصور، ووثّق الدفعات بأمان كامل."
                : "Connect property owners with verified independent craftsmen and contracting companies across Egypt—complete with structured bids, milestone verification, and transparent payment tracking."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <>
                  <Link to="/dashboard" className="sh-btn sh-btn--bronze">
                    {isAr ? "الانتقال إلى لوحة التحكم" : "Open Workspace"}
                  </Link>
                  <Link to="/jobs" className="sh-btn">
                    {isAr ? "تصفح المشاريع" : "Browse Jobs"}
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="sh-btn sh-btn--bronze">
                    {isAr ? "ابدأ مشروعك الآن" : "Start Your Project"}
                  </Link>
                  <Link to="/providers" className="sh-btn sh-btn--primary">
                    {isAr ? "استكشف الفنيين والشركات" : "Explore Verified Providers"}
                  </Link>
                  <Link to="/jobs" className="sh-btn">
                    {isAr ? "تصفح المشاريع المتاحة" : "Browse Open Jobs"}
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Isometric Spec Card */}
          <div className="lg:col-span-4 bg-[#F7F6F3] border border-[#E2E0DC] rounded-xl p-6 space-y-4">
            <BrandLogo />
            <div className="border-t border-[#E2E0DC] pt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">
                  {isAr ? "التخصصات الهندسية" : "Supported Trades"}
                </span>
                <span className="font-bold text-[#374151] tabular-nums">16+</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">
                  {isAr ? "فئات مقدمي الخدمة" : "Provider Tiers"}
                </span>
                <span className="font-bold text-[#374151]">
                  {isAr ? "فنيون وشركات مقاولات" : "Workers & Companies"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">
                  {isAr ? "نظام الضمان والمتابعة" : "Execution Model"}
                </span>
                <span className="font-bold text-[#2E6F5E]">
                  {isAr ? "مراحل تسليم موثقة" : "Milestone Escrow"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Workflow Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="sh-card space-y-2">
          <span className="text-xs font-bold text-[#8C6D53] tabular-nums">01</span>
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr ? "مراحل تنفيذ وتسليم دقيقة" : "Structured Milestones"}
          </h2>
          <p className="text-sm text-[#4B5563] m-0">
            {isAr
              ? "تقسيم كل عقد إلى بنود زمنية ومالية محددة، مع اعتماد كل مرحلة قبل الانتقال للتالية."
              : "Break every contract into clear deliverable steps with defined budgets, deadlines, and client approval."}
          </p>
        </article>

        <article className="sh-card space-y-2">
          <span className="text-xs font-bold text-[#8C6D53] tabular-nums">02</span>
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr ? "فنيون وشركات موثّقة" : "Verified Workers & Companies"}
          </h2>
          <p className="text-sm text-[#4B5563] m-0">
            {isAr
              ? "مراجعة أوراق الهوية والسجلات التجارية من قبل إدارة المنصة لضمان الجدية والاحترافية."
              : "Identity documents and commercial registries are verified by platform moderators before bidding."}
          </p>
        </article>

        <article className="sh-card space-y-2">
          <span className="text-xs font-bold text-[#8C6D53] tabular-nums">03</span>
          <h2 className="text-base font-bold text-[#374151] m-0">
            {isAr ? "غرفة محادثة وسجل مدفوعات" : "Direct Job Room & Ledger"}
          </h2>
          <p className="text-sm text-[#4B5563] m-0">
            {isAr
              ? "تواصل مباشر فور قبول العرض مع رفع إثباتات التحويل وتقييم الأداء بعد إتمام العقد."
              : "Unlock job-scoped messaging upon proposal acceptance and track payment proofs and post-contract reviews."}
          </p>
        </article>
      </section>

      {/* Supported Finishing Trades Strip */}
      <section className="sh-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#374151] m-0">
              {isAr ? "جميع تخصصات التشطيبات والمقاولات" : "Architectural & Finishing Trades"}
            </h2>
            <p className="text-xs text-[#6B7280] mt-1 mb-0">
              {isAr
                ? "اختر التخصص المطلوب لتصفح الفنيين والشركات المتاحة فوراً"
                : "Filter certified specialists across 16 residential and commercial finishing trades"}
            </p>
          </div>
          <Link to="/providers" className="text-xs font-bold text-[#8C6D53] hover:underline">
            {isAr ? "عرض جميع مقدمي الخدمات ←" : "View Full Directory →"}
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {TRADES.map((trade) => (
            <Link
              key={trade.code}
              to={`/providers?trade=${trade.code}`}
              className="px-3 py-1.5 rounded-lg border border-[#E2E0DC] bg-[#F7F6F3] hover:border-[#8C6D53] hover:bg-[#F5F1ED] text-xs font-semibold text-[#374151] transition-colors"
            >
              {isAr ? trade.nameAr : trade.nameEn}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}