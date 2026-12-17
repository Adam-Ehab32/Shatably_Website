// Light and dark. The choice lives on <html data-theme>, set before first paint by index.html.
// Until someone picks a side, the app follows their device.
import { useSyncExternalStore } from "react";
import { calm } from "./hooks";

const KEY = "shatably_theme";
const BAR = { light: "#FBF8F4", dark: "#1B1917" }; // browser bar on phones; index.html has the same pair
const root = document.documentElement;
const device = matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();
let latest = 0;

const current = () => root.dataset.theme;

// Pass the button that was pressed, and the new theme spreads out from it
function show(theme, button) {
  if (theme === current()) return;
  const id = ++latest;
  const paint = () => {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = BAR[theme];
    listeners.forEach((tell) => tell());
  };
  // While this is set, index.css stops every element fading to its new colour on its own
  root.dataset.switching = "";
  const done = () => { if (id === latest) delete root.dataset.switching; };

  if (!button || calm() || !document.startViewTransition) {
    paint();
    requestAnimationFrame(() => requestAnimationFrame(done));
    return;
  }
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const change = document.startViewTransition(paint);
  change.ready.then(
    () => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.5, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
    ),
    () => {} // skipped, for example by a second press: the theme itself still changed
  );
  change.finished.finally(done);
}

const chosen = () => localStorage.getItem(KEY);
device.addEventListener("change", (e) => { if (!chosen()) show(e.matches ? "dark" : "light"); });
// Keep other open tabs in step
addEventListener("storage", (e) => { if (e.key === KEY && e.newValue) show(e.newValue === "dark" ? "dark" : "light"); });

export function toggleTheme(button) {
  const next = current() === "dark" ? "light" : "dark";
  localStorage.setItem(KEY, next);
  show(next, button);
}

export const useTheme = () =>
  useSyncExternalStore((tell) => { listeners.add(tell); return () => listeners.delete(tell); }, current);
