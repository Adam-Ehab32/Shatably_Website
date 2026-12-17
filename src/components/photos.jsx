// Attached photos: a deck of cards to flick through, and a full-screen viewer.
import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, LoaderCircle, X } from "lucide-react";
import { calm } from "@/lib/hooks";
import { useLang } from "@/lib/i18n";

const pose = (y, turn, scale) => `translateY(${y}) rotate(${turn}deg) scale(${scale})`;
// Where a card rests, by how far down the pile it is. In the deck, the next two peek out on top.
const PEEK = 10;
const inDeck = (depth) => {
  const d = Math.min(depth, 2);
  return { transform: pose(`${-d * PEEK}px`, 0, 1 - d * 0.05), opacity: depth > 2 ? 0 : 1 };
};
const inViewer = (depth) => ({ transform: pose("0px", 0, depth ? 0.92 : 1), opacity: depth ? 0 : 1 });

// Going forward, the front card lifts up off the pile, shrinks, and tucks in behind it.
// Going back, the last card comes out below the pile and settles on top.
function useShuffle(count, rest, start = 0) {
  const [index, setIndex] = useState(start);
  const cards = useRef([]);
  const move = useRef(null);
  const running = useRef(null);
  const current = Math.min(index, Math.max(count - 1, 0));

  const go = (step) => {
    if (count < 2) return;
    running.current?.finish(); // quick clicks skip ahead instead of waiting
    move.current = { card: step > 0 ? current : (current - 1 + count) % count, step };
    setIndex((current + step + count) % count);
  };

  useLayoutEffect(() => {
    const m = move.current;
    move.current = null;
    const card = m && cards.current[m.card];
    if (!card || calm()) return;
    const up = m.step > 0;
    const out = pose(up ? "-106%" : "106%", up ? 3 : -3, 0.97);
    const far = pose(up ? "-94%" : "104%", up ? 2 : -2, 0.82);
    const pile = card.parentElement;
    pile.setAttribute("data-moving", "");
    const run = card.animate(
      [
        { ...rest(0), zIndex: 60, offset: 0, easing: "cubic-bezier(0.35, 0.6, 0.3, 1)" },
        { transform: out, opacity: 1, zIndex: 60, offset: 0.44, easing: "ease-in-out" },
        { transform: far, opacity: 1, zIndex: 60, offset: 0.58 },
        { transform: far, opacity: 1, zIndex: 0, offset: 0.581, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
        { transform: rest(count - 1).transform, opacity: rest(1).opacity, zIndex: 0, offset: 1 },
      ],
      { duration: 850, direction: m.step < 0 ? "reverse" : "normal" }
    );
    running.current = run;
    run.onfinish = () => running.current === run && pile.removeAttribute("data-moving");
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const card = (i) => {
    const depth = (i - current + count) % count;
    return {
      ref: (node) => { cards.current[i] = node; },
      inert: depth > 0,
      style: { ...rest(depth), zIndex: 50 - depth, transformOrigin: "top center", transition: "transform 0.5s var(--ease-soft) 0.14s, opacity 0.4s ease 0.14s" },
    };
  };
  return { current, go, card, cards, jump: setIndex };
}

// Right arrow, right key and a leftward swipe all mean "next" in English and "previous" in Arabic
function useSides(go) {
  const { isAr } = useLang();
  const toward = (side) => go((side > 0) === !isAr ? 1 : -1);
  const touch = useRef(null);
  return {
    toward,
    handlers: {
      onKeyDown: (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        toward(e.key === "ArrowRight" ? 1 : -1);
      },
      // Two fingers zoom, and one finger moves around a zoomed photo: neither is a swipe
      onTouchStart: (e) => { touch.current = e.touches.length === 1 && !(window.visualViewport?.scale > 1.05) ? e.touches[0].clientX : null; },
      onTouchEnd: (e) => {
        const moved = touch.current === null ? 0 : e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(moved) > 45) toward(moved < 0 ? 1 : -1);
      },
    },
  };
}

function Arrows({ toward, current, count, className }) {
  const { t, isAr } = useLang();
  const next = t("Next photo", "الصورة التالية");
  const previous = t("Previous photo", "الصورة السابقة");
  return (
    <>
      {[[-1, ChevronLeft, isAr ? next : previous, "left-3"], [1, ChevronRight, isAr ? previous : next, "right-3"]].map(([side, Icon, label, place]) => (
        <button key={side} type="button" aria-label={label} title={label} onClick={() => toward(side)} className={`absolute top-1/2 z-[70] -mt-[22px] grid size-11 place-items-center rounded-full transition duration-300 ease-soft active:scale-90 ${place} ${className}`}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      ))}
      <span dir="ltr" className={`pointer-events-none absolute bottom-3 left-1/2 z-[70] -translate-x-1/2 rounded-full px-3 text-[13px] leading-7 font-medium tabular-nums ${className}`}>
        <span className="sr-only">{t("Photo", "صورة")} </span>{current + 1} / {count}
      </span>
    </>
  );
}

// photos = [{ id, url, alt }]. `children(photo)` adds controls on top of the front photo.
export function PhotoDeck({ photos, className = "aspect-[4/3]", children }) {
  const { t } = useLang();
  const deck = useShuffle(photos.length, inDeck);
  const { toward, handlers } = useSides(deck.go);
  const [viewing, setViewing] = useState(false);
  const slot = useRef(null);
  if (!photos.length) return null;
  return (
    <>
      <div style={{ paddingTop: Math.min(photos.length - 1, 2) * PEEK }}>
        <div ref={slot} {...handlers} className={`relative isolate touch-pan-y touch-pinch-zoom data-moving:z-10 ${className}`}>
          {photos.map((photo, i) => (
            <div key={photo.id} {...deck.card(i)} className="absolute inset-0 overflow-hidden rounded-3xl bg-sand-deep shadow-lg ring-1 shadow-shade/10 ring-ink/5">
              <button type="button" aria-label={t(`Open full screen: ${photo.alt}`, `فتح بملء الشاشة: ${photo.alt}`)} onClick={() => setViewing(true)} className="group size-full cursor-zoom-in focus-visible:-outline-offset-4">
                <img src={photo.url} alt={photo.alt} draggable={false} loading={i > 1 ? "lazy" : undefined} className="size-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.03]" />
              </button>
            </div>
          ))}
          {photos.length > 1 && <Arrows toward={toward} current={deck.current} count={photos.length} className="bg-paper/90 text-ink shadow-md shadow-shade/15 backdrop-blur-sm [&:is(button)]:hover:bg-paper" />}
          {children && <div className="absolute end-3 top-3 z-[70]">{children(photos[deck.current])}</div>}
        </div>
      </div>
      {viewing && <PhotoViewer photos={photos} start={deck.current} slot={slot.current} onMove={deck.jump} onClose={() => setViewing(false)} />}
    </>
  );
}

/* ── Full screen ─────────────────────────────────────── */

// The transform and crop that make the big photo sit exactly over the small one
function overSlot(photo, slot) {
  const a = slot.getBoundingClientRect();
  const b = photo.getBoundingClientRect();
  const scale = Math.max(a.width / b.width, a.height / b.height);
  const x = a.left + a.width / 2 - b.left - b.width / 2;
  const y = a.top + a.height / 2 - b.top - b.height / 2;
  return {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    clipPath: `inset(${(b.height - a.height / scale) / 2}px ${(b.width - a.width / scale) / 2}px round ${24 / scale}px)`,
  };
}
const FULL = { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px round 16px)" };

// Grows out of `slot` (the small photo's box) when there is one, and shrinks back into it
export function PhotoViewer({ photos, start = 0, slot, onMove, onClose }) {
  const { t } = useLang();
  const dialog = useRef(null);
  const [shown, setShown] = useState(false);
  const entered = useRef(false);
  const closing = useRef(false);
  const pile = useShuffle(photos.length, inViewer, start);
  const { toward, handlers } = useSides(pile.go);

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const id = requestAnimationFrame(() => setShown(true));
    return () => { cancelAnimationFrame(id); node.close(); };
  }, []);

  const enter = (photo) => {
    if (entered.current) return;
    entered.current = true;
    if (calm()) return;
    const from = slot ? overSlot(photo, slot) : { transform: "translate(0px, 0px) scale(0.94)", opacity: 0 };
    photo.animate([from, slot ? FULL : { transform: FULL.transform, opacity: 1 }], { duration: 480, easing: "cubic-bezier(0.22, 0.8, 0.28, 1)" });
  };
  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    onMove?.(pile.current);
    setShown(false);
    const photo = pile.cards.current[pile.current]?.querySelector("img");
    if (!calm()) {
      const node = photo ?? pile.cards.current[pile.current];
      const to = photo && slot?.isConnected ? [FULL, overSlot(photo, slot)] : [{ opacity: 1 }, { opacity: 0 }];
      await node.animate(to, { duration: 340, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }).finished.catch(() => {});
    }
    onClose();
  };

  const control = "bg-white/12 text-white backdrop-blur-sm [&:is(button)]:hover:bg-white/25";
  return (
    <dialog
      ref={dialog}
      aria-label={t("Photos", "الصور")}
      {...handlers}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClose={() => !closing.current && !dialog.current?.open && onClose()}
      className="viewer fixed inset-0 m-0 size-full max-h-none max-w-none touch-pan-y touch-pinch-zoom overflow-hidden bg-transparent p-0 text-white"
    >
      <div aria-hidden="true" onClick={close} className={`absolute inset-0 bg-[#20272a]/95 transition-opacity duration-300 ${shown ? "" : "opacity-0"}`} />
      <div className="absolute inset-x-3 inset-y-16 sm:inset-x-20" onClick={(e) => e.target.tagName !== "IMG" && !e.target.closest("a") && close()}>
        {photos.map((photo, i) => (
          <div key={photo.id} {...pile.card(i)} className="absolute inset-0 grid place-items-center [container-type:size]">
            <Slide photo={photo} onReady={i === start ? enter : undefined} />
          </div>
        ))}
      </div>
      <div className={`transition-opacity duration-300 ${shown ? "" : "opacity-0"}`}>
        <button type="button" aria-label={t("Close", "إغلاق")} title={t("Close", "إغلاق")} onClick={close} className={`absolute end-3 top-3 z-[70] grid size-11 place-items-center rounded-full transition duration-300 ${control}`}><X size={22} strokeWidth={1.8} /></button>
        {photos.length > 1 && <Arrows toward={toward} current={pile.current} count={photos.length} className={control} />}
      </div>
    </dialog>
  );
}

