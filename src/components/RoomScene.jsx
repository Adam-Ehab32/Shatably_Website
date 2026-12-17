import { useState } from "react";
import { useLang } from "@/lib/i18n";

const PAINTS = [
  ["#eecdb9", "Clay rose", "وردي طيني"],
  ["#f3e0b8", "Warm straw", "قش دافئ"],
  ["#cddbc6", "Olive leaf", "ورق الزيتون"],
  ["#c9dae1", "Nile mist", "ضباب النيل"],
  ["#ece3d6", "Raw linen", "كتان خام"],
];
const WALL = "M0 0H640V372H0Z";

// A small living room you can repaint. Each pick rolls a new coat over the last one.
export default function RoomScene() {
  const { t } = useLang();
  const [{ coat, under }, setPaint] = useState({ coat: 0, under: 0 });

  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-[36px]">
        <svg
          viewBox="0 0 640 480"
          className="block w-full"
          role="img"
          aria-label={t("A living room with a sofa, a plant and a ladder", "غرفة معيشة بها أريكة ونبتة وسلم")}
        >
          <path d={WALL} fill={PAINTS[under][0]} />
          <path key={coat} d={WALL} fill={PAINTS[coat][0]} className="wall-coat" />
          <g>
            <rect x="70" y="66" width="152" height="176" rx="8" fill="#fffdf9" />
            <rect x="82" y="78" width="60" height="152" rx="3" fill="#dcebf0" />
            <rect x="150" y="78" width="60" height="152" rx="3" fill="#e4f0f3" />
            <circle cx="184" cy="112" r="13" fill="#fbe6b4" />
            <path d="M82 206q30-22 60-4v28H82zM150 200q32-16 60 4v26h-60z" fill="#bfd3c0" />
            <rect x="60" y="240" width="172" height="11" rx="4" fill="#fffdf9" />
          </g>

          {/* Floor, skirting and rug */}
          <rect y="362" width="640" height="14" fill="#fffdf9" />
          <rect y="376" width="640" height="104" fill="#dcc0a1" />
          <path
            d="M0 408H640M0 444H640M110 376v32M330 376v32M540 376v32M60 408v36M250 408v36M450 408v36M160 444v36M380 444v36M590 444v36"
            stroke="#cfb08e"
            strokeWidth="2"
          />
          <ellipse cx="322" cy="434" rx="218" ry="26" fill="#f6ede1" />
          <ellipse cx="322" cy="434" rx="190" ry="20" fill="none" stroke="#e6d3bd" strokeWidth="3" />

          {/* Picture frame */}
          <rect x="300" y="110" width="76" height="94" rx="4" fill="#fffdf9" />
          <rect x="310" y="120" width="56" height="74" fill="#f2ebe0" />
          <path d="M310 194v-22q28-30 56-6v28z" fill="#b46a49" opacity=".75" />
          <circle cx="349" cy="142" r="9" fill="#e0a458" opacity=".8" />

          {/* Sofa */}
          <path d="M206 402v18M430 402v18" stroke="#8d6748" strokeWidth="8" strokeLinecap="round" />
          <rect x="196" y="276" width="244" height="104" rx="26" fill="#6f8577" />
          <rect x="212" y="326" width="106" height="52" rx="13" fill="#869b8c" />
          <rect x="320" y="326" width="106" height="52" rx="13" fill="#869b8c" />
          <rect x="180" y="316" width="36" height="90" rx="18" fill="#62786a" />
          <rect x="422" y="316" width="36" height="90" rx="18" fill="#62786a" />
          <rect x="204" y="374" width="228" height="32" rx="10" fill="#6f8577" />
          <rect x="224" y="290" width="54" height="50" rx="11" fill="#f0dccb" transform="rotate(-9 251 315)" />

          {/* Plant */}
          <path d="M96 352C58 330 52 282 60 258c28 14 44 52 36 94Z" fill="#7d9a7c" />
          <path d="M102 352c2-46 26-74 52-82 2 32-14 68-52 82Z" fill="#94ae8f" />
          <path d="M99 352c-12-42-2-86 14-108 16 30 10 78-14 108Z" fill="#67856a" />
          <path d="M74 350h52l-7 58a8 8 0 0 1-8 7H89a8 8 0 0 1-8-7Z" fill="#fffaf3" />

          {/* Ladder and paint bucket: the job in progress */}
          <g stroke="#a98461" strokeWidth="8" strokeLinecap="round" fill="none">
            <path d="m520 196-42 224M536 196l46 224" />
            <path d="M510 250h38M502 296h55M493 342h74M485 386h91" strokeWidth="7" />
          </g>
          <rect x="506" y="186" width="44" height="14" rx="5" fill="#8d6748" />
          <path d="M586 398q18-24 36 0" stroke="#586062" strokeWidth="3" fill="none" />
          <path d="M584 398h40l-4 40a6 6 0 0 1-6 5h-20a6 6 0 0 1-6-5Z" fill="#fffaf3" />
          <ellipse
            cx="604"
            cy="399"
            rx="20"
            ry="5"
            stroke="#fffaf3"
            strokeWidth="2.5"
            style={{ fill: PAINTS[coat][0], transition: "fill .8s ease" }}
          />

          {/* Pendant lamp. In dark mode the room dims, the window turns to night and the lamp lights it. */}
          <defs>
            <radialGradient id="lamplight" gradientUnits="userSpaceOnUse" cx="418" cy="100" r="330">
              <stop offset="0" stopColor="#ffdf9e" stopOpacity=".85" />
              <stop offset=".35" stopColor="#ffc97a" stopOpacity=".4" />
              <stop offset="1" stopColor="#ffb765" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="after-dark">
            <path d="M-9-9H649V489H-9Z" fill="#625459" style={{ mixBlendMode: "multiply" }} />
            <path d="M82 78h60v152H82zM150 78h60v152h-60z" fill="#27324c" />
            <path d="M82 206q30-22 60-4v28H82zM150 200q32-16 60 4v30h-60z" fill="#1d2a2c" />
            <path d="M190 98a14 14 0 1 0 9 23 12 12 0 0 1-9-23Z" fill="#f6e7bd" />
            <g fill="#f6ecd2"><circle cx="98" cy="104" r="1.6" /><circle cx="122" cy="128" r="1.3" /><circle cx="128" cy="94" r="1.8" /><circle cx="104" cy="158" r="1.3" /><circle cx="166" cy="150" r="1.6" /><circle cx="198" cy="168" r="1.3" /></g>
            <path d="M-9-9H649V489H-9Z" fill="url(#lamplight)" className="lamplight" style={{ mixBlendMode: "soft-light" }} />
            <path d="M-9-9H649V489H-9Z" fill="url(#lamplight)" className="lamplight" opacity=".3" />
          </g>
          <path d="M418 0v62" stroke="#586062" strokeWidth="3" />
          <path d="M384 96a34 34 0 0 1 68 0Z" fill="#b46a49" />
          <ellipse cx="418" cy="96" rx="34" ry="5" fill="#8a4b31" />
          <ellipse cx="418" cy="97" rx="22" ry="4" fill="#ffe9b8" className="after-dark lamplight" />
        </svg>
      </div>

      <figcaption className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-sm text-ink-2">{t("Try a wall colour", "جرّب لون الحائط")}</span>
        <span className="flex gap-1">
          {PAINTS.map(([color, en, ar], i) => (
            <button
              key={color}
              type="button"
              aria-label={t(en, ar)}
              aria-pressed={i === coat}
              onClick={() => i !== coat && setPaint({ coat: i, under: coat })}
              className="group grid size-11 place-items-center rounded-full"
            >
              <span
                className={`size-8 rounded-full ring-offset-2 ring-offset-plaster transition duration-300 ease-soft group-hover:scale-110 ${i === coat ? "ring-2 ring-ink" : "ring-1 ring-ink/15"}`}
                style={{ backgroundColor: color }}
              />
            </button>
          ))}
        </span>
        <span key={coat} className="animate-fade text-sm font-medium">{t(PAINTS[coat][1], PAINTS[coat][2])}</span>
      </figcaption>
    </figure>
  );
}
