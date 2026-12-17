import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";

const KEY = "shatably_lang";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => (localStorage.getItem(KEY) === "en" ? "en" : "ar"));

  useLayoutEffect(() => {
    localStorage.setItem(KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  // Both languages live side by side at the call site: t("Jobs", "المشاريع")
  const t = useCallback((en, ar) => (lang === "ar" ? ar : en), [lang]);
  const value = useMemo(
    () => ({ lang, t, isAr: lang === "ar", toggle: () => setLang((l) => (l === "ar" ? "en" : "ar")) }),
    [lang, t]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
