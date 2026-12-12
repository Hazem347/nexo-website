"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  Smartphone,
  ShoppingBag,
  Landmark,
  GraduationCap,
  MessageSquareCode,
  ShieldAlert,
  PlaneTakeoff,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

interface BentoItem {
  icon: React.ReactNode;
  title: React.ReactNode;
  desc: React.ReactNode;
  tag: string;
  span: string;
  accent: boolean;
  chips?: string[];
}

function BentoCard({
  item,
  index,
}: {
  item: BentoItem;
  index: number;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className={item.span}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Link
        href="/services"
        className={`relative flex flex-col justify-between h-full p-6 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 group overflow-hidden ${
          item.accent
            ? "bg-navy-900/90 border-gold/30 hover:border-gold/60"
            : "bg-navy-900/65 border-white/[0.08] hover:border-white/25"
        }`}
        style={{
          backgroundImage: hovered
            ? `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(212, 175, 55, 0.11), transparent 65%)`
            : undefined,
        }}
      >
        <div>
          <div className="flex items-center justify-between gap-3 mb-5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                item.accent
                  ? "bg-gold/10 border-gold/30 text-gold"
                  : "bg-navy-800 border-white/10 text-gold/90"
              }`}
            >
              {item.icon}
            </div>
            <span className="text-[11px] font-medium text-white/60 px-2.5 py-1 rounded-full border border-white/[0.08] bg-navy-800/70">
              {item.tag}
            </span>
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-gold transition-colors mb-2">
            {item.title}
          </h3>
          <p className="text-white/60 text-sm leading-relaxed">{item.desc}</p>
        </div>

        {item.chips && item.chips.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/[0.07] flex flex-wrap gap-2">
            {item.chips.map((chip, idx) => (
              <span
                key={idx}
                className="text-xs px-2.5 py-1 rounded-lg bg-navy-800/90 border border-white/[0.07] text-white/75"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </Link>
    </motion.div>
  );
}

export default function ServicesOverview() {
  const { language, dir } = useLanguage();

  const capabilities: BentoItem[] =
    language === "fa"
      ? [
          {
            icon: <Globe size={22} />,
            title: "وب‌سایت‌های شرکتی و فروشگاه‌های آنلاین",
            desc: "طراحی و مهندسی وب‌سایت‌های سریع، دوزبانه (دری و انگلیسی) و فروشگاه‌های اینترنتی با سبد خرید، مدیریت سفارشات و سئوی اصولی.",
            tag: "وب و تجارت الکترونیک",
            span: "md:col-span-2",
            accent: false,
            chips: [
              "طراحی دوزبانه دری/انگلیسی",
              "مدیریت سفارشات و گدام",
              "سئو و سرعت بارگذاری بالا",
            ],
          },
          {
            icon: <Landmark size={22} />,
            title: (
              <>
                سیستم‌های صرافی و مدیریت اسعار <bdi dir="ltr">(Sarrafi)</bdi>
              </>
            ),
            desc: "نرم‌افزار تخصصی صرافی با ثبت لحظه‌ای نرخ اسعار، حسابداری مشتریان، حواله‌جات و گزارش سود و زیان.",
            tag: "فین‌تک و صرافی",
            span: "md:col-span-1",
            accent: true,
          },
          {
            icon: <ShoppingBag size={22} />,
            title: (
              <>
                سیستم‌های <bdi dir="ltr">POS</bdi> و مدیریت انبار
              </>
            ),
            desc: "نرم‌افزار فروشگاهی و انبارداری تحت وب و دسکتاپ با پشتیبانی بارکدخوان، چندشعبه‌ای و گزارش مالی.",
            tag: "فروشگاه و انبار",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <Smartphone size={22} />,
            title: (
              <>
                اپلیکیشن‌های موبایل <bdi dir="ltr">(iOS / Android)</bdi>
              </>
            ),
            desc: "توسعه اپلیکیشن‌های موبایل اختصاصی با رابط کاربری روان، نوتیفیکیشن فوری و اتصال امن به سرور.",
            tag: "اپلیکیشن موبایل",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <GraduationCap size={22} />,
            title: (
              <>
                پلتفرم‌های آموزشی و مدیریت مکاتب <bdi dir="ltr">(LMS)</bdi>
              </>
            ),
            desc: "پورتال جامع محصلین و اساتید، حاضری دیجیتال، کارنامه با کد QR و مدیریت فیس.",
            tag: "آموزش و LMS",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <MessageSquareCode size={22} />,
            title: "اتوماسیون واتساپ و ربات‌های فروش",
            desc: "پاسخگویی خودکار، ثبت سفارش در واتساپ و ارسال پیام‌های اطلاع‌رسانی به مشتریان.",
            tag: "اتوماسیون واتساپ",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <ShieldAlert size={22} />,
            title: "ارزیابی امنیتی و بهینه‌سازی سیستم‌ها",
            desc: "بررسی آسیب‌پذیری‌های وب‌سایت و سرور، ارتقای سرعت و ایمن‌سازی داده‌های تجاری.",
            tag: "امنیت و سرعت",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <PlaneTakeoff size={22} />,
            title: "مشاوره پذیرش و بورسیه دانشگاه‌های ترکیه",
            desc: "همراهی کامل از انتخاب رشته و دانشگاه‌های دولتی و خصوصی ترکیه تا آماده‌سازی اسناد، اخذ بورسیه (۲۵٪ تا ۱۰۰٪) و راهنمایی ویزه.",
            tag: "تحصیل در ترکیه",
            span: "md:col-span-2",
            accent: true,
            chips: [
              "دانشگاه‌های دولتی و خصوصی",
              "بورسیه ۲۵٪ تا ۱۰۰٪ شهریه",
              "آماده‌سازی اسناد و ویزه",
            ],
          },
        ]
      : [
          {
            icon: <Globe size={22} />,
            title: "Websites & E-Commerce Platforms",
            desc: "Fast, bilingual (Dari/English) corporate websites and full-featured online stores with cart, order dashboards, and structured SEO.",
            tag: "Web & E-Commerce",
            span: "md:col-span-2",
            accent: false,
            chips: [
              "Bilingual Dari / English",
              "Cart & Inventory Sync",
              "Technical SEO",
            ],
          },
          {
            icon: <Landmark size={22} />,
            title: "Sarrafi Currency Exchange Systems",
            desc: "Dedicated FX & Hawala accounting software with live rate boards, customer credit ledgers, and branch reconciliation.",
            tag: "FinTech Core",
            span: "md:col-span-1",
            accent: true,
          },
          {
            icon: <ShoppingBag size={22} />,
            title: "Custom POS & Retail ERP",
            desc: "Web and desktop point-of-sale systems with barcode scanning, multi-branch stock tracking, and financial reporting.",
            tag: "Retail & ERP",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <Smartphone size={22} />,
            title: "Mobile Apps (iOS & Android)",
            desc: "Bespoke mobile applications with smooth native UX, push notifications, and secure backend API integration.",
            tag: "Mobile Engineering",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <GraduationCap size={22} />,
            title: "School & Education LMS",
            desc: "Complete academic portals with digital attendance, QR-verified transcripts, fee tracking, and student dashboards.",
            tag: "EdTech",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <MessageSquareCode size={22} />,
            title: "WhatsApp Business Automation",
            desc: "Automated customer workflows, instant catalog/order routing, and transactional notifications via WhatsApp.",
            tag: "Automation",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <ShieldAlert size={22} />,
            title: "Security Audits & Hardening",
            desc: "Comprehensive vulnerability assessments, performance tuning, and data protection for existing web and server stacks.",
            tag: "Security Audit",
            span: "md:col-span-1",
            accent: false,
          },
          {
            icon: <PlaneTakeoff size={22} />,
            title: "Turkey University Admission & Scholarships",
            desc: "End-to-end advisory for public and private Turkish universities—from major selection and 25%–100% scholarship dossiers to visa guidance.",
            tag: "Turkey Education",
            span: "md:col-span-2",
            accent: true,
            chips: [
              "Public & Private Universities",
              "25%–100% Scholarship Dossiers",
              "Visa & Housing Guidance",
            ],
          },
        ];

  return (
    <section className="py-16 md:py-24 bg-navy-800 relative z-10 border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-14 gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-white">
              {language === "fa"
                ? "خدمات تخصصی و سیستم‌های نکسو"
                : "Specialized Systems & Services"}
            </h2>
            <p className="text-white/60 text-sm sm:text-base">
              {language === "fa"
                ? "از مهندسی نرم‌افزارهای مالی و فروشگاهی تا مشاوره پذیرش دانشگاه‌های ترکیه — راهکارهایی دقیق برای رشد واقعی."
                : "From custom financial and retail software to Turkey university admission advisory—engineered for measurable outcomes."}
            </p>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-gold hover:text-gold-400 transition-colors text-sm font-semibold shrink-0"
          >
            <span>
              {language === "fa" ? "مشاهده تمام جزئیات" : "Explore All Capabilities"}
            </span>
            <ArrowUpRight
              size={16}
              className={dir === "rtl" ? "-rotate-90" : ""}
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-5">
          {capabilities.map((item, i) => (
            <BentoCard key={i} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
