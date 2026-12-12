"use client";

import Hero3D from "@/components/home/Hero3D";
import WhyNexo from "@/components/home/WhyNexo";
import ServicesOverview from "@/components/home/ServicesOverview";
import FeaturedWork from "@/components/home/FeaturedWork";
import Process from "@/components/home/Process";
import Testimonials from "@/components/home/Testimonials";
import PricingPreview from "@/components/home/PricingPreview";
import Link from "next/link";
import { MessageCircle, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { language, dir } = useLanguage();

  return (
    <>
      <Hero3D />
      <WhyNexo />
      <ServicesOverview />
      <FeaturedWork />
      <Process />
      <Testimonials />
      <PricingPreview />

      {/* Architectural Final CTA */}
      <section className="py-20 md:py-28 bg-navy-900 bg-grid-architectural relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
          <div className="max-w-4xl mx-auto rounded-3xl border border-gold/30 bg-navy-800/90 p-8 sm:p-12 md:p-16 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
              {language === "fa"
                ? "آماده شروع پروژه یا مشاوره تحصیلی هستید؟"
                : "Ready to Launch Your Next System?"}
            </h2>
            <p className="text-base sm:text-lg text-white/65 mb-8 max-w-2xl mx-auto leading-relaxed">
              {language === "fa"
                ? "برای دریافت مشاوره تخنیکی، استعلام قیمت سیستم‌های اختصاصی یا راهنمایی پذیرش دانشگاه‌های ترکیه، مستقیماً در واتساپ با ما صحبت کنید."
                : "Speak directly with our engineering and advisory team on WhatsApp for custom software quotes or Turkey university admission guidance."}
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <a
                href="https://wa.me/923290335528"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gold text-navy-900 font-bold hover:bg-gold-400 active:scale-[0.98] transition-all w-full sm:w-auto text-sm sm:text-base"
              >
                <MessageCircle size={18} />
                <span>
                  {language === "fa" ? (
                    <>
                      گفتگو در واتساپ <bdi dir="ltr">(+92 329 033 5528)</bdi>
                    </>
                  ) : (
                    "Chat on WhatsApp (+92 329 033 5528)"
                  )}
                </span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-white/15 bg-navy-900 text-white font-semibold hover:border-gold/50 transition-all w-full sm:w-auto text-sm sm:text-base"
              >
                <span>
                  {language === "fa" ? "ارسال جزئیات پروژه" : "Send Project Brief"}
                </span>
                <ArrowUpRight
                  size={17}
                  className={dir === "rtl" ? "-rotate-90" : ""}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
