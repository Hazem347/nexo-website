"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Mail, MapPin, Globe } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { getDictionary } from "@/dictionaries";

export default function Footer() {
  const { language } = useLanguage();
  const { getContent } = useSiteContent();
  const t = getDictionary(language);
  const currentYear = new Date().getFullYear();

  const whatsappDisplay = getContent(
    "contact_whatsapp",
    language,
    "+92 329 033 5528",
    "+92 329 033 5528"
  );
  const whatsappClean = whatsappDisplay.replace(/[^\d]/g, "") || "923290335528";
  const emailDisplay = getContent(
    "contact_email",
    language,
    "nexoservices.info@gmail.com",
    "nexoservices.info@gmail.com"
  );

  return (
    <footer className="bg-navy-900 border-t border-white/[0.08] pt-14 md:pt-20 pb-8 md:pb-10">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 mb-12 md:mb-16">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo1.png"
                alt="NEXO Logo"
                width={136}
                height={44}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              {t.hero.subtitle}
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-gold/90 border border-gold/25 bg-navy-800/80 px-3 py-1.5 rounded-full">
              <Globe size={14} />
              <a
                href="https://nexodigi.website"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                nexodigi.website
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-semibold text-white mb-5">{t.footer.linksTitle}</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="text-white/60 hover:text-gold transition-colors">
                  {t.header.home}
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-white/60 hover:text-gold transition-colors">
                  {t.header.services}
                </Link>
              </li>
              <li>
                <Link
                  href="/opportunities"
                  className="inline-flex items-center gap-2 text-white/60 hover:text-gold transition-colors"
                >
                  <span>{t.header.opportunities}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/30">
                    {t.header.newBadge}
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="text-white/60 hover:text-gold transition-colors">
                  {t.header.portfolio}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-white/60 hover:text-gold transition-colors">
                  {t.header.pricing}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/60 hover:text-gold transition-colors">
                  {t.header.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/60 hover:text-gold transition-colors">
                  {t.common.contactUs}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-base font-semibold text-white mb-5">{t.footer.servicesTitle}</h3>
            <ul className="space-y-3 text-white/60 text-sm">
              {t.footer.servicesList.map((item, idx) => (
                <li key={idx}>
                  <Link href="/services" className="hover:text-gold transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-base font-semibold text-white mb-5">{t.common.contactUs}</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3 text-white/70">
                <MessageCircle size={18} className="text-gold shrink-0 mt-0.5" />
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="hover:text-gold transition-colors font-mono tabular-nums"
                >
                  {whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3 text-white/70">
                <Mail size={18} className="text-gold shrink-0" />
                <a
                  href={`mailto:${emailDisplay}`}
                  className="hover:text-gold transition-colors break-all"
                >
                  {emailDisplay}
                </a>
              </li>
              <li className="flex items-start gap-3 text-white/60">
                <MapPin size={18} className="text-gold shrink-0 mt-0.5" />
                <span>{t.footer.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-white/45 text-center sm:text-start">
          <p>
            &copy; {currentYear} {t.footer.copyright}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/pricing" className="hover:text-white transition-colors">
              {t.header.pricing}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.common.getQuote}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
