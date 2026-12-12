"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getDictionary } from "@/dictionaries";

export default function PricingPreview() {
  const { language, dir } = useLanguage();
  const t = getDictionary(language);

  const tiers = [
    {
      key: "landing",
      data: t.pricing.tiers.landing,
      price: language === "fa" ? "۱۵,۰۰۰" : "15,000",
      usd: "~ $210",
      popular: false,
    },
    {
      key: "business",
      data: t.pricing.tiers.business,
      price: language === "fa" ? "۲۸,۰۰۰" : "28,000",
      usd: "~ $390",
      popular: true,
    },
    {
      key: "ecommerce",
      data: t.pricing.tiers.ecommerce,
      price: language === "fa" ? "۴۵,۰۰۰" : "45,000",
      usd: "~ $630",
      popular: false,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-navy-800 relative z-10 border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-14 gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-white">
              {t.pricing.title}
            </h2>
            <p className="text-white/60 text-sm sm:text-base">{t.pricing.subtitle}</p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-gold hover:text-gold-400 transition-colors text-sm font-semibold shrink-0"
          >
            <span>
              {language === "fa"
                ? "مشاهده تعرفه‌های کامل و سیستم‌های اختصاصی"
                : "View Full Pricing & Custom Systems"}
            </span>
            <ArrowUpRight
              size={16}
              className={dir === "rtl" ? "-rotate-90" : ""}
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
              className={`relative rounded-2xl p-6 sm:p-8 flex flex-col border transition-colors ${
                tier.popular
                  ? "bg-navy-900 border-gold/60"
                  : "bg-navy-900/70 border-white/[0.08] hover:border-white/20"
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
                <p className="text-white/55 text-sm leading-relaxed min-h-[44px]">
                  {tier.data.desc}
                </p>
              </div>

              <div className="mb-6 pb-6 border-b border-white/[0.08] flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold text-gold tabular-nums">
                    {tier.price}
                  </span>
                  <span className="text-white/60 text-sm font-medium">
                    {t.common.currency}
                  </span>
                </div>
                <span className="text-xs text-white/45 font-mono tabular-nums">
                  {tier.usd}
                </span>
              </div>

              <ul className="space-y-3.5 mb-8 flex-grow">
                {tier.data.features.slice(0, 4).map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="text-gold shrink-0 mt-0.5" />
                    <span className="text-white/80 text-sm leading-relaxed">{feat}</span>
                  </li>
                ))}
                {tier.data.features.length > 4 && (
                  <li className="text-white/45 text-xs">
                    + {language === "fa" ? "امکانات بیشتر در صفحه تعرفه‌ها" : "more in full plan"}
                  </li>
                )}
              </ul>

              <Link
                href="/pricing"
                className={`block w-full text-center py-3 rounded-full font-semibold text-sm transition-colors mt-auto ${
                  tier.popular
                    ? "bg-gold text-navy-900 hover:bg-gold-400"
                    : "bg-navy-800 border border-white/15 text-white hover:border-gold/50"
                }`}
              >
                {t.common.getQuote}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
