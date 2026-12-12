"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Megaphone, ArrowUpRight, ArrowUpLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";

export default function AnnouncementBar() {
  const { language, dir } = useLanguage();
  const { contentMap } = useSiteContent();
  const [dismissed, setDismissed] = useState(false);

  const banner = contentMap["announcement_banner"];
  const linkRow = contentMap["announcement_link"];

  if (dismissed || !banner || !banner.is_active) {
    return null;
  }

  const text =
    language === "fa"
      ? banner.value_fa || banner.value_en
      : banner.value_en || banner.value_fa;

  if (!text || !text.trim()) return null;

  const href =
    (language === "fa" ? linkRow?.value_fa : linkRow?.value_en) ||
    linkRow?.value_en ||
    linkRow?.value_fa ||
    "/opportunities";

  const isExternal = href.startsWith("http");

  return (
    <div
      dir={dir}
      className="w-full bg-[#EAB308] text-[#060D1A] border-b border-[#060D1A]/15 overflow-x-hidden"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 py-2 flex items-start sm:items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
        <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
          <Megaphone size={15} className="shrink-0 mt-0.5 sm:mt-0" />
          {isExternal ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline inline-flex items-center gap-1 break-words leading-snug"
            >
              <span>{text}</span>
              {dir === "rtl" ? (
                <ArrowUpLeft size={14} className="shrink-0" />
              ) : (
                <ArrowUpRight size={14} className="shrink-0" />
              )}
            </a>
          ) : (
            <Link
              href={href}
              className="hover:underline inline-flex items-center gap-1 break-words leading-snug"
            >
              <span>{text}</span>
              {dir === "rtl" ? (
                <ArrowUpLeft size={14} className="shrink-0" />
              ) : (
                <ArrowUpRight size={14} className="shrink-0" />
              )}
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="p-1 rounded hover:bg-[#060D1A]/10 transition-colors shrink-0 cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
