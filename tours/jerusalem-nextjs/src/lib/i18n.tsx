"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { site } from "@/content/site";
import { translations, type Locale, type Translation } from "@/content/translations";

const STORAGE_KEY = "kapitours-lang";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Translation;
};

const LanguageContext = createContext<LanguageContextValue>({
  locale: "he",
  setLocale: () => {},
  toggleLocale: () => {},
  t: translations.he,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("he");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang");
    if (paramLang === "ru" || paramLang === "he") {
      setLocaleState(paramLang);
      localStorage.setItem(STORAGE_KEY, paramLang);
      return;
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ru" || saved === "he") {
      setLocaleState(saved);
    }
  }, []);

  useEffect(() => {
    const t = translations[locale];
    document.documentElement.lang = locale;
    document.documentElement.dir = t.dir;
    document.title = `${t.tripName} | ${site.businessName}`;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors in private browsing
    }
  };

  const toggleLocale = () => setLocale(locale === "he" ? "ru" : "he");

  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLocale, t: translations[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
