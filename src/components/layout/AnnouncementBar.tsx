"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Megaphone, ArrowUpRight, ArrowUpLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";

const DEFAULT_ANNOUNCEMENT_FA =
  "ثبت‌نام بورسیه‌های ترکیه و مشاوره سیستم‌های دیجیتال نکسو فعال است.";
const DEFAULT_ANNOUNCEMENT_EN =
  "Turkey University Admissions & NEXO Digital Systems Advisory are open.";

export default function AnnouncementBar() {
  const { language, dir } = useLanguage();
  const { contentMap } = useSiteContent();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return null;
  }

  const activeRow = contentMap["announcement_active"];
  const textRow =
    contentMap["announcement_text"] || contentMap["announcement_banner"];
  const linkRow = contentMap["announcement_link"];

  // Default to showing unless announcement_active is explicitly 'false' or is_active === false
  const explicitlyDisabled =
    (activeRow &&
      (activeRow.is_active === false ||
        activeRow.value_en === "false" ||
        activeRow.value_fa === "false")) ||
    (!activeRow && textRow && textRow.is_active === false);

  if (explicitlyDisabled) {
    return null;
  }

  const rawText =
    language === "fa"
      ? textRow?.value_fa?.trim() || textRow?.value_en?.trim()
      : textRow?.value_en?.trim() || textRow?.value_fa?.trim();

  const text =
    rawText ||
    (language === "fa" ? DEFAULT_ANNOUNCEMENT_FA : DEFAULT_ANNOUNCEMENT_EN);

  const href =
    (language === "fa"
      ? linkRow?.value_fa?.trim()
      : linkRow?.value_en?.trim()) ||
    linkRow?.value_en?.trim() ||
    linkRow?.value_fa?.trim() ||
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
