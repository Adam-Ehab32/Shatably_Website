import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Check, CircleAlert } from "lucide-react";

const ToastContext = createContext(() => {});
let nextId = 0;

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const box = useRef(null);
  const toast = useCallback((text, tone = "ok") => {
    const id = ++nextId;
    setItems((list) => [...list.slice(-2), { id, text, tone }]);
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), tone === "ok" ? 3500 : 6000);
  }, []);

  // A popover joins the top layer, so messages also show above open dialogs
  useEffect(() => {
    const node = box.current;
    if (node.matches(":popover-open")) node.hidePopover();
    if (items.length) node.showPopover();
  }, [items]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        ref={box}
        popover="manual"
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-auto bottom-24 m-0 w-auto border-0 bg-transparent p-0 lg:bottom-8"
      >
        <div className="flex flex-col items-center gap-2">
          {items.map(({ id, text, tone }) => (
            <div key={id} className="flex max-w-md animate-rise items-center gap-3 rounded-2xl bg-night px-4 py-3 text-sm text-chalk shadow-lg shadow-shade/15">
              {tone === "ok" ? (
                <Check size={18} className="shrink-0 text-[#b9d3bf]" />
              ) : (
                <CircleAlert size={18} className="shrink-0 text-[#f0b9a0]" />
              )}
              <span dir="auto">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
