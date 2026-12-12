"use client";

import { motion } from "framer-motion";
import Link from "next/link";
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
  CheckCircle2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ServicesPage() {
  const { language, dir } = useLanguage();

  const services =
    language === "fa"
      ? [
          {
            icon: <Globe size={24} />,
            tag: "وب و تجارت الکترونیک",
            title: "طراحی و توسعه وب‌سایت و فروشگاه آنلاین",
            desc: "مهندسی وب‌سایت‌های شرکتی دوزبانه (دری/انگلیسی) و فروشگاه‌های آنلاین کامل با سبد خرید، مدیریت سفارشات و سرعت بارگذاری بالا.",
            deliverables: [
              "رابط کاربری اختصاصی و موبایل‌محور",
              "داشبورد مدیریت محصولات و سفارشات",
              "ساختار بهینه برای موتورهای جستجو (SEO)",
            ],
            featured: true,
          },
          {
            icon: <Landmark size={24} />,
            tag: "فین‌تک و صرافی",
            title: (
              <>
                سیستم‌های صرافی و مدیریت اسعار <bdi dir="ltr">(Sarrafi)</bdi>
              </>
            ),
            desc: "نرم‌افزار دقیق برای صرافی‌ها جهت ثبت معاملات خرید و فروش ارز، مدیریت حساب مشتریان، حواله‌جات و کنترل تراز صندوق.",
            deliverables: [
              "ثبت لحظه‌ای نرخ اسعار و چاپ رسید",
              "حسابداری مشتریان، قرضه و حواله بین‌شعبه‌ای",
              "گزارش‌گیری مالی دقیق و پشتیبان‌گیری امن",
            ],
            featured: true,
          },
          {
            icon: <ShoppingBag size={24} />,
            tag: "فروشگاه و انبار",
            title: (
              <>
                سیستم‌های فروشگاهی <bdi dir="ltr">(POS)</bdi> و انبارداری
              </>
            ),
            desc: "سیستم‌های تحت وب و دسکتاپ برای فروشگاه‌ها، دواخانه‌ها و شرکت‌های پخش جهت کنترل موجودی، بارکدخوان و فاکتور فروش.",
            deliverables: [
              "صدور سریع فاکتور با اسکن بارکد",
              "مدیریت گدام و هشدار اتمام کالا",
              "پشتیبانی چند واحد پولی و چندشعبه‌ای",
            ],
            featured: false,
          },
          {
            icon: <Smartphone size={24} />,
            tag: "اپلیکیشن موبایل",
            title: (
              <>
                اپلیکیشن‌های موبایل <bdi dir="ltr">(iOS و Android)</bdi>
              </>
            ),
            desc: "طراحی و ساخت اپلیکیشن‌های موبایل اختصاصی با کدبیس یکپارچه، عملکرد روان و انتشار در فروشگاه‌های رسمی.",
            deliverables: [
              "طراحی اختصاصی برای iOS و اندروید",
              "نوتیفیکیشن‌های فوری و اتصال به API",
              "انتشار در App Store و Google Play",
            ],
            featured: false,
          },
          {
            icon: <GraduationCap size={24} />,
            tag: "آموزش و LMS",
            title: (
              <>
                سیستم‌های مدیریت مکاتب و پوهنتون‌ها <bdi dir="ltr">(LMS)</bdi>
              </>
            ),
            desc: "پورتال جامع آموزشی برای مدیریت محصلین، حاضری دیجیتال، کارنامه با کد QR، تقسیم اوقات و مدیریت فیس.",
            deliverables: [
              "پنل محصلین، اساتید و مدیریت",
              "کارنامه و مدارک دیجیتال با تأیید QR",
              "ماژول حاضری، خوابگاه و پرداخت فیس",
            ],
            featured: false,
          },
          {
            icon: <MessageSquareCode size={24} />,
            tag: "اتوماسیون واتساپ",
            title: "اتوماسیون واتساپ و ربات‌های تجاری",
            desc: "خودکارسازی پاسخگویی به مشتریان، ثبت سفارش مستقیم از واتساپ و ارسال پیام‌های اطلاع‌رسانی بدون نیاز به نیروی اضافه.",
            deliverables: [
              "پاسخگویی هوشمند ۲۴/۷ به مشتریان",
              "ارسال خودکار رسید و وضعیت سفارش",
              "اتصال به سیستم فروش یا وب‌سایت",
            ],
            featured: false,
          },
          {
            icon: <ShieldAlert size={24} />,
            tag: "امنیت و سرعت",
            title: "ارزیابی امنیتی و بهینه‌سازی سیستم‌ها",
            desc: "بررسی تخصصی امنیت وب‌سایت‌ها، سرورها و اپلیکیشن‌ها برای شناسایی آسیب‌پذیری‌ها، افزایش سرعت و حفاظت از داده‌ها.",
            deliverables: [
              "تست نفوذ و شناسایی حفره‌های امنیتی",
              "بهینه‌سازی سرعت و دیتابیس",
              "پیکربندی SSL، بک‌آپ و فایروال",
            ],
            featured: false,
          },
          {
            icon: <PlaneTakeoff size={24} />,
            tag: "تحصیل در ترکیه",
            title: "مشاوره پذیرش و بورسیه دانشگاه‌های ترکیه",
            desc: "همراهی کامل و شفاف برای متقاضیان تحصیل در پوهنتون‌های دولتی و خصوصی ترکیه؛ از انتخاب رشته تا اخذ پذیرش و ویزه.",
            deliverables: [
              "مشاوره انتخاب دانشگاه و رشته متناسب با بودجه",
              "امور اسناد و درخواست بورسیه (۲۵٪ تا ۱۰۰٪)",
              "راهنمایی پرونده ویزه و اسکان محصلی",
            ],
            featured: true,
          },
        ]
      : [
          {
            icon: <Globe size={24} />,
            tag: "Web & E-Commerce",
            title: "Websites & E-Commerce Platforms",
            desc: "Bilingual (Dari/English) corporate websites and complete online stores engineered for fast load times, conversion, and clear brand authority.",
            deliverables: [
              "Custom mobile-first UI/UX architecture",
              "Product catalog, cart, and order dashboard",
              "Technical SEO and analytics integration",
            ],
            featured: true,
          },
          {
            icon: <Landmark size={24} />,
            tag: "FinTech / Sarrafi",
            title: "Sarrafi Currency Exchange Systems",
            desc: "Purpose-built FX and Hawala management software for exchange houses—handling multi-currency ledgers, customer balances, and daily reconciliation.",
            deliverables: [
              "Live exchange rate board & thermal receipts",
              "Customer credit ledgers & branch transfers",
              "Real-time P&L reports & encrypted backups",
            ],
            featured: true,
          },
          {
            icon: <ShoppingBag size={24} />,
            tag: "Retail & ERP",
            title: "Custom POS & Retail ERP",
            desc: "Web and desktop point-of-sale platforms for retail stores, pharmacies, and distributors with barcode billing and stock control.",
            deliverables: [
              "High-speed barcode invoice generation",
              "Multi-warehouse inventory & low-stock alerts",
              "Multi-currency & multi-branch reporting",
            ],
            featured: false,
          },
          {
            icon: <Smartphone size={24} />,
            tag: "Mobile Engineering",
            title: "Mobile Apps (iOS & Android)",
            desc: "Dedicated cross-platform mobile applications engineered for smooth performance, offline resilience, and App Store / Play Store launch.",
            deliverables: [
              "Unified iOS & Android UI engineering",
              "Real-time push notifications & API sync",
              "App Store & Google Play publishing support",
            ],
            featured: false,
          },
          {
            icon: <GraduationCap size={24} />,
            tag: "Education LMS",
            title: "School & Education LMS",
            desc: "Complete academic administration platforms with digital attendance, verifiable QR transcripts, timetables, and tuition tracking.",
            deliverables: [
              "Student, faculty, and admin role portals",
              "QR-verified transcripts & digital IDs",
              "GPS attendance, hostel & fee modules",
            ],
            featured: false,
          },
          {
            icon: <MessageSquareCode size={24} />,
            tag: "Automation",
            title: "WhatsApp Business Automation",
            desc: "Automated customer support, catalog browsing, and order notifications directly inside WhatsApp to reduce manual overhead.",
            deliverables: [
              "24/7 automated inquiry routing",
              "Instant order & invoice status alerts",
              "Direct sync with your POS or website",
            ],
            featured: false,
          },
          {
            icon: <ShieldAlert size={24} />,
            tag: "Security Audit",
            title: "Security Audits & Hardening",
            desc: "Technical vulnerability reviews, server hardening, and performance optimization to protect business-critical web apps and databases.",
            deliverables: [
              "Application & API vulnerability audit",
              "Database query & asset speed tuning",
              "SSL, backup policy & access hardening",
            ],
            featured: false,
          },
          {
            icon: <PlaneTakeoff size={24} />,
            tag: "Turkey Admission",
            title: "Turkey University Admission & Scholarships",
            desc: "Transparent, step-by-step academic advisory for students applying to public and private universities in Turkey—from major selection to visa prep.",
            deliverables: [
              "Personalized university & major matching",
              "Dossier prep & 25%–100% scholarship applications",
              "Visa guidance & student housing coordination",
            ],
            featured: true,
          },
        ];

  return (
    <div className="pt-28 md:pt-36 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="max-w-3xl mb-14 md:mb-20">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-5 text-white leading-tight"
          >
            {language === "fa"
              ? "خدمات مهندسی و مشاوره نکسو"
              : "Engineering & Advisory Services"}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-white/65 text-base md:text-lg leading-relaxed"
          >
            {language === "fa"
              ? "مجموعه‌ای کامل از خدمات نرم‌افزاری، سیستم‌های تخصصی تجاری و مشاوره تحصیل در ترکیه با اجرای دقیق و پشتیبانی مستقیم."
              : "A focused suite of custom software engineering, operational business systems, and Turkey university admission consulting."}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((srv, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className={`rounded-2xl p-6 sm:p-8 border flex flex-col justify-between transition-colors ${
                srv.featured
                  ? "bg-navy-800/95 border-gold/35"
                  : "bg-navy-800/60 border-white/[0.08] hover:border-white/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-navy-900 border border-gold/30 text-gold flex items-center justify-center">
                    {srv.icon}
                  </div>
                  <span className="text-xs font-mono text-white/50 px-3 py-1 rounded-full border border-white/10 bg-navy-900/70">
                    {srv.tag}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">
                  {srv.title}
                </h2>
                <p className="text-white/65 text-sm sm:text-base leading-relaxed mb-6">
                  {srv.desc}
                </p>

                <ul className="space-y-2.5 mb-8">
                  {srv.deliverables.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-white/80"
                    >
                      <CheckCircle2
                        size={16}
                        className="text-gold shrink-0 mt-0.5"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/[0.08]">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-gold-400 transition-colors"
                >
                  <span>
                    {language === "fa"
                      ? "درخواست مشاوره برای این خدمت"
                      : "Request Consultation"}
                  </span>
                  <ArrowUpRight
                    size={16}
                    className={dir === "rtl" ? "-rotate-90" : ""}
                  />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
