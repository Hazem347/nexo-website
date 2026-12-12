"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getDictionary } from "@/dictionaries";

export default function PricingPage() {
  const { language } = useLanguage();
  const t = getDictionary(language);

  const tiers = [
    {
      key: "landing",
      data: t.pricing.tiers.landing,
      price: language === "fa" ? "۱۵,۰۰۰" : "15,000",
      usd: "~ $210",
      popular: false,
      cta: t.common.getQuote,
    },
    {
      key: "business",
      data: t.pricing.tiers.business,
      price: language === "fa" ? "۲۸,۰۰۰" : "28,000",
      usd: "~ $390",
      popular: true,
      cta: t.common.getQuote,
    },
    {
      key: "ecommerce",
      data: t.pricing.tiers.ecommerce,
      price: language === "fa" ? "۴۵,۰۰۰" : "45,000",
      usd: "~ $630",
      popular: false,
      cta: t.common.getQuote,
    },
    {
      key: "custom",
      data: t.pricing.tiers.custom,
      price: language === "fa" ? "شروع از ۷۰,۰۰۰" : "From 70,000",
      usd: "~ $980+",
      popular: false,
      cta: t.pricing.tiers.custom.cta,
    },
  ];

  const faqs =
    language === "fa"
      ? [
          {
            q: "شرایط پرداخت به چه صورت است؟",
            a: "پرداخت‌ها معمولاً به صورت مرحله‌ای (۵۰٪ پیش‌پرداخت در زمان عقد قرارداد و ۵۰٪ قبل از راه‌اندازی و تحویل نهایی) انجام می‌شود. برای پروژه‌های بزرگ‌تر قابل توافق است.",
          },
          {
            q: "پشتیبانی پس از تحویل پروژه چگونه است؟",
            a: "تمامی پروژه‌ها دارای حداقل یک ماه پشتیبانی تخنیکی رایگان جهت رفع ایرادات احتمالی هستند. پس از آن، امکان عقد قرارداد پشتیبانی سالانه وجود دارد.",
          },
          {
            q: "زمان تحویل پروژه‌ها چقدر است؟",
            a: "بسته به پکیج انتخابی و گستردگی پروژه، از ۲ هفته (برای صفحات فرود) تا ۱۲ هفته (برای اپلیکیشن‌های موبایل و سیستم‌های اختصاصی) متغیر است.",
          },
          {
            q: "آیا در طول پروژه امکان تغییرات وجود دارد؟",
            a: "بله، در هر پکیج تعداد مشخصی از دفعات بازبینی (Revision) در نظر گرفته شده است تا نتیجه نهایی کاملاً مطابق نیاز شما باشد.",
          },
        ]
      : [
          {
            q: "What are the payment terms?",
            a: "Payments are milestone-based: 50% upfront upon contract signing and 50% prior to final launch. Custom schedules are available for enterprise systems.",
          },
          {
            q: "What about post-launch support?",
            a: "All projects include at least one month of free technical support to resolve any issues. Ongoing annual maintenance contracts are available afterwards.",
          },
          {
            q: "How long does a project take?",
            a: "Depending on scope, delivery ranges from 2 weeks (landing pages) to 12 weeks (custom mobile apps and enterprise systems).",
          },
          {
            q: "Can we request changes during the design phase?",
            a: "Yes, each tier includes structured revision rounds to ensure the final product aligns with your requirements.",
          },
        ];

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-white"
          >
            {t.pricing.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-white/65 text-base md:text-lg"
          >
            {t.pricing.subtitle}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 md:mb-28">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.key}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className={`relative rounded-2xl p-6 sm:p-7 flex flex-col border transition-colors ${
                tier.popular
                  ? "bg-navy-800 border-gold/60"
                  : "bg-navy-800/70 border-white/[0.08] hover:border-white/20"
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3.5 inset-x-0 flex justify-center">
                  <span className="bg-gold text-navy-900 px-3.5 py-1 rounded-full text-xs font-bold">
                    {t.common.mostPopular}
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2 text-white">{tier.data.name}</h3>
                <p className="text-white/55 text-sm leading-relaxed">{tier.data.desc}</p>
              </div>

              <div className="mb-6 pb-6 border-b border-white/[0.08] flex flex-col gap-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl lg:text-3xl font-extrabold text-gold tabular-nums">
                    {tier.price}
                  </span>
                  <span className="text-white/60 text-xs sm:text-sm font-medium">
                    {t.common.currency}
                  </span>
                </div>
                <span className="text-xs text-white/45 font-mono tabular-nums">
                  {tier.usd}
                </span>
              </div>

              <ul className="space-y-3.5 mb-8 flex-grow">
                {tier.data.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="text-gold shrink-0 mt-0.5" />
                    <span className="text-white/80 text-sm leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/contact"
                className={`block w-full text-center py-3.5 rounded-full font-semibold text-sm transition-colors mt-auto ${
                  tier.popular
                    ? "bg-gold text-navy-900 hover:bg-gold-400"
                    : "bg-navy-900 border border-white/15 text-white hover:border-gold/50"
                }`}
              >
                {tier.cta}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {language === "fa" ? "سوالات متداول" : "Frequently Asked Questions"}
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/[0.08] bg-navy-800/70 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="w-full px-6 py-5 flex items-center justify-between text-start cursor-pointer"
                >
                  <span className="font-semibold text-white pe-4">{faq.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform duration-200 text-gold ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-3 text-white/65 text-sm leading-relaxed border-t border-white/[0.06]">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
