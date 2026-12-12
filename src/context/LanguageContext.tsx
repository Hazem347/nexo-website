"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "fa" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: "rtl" | "ltr";
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  // Default to Dari (fa) for the primary Afghan & regional market
  const [language, setLanguageState] = useState<Language>("fa");

  useEffect(() => {
    try {
      const storedLang = localStorage.getItem("nexo-lang");
      if (storedLang === "en" || storedLang === "fa") {
        setLanguageState(storedLang);
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("nexo-lang", lang);
    } catch {
      // Ignore storage access errors
    }
  };

  const dir = language === "fa" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, dir }}>
      <div dir={dir}>{children}</div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