function Slide({ photo, onReady }) {
  const { t } = useLang();
  const [ratio, setRatio] = useState(0);
  const [failed, setFailed] = useState(false);
  const img = useRef(null);
  useLayoutEffect(() => { if (ratio) onReady?.(img.current); }, [ratio]); // eslint-disable-line react-hooks/exhaustive-deps
  // Receipts and papers can be PDFs, which only open on their own
  if (failed) {
    return (
      <div className="animate-fade text-center">
        <p className="mb-4 text-white/80">{t("This file can't be shown here. It may be a PDF.", "لا يمكن عرض هذا الملف هنا. قد يكون ملف PDF.")}</p>
        <a href={photo.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 font-medium text-[#2e3639] transition duration-300 hover:bg-white/90"><ExternalLink size={17} aria-hidden="true" />{t("Open file", "فتح الملف")}</a>
      </div>
    );
  }
  return (
    <>
      {!ratio && <LoaderCircle size={28} className="col-start-1 row-start-1 animate-spin text-white/70" aria-label={t("Loading", "جارٍ التحميل")} />}
      <img
        ref={img}
        src={photo.url}
        alt={photo.alt}
        draggable={false}
        onLoad={(e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
        onError={() => setFailed(true)}
        className={`col-start-1 row-start-1 max-w-none rounded-2xl shadow-2xl shadow-black/40 ${ratio ? "" : "invisible"}`}
        style={ratio ? { width: `min(100cqw, ${ratio * 100}cqh)`, aspectRatio: ratio } : { width: 1 }}
      />
    </>
  );
}
