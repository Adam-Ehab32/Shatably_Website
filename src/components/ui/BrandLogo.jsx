export default function BrandLogo({ inverted = false, compact = false }) {
  const strokePrimary = inverted ? "#FFFFFF" : "#374151";
  const accentBronze = "#8C6D53";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Isometric Architectural Cube & Trowel Emblem */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer Isometric Architectural Cube */}
        <path
          d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
          stroke={strokePrimary}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M5 10.5L18 18L31 10.5"
          stroke={strokePrimary}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M18 18V33"
          stroke={strokePrimary}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Warm Bronze Architectural Trowel Blade Accent */}
        <path
          d="M18 9.2L24.2 12.8L18 16.4L11.8 12.8L18 9.2Z"
          fill={accentBronze}
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-bold tracking-tight ${
              inverted ? "text-white" : "text-[#374151]"
            }`}
          >
            شطبلي <span className="text-[#8C6D53] font-semibold">|</span> SHATABLY
          </span>
          <span
            className={`text-[10px] tracking-widest uppercase mt-1 ${
              inverted ? "text-gray-300" : "text-[#6B7280]"
            }`}
          >
            Architectural Studio
          </span>
        </span>
      )}
    </span>
  );
}