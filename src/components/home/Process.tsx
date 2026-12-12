"use client";

import { motion } from "framer-motion";
import { Search, Lightbulb, PenTool, Code2, Rocket } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Process() {
  const { language, dir } = useLanguage();

  const steps =
    language === "fa"
      ? [
          {
            num: "۱",
            icon: <Search size={20} />,
            title: "نیازسنجی",
            desc: "تحلیل دقیق اهداف، جریان کاری و نیازمندی‌های کسب‌وکار شما.",
          },
          {
            num: "۲",
            icon: <Lightbulb size={20} />,
            title: "معماری و استراتژی",
            desc: "طراحی ساختار اطلاعاتی، دیتابیس و نقشه راه تخنیکی پروژه.",
          },
          {
            num: "۳",
            icon: <PenTool size={20} />,
            title: "طراحی رابط کاربری",
            desc: "خلق تجربه کاربری ساده، سریع و متناسب با هویت برند شما.",
          },
          {
            num: "۴",
            icon: <Code2 size={20} />,
            title: "توسعه و مهندسی",
            desc: "پیاده‌سازی کد تمیز، امن و تست‌شده با تکنولوژی‌های مدرن.",
          },
          {
            num: "۵",
            icon: <Rocket size={20} />,
            title: "راه‌اندازی و پشتیبانی",
            desc: "استقرار نهایی روی سرور، آموزش تیم و پشتیبانی مستمر.",
          },
        ]
      : [
          {
            num: "1",
            icon: <Search size={20} />,
            title: "Discovery",
            desc: "Mapping your exact business workflows, audience, and operational goals.",
          },
          {
            num: "2",
            icon: <Lightbulb size={20} />,
            title: "Architecture",
            desc: "Designing the data model, system boundaries, and technical roadmap.",
          },
          {
            num: "3",
            icon: <PenTool size={20} />,
            title: "Interface Design",
            desc: "Crafting a clean, intuitive UI tailored to your brand and users.",
          },
          {
            num: "4",
            icon: <Code2 size={20} />,
            title: "Engineering",
            desc: "Building clean, tested, and secure production code.",
          },
          {
            num: "5",
            icon: <Rocket size={20} />,
            title: "Launch & Support",
            desc: "Production deployment, team onboarding, and ongoing support.",
          },
        ];

  return (
    <section className="py-16 md:py-24 bg-navy-800 relative z-10 border-b border-white/[0.06] overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="max-w-2xl mb-14 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-white">
            {language === "fa" ? "فرآیند اجرای پروژه" : "How We Deliver"}
          </h2>
          <p className="text-white/60 text-sm sm:text-base">
            {language === "fa"
              ? "مسیر ۵ مرحله‌ای شفاف از تحلیل ایده تا راه‌اندازی و تحویل سیستم نهایی."
              : "A structured 5-stage workflow from initial scoping to production deployment."}
          </p>
        </div>

        <div className="relative">
          {/* Connecting Hairline (Desktop) */}
          <div className="hidden md:block absolute top-8 left-0 right-0 h-px bg-white/10 z-0">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "100%" }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute top-0 bottom-0 bg-gold ${
                dir === "rtl" ? "right-0" : "left-0"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-5 relative z-10">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-start text-start"
              >
                <div className="w-16 h-16 rounded-2xl bg-navy-900 border border-gold/40 flex items-center justify-center mb-5 text-gold relative">
                  {step.icon}
                  <span className="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-gold text-navy-900 flex items-center justify-center text-xs font-bold tabular-nums">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-2 text-white">
                  {step.title}
                </h3>
                <p className="text-white/60 text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
