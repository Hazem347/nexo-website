"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function FloatingWhatsApp() {
  const { dir } = useLanguage();

  const positionClass =
    dir === "rtl"
      ? "bottom-[calc(env(safe-area-inset-bottom,16px)+20px)] left-4 sm:left-6"
      : "bottom-[calc(env(safe-area-inset-bottom,16px)+20px)] right-4 sm:right-6";

  return (
    <a
      href="https://wa.me/923290335528"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Direct WhatsApp Chat"
      className={`fixed ${positionClass} z-50 w-13 h-13 rounded-full bg-gold text-navy-900 flex items-center justify-center shadow-[0_10px_28px_rgba(5,11,20,0.7)] hover:scale-105 hover:bg-gold-400 active:scale-95 transition-all duration-200`}
    >
      <MessageCircle size={24} strokeWidth={2.2} />
    </a>
  );
}
