"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getDictionary } from "@/dictionaries";
import AnnouncementBar from "@/components/layout/AnnouncementBar";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const t = getDictionary(language);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "fa" : "en");
  };

  const navLinks = [
    { name: t.header.home, href: "/" },
    { name: t.header.services, href: "/services" },
    { name: t.header.opportunities, href: "/opportunities", badge: t.header.newBadge },
    { name: t.header.portfolio, href: "/portfolio" },
    { name: t.header.pricing, href: "/pricing" },
    { name: t.header.about, href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full">
      <AnnouncementBar />
      <div
        className={`relative border-b border-white/10 transition-all duration-300 ${
          isScrolled
            ? "bg-[#060D1A]/95 backdrop-blur-xl py-2.5 shadow-lg"
            : "bg-[#060D1A]/90 backdrop-blur-xl py-3.5"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 md:px-12 flex justify-between items-center">
        {/* Logo */}
        <Link
          href="/"
          className="relative z-50 flex items-center focus-visible:outline-none"
        >
          <Image
            src="/images/logo1.png"
            alt="NEXO Logo"
            width={110}
            height={36}
            priority
            className="h-7 sm:h-8 w-auto object-contain transition-opacity duration-200 hover:opacity-90"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 text-foreground/75 hover:text-gold transition-colors text-sm font-medium"
            >
              <span>{link.name}</span>
              {link.badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/30">
                  {link.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-4">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 hover:border-gold/50 bg-navy-800/80 transition-colors text-xs sm:text-sm cursor-pointer"
          >
            <span className={language === "fa" ? "text-gold font-semibold" : "text-white/60"}>
              دری
            </span>
            <span className="text-white/25">/</span>
            <span className={language === "en" ? "text-gold font-semibold" : "text-white/60"}>
              English
            </span>
          </button>
          <Link
            href="/contact"
            className="px-5 py-2 rounded-full bg-gold text-navy-900 font-semibold text-sm hover:bg-gold-400 active:scale-[0.98] transition-all"
          >
            {t.common.getQuote}
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          className="md:hidden relative z-50 text-white p-1.5 rounded-lg border border-white/10 bg-navy-800/80"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 bg-navy-900/95 backdrop-blur-lg border-b border-white/10 p-6 flex flex-col gap-4 shadow-2xl md:hidden max-h-[85vh] overflow-y-auto"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between text-base font-medium text-white/90 hover:text-gold py-1 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>{link.name}</span>
                {link.badge && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/30">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
            <div className="flex items-center justify-between mt-3 pt-4 border-t border-white/10 gap-3">
              <button
                type="button"
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-navy-800 text-sm"
              >
                <span className={language === "fa" ? "text-gold font-semibold" : "text-white/60"}>
                  دری
                </span>
                <span className="text-white/25">/</span>
                <span className={language === "en" ? "text-gold font-semibold" : "text-white/60"}>
                  EN
                </span>
              </button>
              <Link
                href="/contact"
                className="px-5 py-2 rounded-full bg-gold text-navy-900 font-semibold text-sm text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t.common.getQuote}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </header>
  );
}
