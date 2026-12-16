import { useEffect, useState } from "react";

const LANG_KEY = "shatably_lang";

export function useLanguage(defaultLang = "en") {
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || defaultLang);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  return { lang, setLang, toggleLang, isRtl: lang === "ar" };
}
