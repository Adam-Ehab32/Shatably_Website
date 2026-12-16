import { createContext, useContext, useEffect, useState } from "react";

const LANG_KEY = "shatably_lang";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(
    () => localStorage.getItem(LANG_KEY) || "ar"
  );
  const [theme, setTheme] = useState("light");
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleLanguage = () =>
    setLang((prev) => (prev === "ar" ? "en" : "ar"));
  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, dir, isRtl: lang === "ar", toggleLanguage, theme, toggleTheme }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    const fallbackLang = document.documentElement.lang === "en" ? "en" : "ar";
    return {
      lang: fallbackLang,
      dir: fallbackLang === "ar" ? "rtl" : "ltr",
      isRtl: fallbackLang === "ar",
      setLang: () => {},
      toggleLanguage: () => {},
    };
  }
  return ctx;
}