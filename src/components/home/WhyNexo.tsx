"use client";

import { motion } from "framer-motion";
import { Zap, Smartphone, Search, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function WhyNexo() {
  const { language } = useLanguage();

  const features =
    language === "fa"
      ? [
          {
            icon: <Smartphone className="text-gold w-6 h-6" />,
            title: "معماری موبایل‌محور و دوزبانه",
            desc: "طراحی دقیق برای راست‌به‌چپ (دری) و چپ‌به‌راست (انگلیسی) بدون هیچ‌گونه به‌هم‌ریختگی در موبایل.",
          },
          {
            icon: <Zap className="text-gold w-6 h-6" />,
            title: "سرعت و عملکرد مهندسی‌شده",
            desc: "کدنویسی تمیز و بهینه‌سازی تصاویر برای بارگذاری آنی حتی در اینترنت‌های ضعیف‌تر.",
          },
          {
            icon: <Search className="text-gold w-6 h-6" />,
            title: "ساختار استاندارد سئو",
            desc: "رعایت کامل متادیتا، ساختار معنایی و سرعت برای دیده‌شدن در نتایج جستجوی گوگل.",
          },
          {
            icon: <ShieldCheck className="text-gold w-6 h-6" />,
            title: "امنیت و مقیاس‌پذیری",
            desc: "معماری مطمئن با تمرکز بر حفاظت از داده‌های مالی، فروشگاهی و کاربری.",
          },
        ]
      : [
          {
            icon: <Smartphone className="text-gold w-6 h-6" />,
            title: "Mobile-First & Bilingual Native",
            desc: "Engineered from the ground up for both Dari RTL and English LTR across every screen size.",
          },
          {
            icon: <Zap className="text-gold w-6 h-6" />,
            title: "Engineered Speed",
            desc: "Lean bundles and optimized assets for near-instant page loads on any connection.",
          },
          {
            icon: <Search className="text-gold w-6 h-6" />,
            title: "Structured for Search",
            desc: "Semantic HTML, canonical metadata, and technical SEO built into the foundation.",
          },
          {
            icon: <ShieldCheck className="text-gold w-6 h-6" />,
            title: "Security & Reliability",
            desc: "Hardened architecture designed to protect financial, retail, and student data.",
          },
        ];

  return (
    <section className="py-16 md:py-24 relative z-10 bg-navy-900 border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="max-w-2xl mb-12 md:mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-white">
            {language === "fa" ? (
              <>
                چرا نکسو <bdi dir="ltr">(NEXO)</bdi>؟
              </>
            ) : (
              "Why Teams Choose NEXO"
            )}
          </h2>
          <p className="text-white/60 text-sm sm:text-base">
            {language === "fa"
              ? "ما از قالب‌های آماده دوری می‌کنیم و سیستم‌هایی می‌سازیم که واقعاً کار می‌کنند، مقیاس‌پذیرند و اعتماد مشتریان شما را جلب می‌کنند."
              : "We avoid cookie-cutter templates and build systems engineered for clarity, speed, and long-term business reliability."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/[0.08] rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-white/[0.08] bg-navy-800/40">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="p-6 sm:p-8 flex flex-col justify-between hover:bg-navy-800/80 transition-colors"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-center mb-5">
                  {feat.icon}
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-2 text-white">
                  {feat.title}
                </h3>
                <p className="text-white/60 text-sm">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
