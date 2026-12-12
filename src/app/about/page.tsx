"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Target, Heart, Award, Shield } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AboutPage() {
  const { language } = useLanguage();

  const values =
    language === "fa"
      ? [
          {
            icon: <Target className="w-6 h-6 text-gold" />,
            title: "تمرکز بر کیفیت",
            desc: "ما کیفیت مهندسی و طراحی را فدای سرعت کاذب نمی‌کنیم؛ هر سیستم برای استفاده واقعی ساخته می‌شود.",
          },
          {
            icon: <Heart className="w-6 h-6 text-gold" />,
            title: "مشتری‌مداری",
            desc: "موفقیت کسب‌وکار یا پرونده تحصیلی شما، معیار اصلی موفقیت تیم ماست.",
          },
          {
            icon: <Award className="w-6 h-6 text-gold" />,
            title: "تخصص و استاندارد",
            desc: "استفاده از تکنولوژی‌های مدرن و استانداردهای بین‌المللی در تمام پروژه‌ها.",
          },
          {
            icon: <Shield className="w-6 h-6 text-gold" />,
            title: "اعتماد و شفافیت",
            desc: "ارتباط شفاف، زمان‌بندی دقیق و گزارش‌دهی صادقانه در تمام مراحل کار.",
          },
        ]
      : [
          {
            icon: <Target className="w-6 h-6 text-gold" />,
            title: "Engineering Quality",
            desc: "We never trade structural reliability for shortcuts—every platform is built for production.",
          },
          {
            icon: <Heart className="w-6 h-6 text-gold" />,
            title: "Client Partnership",
            desc: "Your operational growth or academic placement is the true measure of our work.",
          },
          {
            icon: <Award className="w-6 h-6 text-gold" />,
            title: "Modern Standards",
            desc: "Applying current web, mobile, and security standards across every engagement.",
          },
          {
            icon: <Shield className="w-6 h-6 text-gold" />,
            title: "Trust & Transparency",
            desc: "Clear milestones, honest timelines, and direct communication from day one.",
          },
        ];

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-20 md:mb-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 text-start"
          >
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-6 text-white">
              {language === "fa" ? (
                <>
                  داستان نکسو <bdi dir="ltr">(NEXO)</bdi>
                </>
              ) : (
                "The NEXO Story"
              )}
            </h1>
            <div className="space-y-5 text-white/70 text-base md:text-lg leading-relaxed">
              <p>
                {language === "fa"
                  ? "نکسو (NEXO) تنها یک آژانس دیجیتال نیست؛ ما شریک تخنیکی و استراتژیک شما در مسیر تحول دیجیتال هستیم. هدف ما ارائه سیستم‌های نرم‌افزاری، وب‌سایت‌ها و خدمات مشاوره تحصیلی با استاندارد جهانی برای کسب‌وکارها و محصلین افغانستان و منطقه است."
                  : "NEXO is more than a digital agency—we are a technical and advisory partner helping businesses and students across Afghanistan and the region operate at global standards."}
              </p>
              <p>
                {language === "fa"
                  ? "ما از کارهای قالبی و سطحی دوری کرده‌ایم تا تمرکز خود را روی خلق ارزش واقعی، نرم‌افزارهای دقیق (صرافی، POS، LMS) و راهنمایی شفاف و مطمئن بگذاریم."
                  : "We stay away from generic templates, focusing instead on dependable software (Sarrafi FX, POS/ERP, Education LMS), resilient web platforms, and transparent Turkey university admission consulting."}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-gold/30 bg-navy-800/90 p-10 sm:p-14 flex flex-col items-center justify-center text-center aspect-[4/3]">
              <Image
                src="/images/logo1.png"
                alt="NEXO Logo"
                width={200}
                height={64}
                className="h-14 w-auto object-contain mb-6"
              />
              <p className="text-xs font-mono text-gold/90 tracking-wider">
                NEXODIGI.WEBSITE
              </p>
            </div>
          </motion.div>
        </div>

        {/* Values Grid */}
        <div>
          <div className="mb-10 md:mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold text-white">
              {language === "fa" ? "ارزش‌های بنیادین ما" : "Our Core Values"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/[0.08] rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-white/[0.08] bg-navy-800/50">
            {values.map((val, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="p-6 sm:p-8"
              >
                <div className="w-12 h-12 rounded-xl bg-navy-900 border border-white/10 flex items-center justify-center mb-5">
                  {val.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 text-white">{val.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
