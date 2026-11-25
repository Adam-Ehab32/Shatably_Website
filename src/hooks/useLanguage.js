import { useContext } from "react";
import { LanguageContext } from "../app/providers/LanguageProvider.jsx";

export function useLanguage() {
  return useContext(LanguageContext);
}
