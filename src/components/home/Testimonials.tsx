"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Testimonials() {
  const { language, dir } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials =
    language === "fa"
      ? [
          {
            name: "احمد رحیمی",
            role: "مدیرعامل شرکت تجارتی آریانا",
            text: "تیم نکسو ساختار دیجیتال و سیستم فروش ما را از اساس مهندسی کرد. سرعت کار، دقت در جزئیات و پشتیبانی تخنیکی آن‌ها بسیار قابل اعتماد است.",
          },
          {
            name: "سارا حسینی",
            role: "بنیان‌گذار پلتفرم آموزشی",
            text: "اپلیکیشنی که نکسو برای ما طراحی کرد تجربه کاربری بسیار روانی دارد و باعث شد مدیریت امور محصلین ما کاملاً منظم شود.",
          },
          {
            name: "محمد کریمی",
            role: "مدیر بازاریابی",
            text: "هویت بصری و وب‌سایت جدیدی که نکسو اجرا کرد جایگاه برند ما را در بازار به شکل محسوسی ارتقا داد.",
          },
        ]
      : [
          {
            name: "Ahmad Rahimi",
            role: "CEO, Ariana Trading Corp",
            text: "NEXO re-engineered our digital storefront and internal sales workflow. Their execution speed, attention to detail, and ongoing support are dependable.",
          },
          {
            name: "Sara Hosseini",
            role: "Founder, EduPlatform",
            text: "The mobile application NEXO built for us delivered a clean, reliable experience for our students and streamlined our academic administration.",
          },
          {
            name: "Mohammad Karimi",
            role: "Marketing Director",
            text: "NEXO's visual identity and web platform elevated how clients perceive our brand from the very first visit.",
          },
        ];

  const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () =>
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="py-16 md:py-24 bg-navy-900 relative z-10 border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
            {language === "fa" ? "دیدگاه مشتریان ما" : "Client Perspectives"}
          </h2>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <div className="rounded-2xl border border-white/[0.08] bg-navy-800/70 px-6 sm:px-14 py-10 sm:py-14 relative">
            <div className="min-h-[200px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center text-center"
                >
                  <Quote className="text-gold w-8 h-8 opacity-60 mb-5" />
                  <p className="text-base sm:text-xl md:text-2xl font-medium leading-relaxed text-white/90 mb-6 max-w-2xl">
                    &ldquo;{testimonials[currentIndex].text}&rdquo;
                  </p>
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gold">
                      {testimonials[currentIndex].name}
                    </h4>
                    <p className="text-white/55 text-sm">
                      {testimonials[currentIndex].role}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={dir === "rtl" ? next : prev}
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full border border-white/15 bg-navy-900 flex items-center justify-center hover:border-gold hover:text-gold transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex items-center gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIndex(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      currentIndex === i ? "bg-gold w-7" : "bg-white/20 w-2 hover:bg-white/40"
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={dir === "rtl" ? prev : next}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full border border-white/15 bg-navy-900 flex items-center justify-center hover:border-gold hover:text-gold transition-colors cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
