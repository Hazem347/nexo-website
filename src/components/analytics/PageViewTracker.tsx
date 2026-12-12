"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function PageViewTracker() {
  const pathname = usePathname();
  const { language } = useLanguage();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (!isSupabaseConfigured || !supabase) return;

    const storageKey = `nexo_pv_${pathname}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Proceed if sessionStorage is restricted
    }

    const referrer =
      typeof document !== "undefined" && document.referrer
        ? document.referrer.slice(0, 255)
        : null;

    void supabase
      .from("page_views")
      .insert({
        path: pathname,
        locale: language,
        referrer,
      })
      .then(() => undefined, () => undefined);
  }, [pathname, language]);

  return null;
}
