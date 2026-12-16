import { getStatusMeta } from "../../constants/statuses.js";

const TONE_CLASSES = {
  sage: "bg-[#EEF5F2] text-[#2E6F5E] border-[#2E6F5E]/25",
  bronze: "bg-[#F5F1ED] text-[#8C6D53] border-[#8C6D53]/30",
  terracotta: "bg-[#F9EFEF] text-[#9E4747] border-[#9E4747]/25",
  neutral: "bg-[#F7F6F3] text-[#4B5563] border-[#E2E0DC]",
};

export default function Badge({ status, label, tone, lang = "ar", className = "" }) {
  const meta = status ? getStatusMeta(status, lang) : { tone: "neutral", label: "" };
  const resolvedTone = tone || meta.tone;
  const resolvedLabel = label || meta.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${
        TONE_CLASSES[resolvedTone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          resolvedTone === "sage"
            ? "bg-[#2E6F5E]"
            : resolvedTone === "bronze"
            ? "bg-[#8C6D53]"
            : resolvedTone === "terracotta"
            ? "bg-[#9E4747]"
            : "bg-[#6B7280]"
        }`}
      />
      {resolvedLabel}
    </span>
  );
}