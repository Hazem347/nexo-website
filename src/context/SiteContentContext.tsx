"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase, isSupabaseConfigured, SiteContentRow } from "@/lib/supabase";
import { Language } from "@/context/LanguageContext";

interface SiteContentContextType {
  contentMap: Record<string, SiteContentRow>;
  getContent: (
    key: string,
    lang: Language,
    fallbackFa: string,
    fallbackEn: string
  ) => string;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextType>({
  contentMap: {},
  getContent: (_k, lang, fa, en) => (lang === "fa" ? fa : en),
  refreshContent: async () => undefined,
});

export function SiteContentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [contentMap, setContentMap] = useState<Record<string, SiteContentRow>>(
    {}
  );

  const loadContent = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data, error } = await supabase
        .from("site_content")
        .select("*");
      if (!error && data) {
        const nextMap: Record<string, SiteContentRow> = {};
        for (const row of data as SiteContentRow[]) {
          if (row.key) nextMap[row.key] = row;
        }
        setContentMap(nextMap);
      }
    } catch {
      // Fall back to static translations
    }
  };

  useEffect(() => {
    void loadContent();
  }, [pathname]);

  const getContent = (
    key: string,
    lang: Language,
    fallbackFa: string,
    fallbackEn: string
  ) => {
    const row = contentMap[key];
    if (!row || !row.is_active) {
      return lang === "fa" ? fallbackFa : fallbackEn;
    }
    const val = lang === "fa" ? row.value_fa : row.value_en;
    if (val && val.trim().length > 0) return val;
    return lang === "fa" ? fallbackFa : fallbackEn;
  };

  return (
    <SiteContentContext.Provider
      value={{ contentMap, getContent, refreshContent: loadContent }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export const useSiteContent = () => useContext(SiteContentContext);
