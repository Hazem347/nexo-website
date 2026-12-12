"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
} from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Landmark,
  ShoppingBag,
  GraduationCap,
  PlaneTakeoff,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { getDictionary } from "@/dictionaries";

type ModuleKey = "sarrafi" | "pos" | "lms" | "turkey";

function toPersianDigits(num: number): string {
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

function CountUpStat({
  target,
  prefix = "",
  suffix = "",
  faFormat = false,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  faFormat?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 900;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  const formatted = faFormat ? toPersianDigits(val) : String(val);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export default function Hero3D() {
  const { language, dir } = useLanguage();
  const { getContent } = useSiteContent();
  const t = getDictionary(language);
  const heroTitle = getContent("hero_title", language, t.hero.title, t.hero.title);
  const heroSubtitle = getContent(
    "hero_subtitle",
    language,
    t.hero.subtitle,
    t.hero.subtitle
  );
  const [activeModule, setActiveModule] = useState<ModuleKey>("sarrafi");
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springTiltX = useSpring(tiltX, { stiffness: 180, damping: 24 });
  const springTiltY = useSpring(tiltY, { stiffness: 180, damping: 24 });
  const rotateX = useTransform(springTiltY, [-0.5, 0.5], [3.5, -3.5]);
  const rotateY = useTransform(springTiltX, [-0.5, 0.5], [-4.5, 4.5]);

  const modules =
    language === "fa"
      ? [
          {
            key: "sarrafi" as ModuleKey,
            label: "سیستم صرافی",
            icon: <Landmark size={15} />,
            title: (
              <>
                مدیریت اسعار و حواله‌جات <bdi dir="ltr">(Sarrafi Core)</bdi>
              </>
            ),
            badge: "آنلاین و رمزنگاری‌شده",
            metrics: [
              { k: "USD / AFN", v: "۷۱.۴۰", delta: "+۰.۱۲٪" },
              { k: "TRY / USD", v: "۳۴.۸۵", delta: "تثبیت‌شده" },
              { k: "تراز روزانه", v: "۱۰۰٪ دقیق", delta: "حسابرسی خودکار" },
            ],
            rows: [
              "ثبت لحظه‌ای خرید و فروش اسعار با رسید چاپی",
              "مدیریت حساب مشتریان، قرضه و حواله‌های بین‌شعبه‌ای",
              "گزارش سود و زیان لحظه‌ای و پشتیبان‌گیری ابری",
            ],
          },
          {
            key: "pos" as ModuleKey,
            label: "فروشگاه و POS",
            icon: <ShoppingBag size={15} />,
            title: (
              <>
                سیستم فروش و انبارداری <bdi dir="ltr">(Retail ERP)</bdi>
              </>
            ),
            badge: "همگام‌سازی ابری",
            metrics: [
              { k: "فروش امروز", v: "۱۴۲ فاکتور", delta: "بارکدخوان سریع" },
              { k: "موجودی کالا", v: "۳,۴۸۰ قلم", delta: "هشدار اتمام" },
              { k: "شعب متصل", v: "چندشعبه‌ای", delta: "آفلاین + آنلاین" },
            ],
            rows: [
              "صدور فاکتور فوری با اسکن بارکد و پشتیبانی چند واحد پولی",
              "کنترل موجودی انبار و هشدار خودکار کالاهای رو به اتمام",
              "پورتال سفارش آنلاین متصل به سیستم فروش مرکزی",
            ],
          },
          {
            key: "lms" as ModuleKey,
            label: "پورتال آموزشی",
            icon: <GraduationCap size={15} />,
            title: (
              <>
                سیستم مدیریت مکاتب و پوهنتون‌ها <bdi dir="ltr">(LMS)</bdi>
              </>
            ),
            badge: "موبایل + وب",
            metrics: [
              { k: "حاضری دیجیتال", v: "GPS + QR", delta: "ثبت لحظه‌ای" },
              { k: "کارنامه و نتایج", v: "تأیید QR", delta: "ضد جعل" },
              { k: "اپلیکیشن", v: "iOS / Android", delta: "نوتیفیکیشن" },
            ],
            rows: [
              "داشبورد محصلین، اساتید و والدین با دسترسی سطح‌بندی‌شده",
              "ثبت حاضری، تقسیم اوقات درسی و مدیریت فیس ماهوار",
              "صدور ترانسکریپت و کارت هویت با کد QR قابل استعلام",
            ],
          },
          {
            key: "turkey" as ModuleKey,
            label: "پذیرش ترکیه",
            icon: <PlaneTakeoff size={15} />,
            title: "مشاوره تخصصی تحصیل و بورسیه ترکیه",
            badge: "مسیر شفاف و مرحله‌به‌مرحله",
            metrics: [
              { k: "پوهنتون‌ها", v: "دولتی و خصوصی", delta: "تمام رشته‌ها" },
              { k: "بورسیه‌ها", v: "۲۵٪ تا ۱۰۰٪", delta: "تخفیف شهریه" },
              { k: "پیگیری پرونده", v: "۱۰۰٪ شفاف", delta: "گام‌به‌گام" },
            ],
            rows: [
              "انتخاب پوهنتون و رشته متناسب با بودجه و سوابق تحصیلی",
              "آماده‌سازی اسناد، ترجمه رسمی و ثبت‌نام بورسیه ترکیه",
              "راهنمایی ویزه، اسکان محصلی و ثبت‌نام نهایی در ترکیه",
            ],
          },
        ]
      : [
          {
            key: "sarrafi" as ModuleKey,
            label: "Sarrafi FX",
            icon: <Landmark size={15} />,
            title: "Multi-Currency & Hawala Ledger (Sarrafi Core)",
            badge: "Encrypted & Live",
            metrics: [
              { k: "USD / AFN", v: "71.40", delta: "+0.12%" },
              { k: "TRY / USD", v: "34.85", delta: "Synced" },
              { k: "Daily Ledger", v: "100% Balanced", delta: "Auto-Audit" },
            ],
            rows: [
              "Instant buy/sell currency tickets with thermal receipt printing",
              "Customer balances, credit limits, and inter-branch settlement",
              "Real-time P&L reporting with encrypted cloud backups",
            ],
          },
          {
            key: "pos" as ModuleKey,
            label: "POS & ERP",
            icon: <ShoppingBag size={15} />,
            title: "Retail Point of Sale & Inventory ERP",
            badge: "Cloud Sync",
            metrics: [
              { k: "Daily Invoices", v: "142 Orders", delta: "Barcode Ready" },
              { k: "Active SKUs", v: "3,480 Items", delta: "Low-Stock Alerts" },
              { k: "Branches", v: "Multi-Store", delta: "Offline Capable" },
            ],
            rows: [
              "High-speed barcode checkout with multi-currency support",
              "Real-time stock deduction and supplier restock alerts",
              "Unified online storefront synced directly to central inventory",
            ],
          },
          {
            key: "lms" as ModuleKey,
            label: "Education LMS",
            icon: <GraduationCap size={15} />,
            title: "School & University Management Platform",
            badge: "Web + Mobile",
            metrics: [
              { k: "Attendance", v: "GPS + QR", delta: "Real-Time" },
              { k: "Transcripts", v: "QR Verified", delta: "Tamper-Proof" },
              { k: "Mobile Apps", v: "iOS / Android", delta: "Push Alerts" },
            ],
            rows: [
              "Role-based portals for students, faculty, and administration",
              "Automated fee invoicing, timetables, and exam grading",
              "Verifiable QR digital transcripts and hostel/internship tracking",
            ],
          },
          {
            key: "turkey" as ModuleKey,
            label: "Turkey Study",
            icon: <PlaneTakeoff size={15} />,
            title: "Turkey University Admission & Scholarships",
            badge: "Step-by-Step Guidance",
            metrics: [
              { k: "Universities", v: "Public & Private", delta: "All Majors" },
              { k: "Scholarships", v: "25% – 100%", delta: "Tuition Grants" },
              { k: "Dossier Status", v: "Tracked", delta: "Transparent" },
            ],
            rows: [
              "Personalized university & major matching by academic profile",
              "Document verification, translation, and scholarship applications",
              "Visa preparation, student housing, and arrival onboarding",
            ],
          },
        ];

  const current = modules.find((m) => m.key === activeModule) ?? modules[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    setSpot({ x: xPct * 100, y: yPct * 100 });
    tiltX.set(xPct - 0.5);
    tiltY.set(yPct - 0.5);
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <section className="relative min-h-[88svh] flex items-center pt-12 pb-16 md:pt-16 md:pb-24 bg-navy-900 bg-grid-architectural overflow-hidden border-b border-white/[0.06]">
      {/* Animated SVG Architectural Hairline Light Beams */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="goldBeamH" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(212,175,55,0)" />
            <stop offset="50%" stopColor="rgba(212,175,55,0.65)" />
            <stop offset="100%" stopColor="rgba(212,175,55,0)" />
          </linearGradient>
          <linearGradient id="goldBeamV" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(212,175,55,0)" />
            <stop offset="50%" stopColor="rgba(212,175,55,0.5)" />
            <stop offset="100%" stopColor="rgba(212,175,55,0)" />
          </linearGradient>
        </defs>
        <motion.rect
          y="192"
          width="180"
          height="1"
          fill="url(#goldBeamH)"
          initial={{ x: "-20%" }}
          animate={{ x: "120%" }}
          transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        />
        <motion.rect
          x="33%"
          width="1"
          height="160"
          fill="url(#goldBeamV)"
          initial={{ y: "-20%" }}
          animate={{ y: "120%" }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear", delay: 2 }}
        />
        <motion.circle
          cx="33%"
          cy="192"
          r="2.5"
          fill="#D4AF37"
          animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.9, 1.3, 0.9] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 text-center lg:text-start flex flex-col items-center lg:items-start"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold/30 bg-navy-800/90 text-gold text-xs font-medium mb-6">
              <ShieldCheck size={14} />
              <span>
                {language === "fa"
                  ? "مهندسی نرم‌افزار، سیستم‌های تجاری و مشاوره تحصیلی"
                  : "Software Engineering, Business Systems & Academic Advisory"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-5">
              {heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-white/65 mb-8 max-w-xl">
              {heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto justify-center lg:justify-start">
              <Link
                href="/portfolio"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gold text-navy-900 font-semibold text-sm sm:text-base hover:bg-gold-400 active:scale-[0.98] transition-all"
              >
                <span>{t.common.viewPortfolio}</span>
                <ArrowUpRight
                  size={18}
                  className={dir === "rtl" ? "-rotate-90" : ""}
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border border-white/15 bg-navy-800/80 text-white font-semibold text-sm sm:text-base hover:border-gold/50 hover:bg-navy-700 transition-all"
              >
                {t.common.freeConsultation}
              </Link>
            </div>

            {/* Domain Telemetry with Count-Up */}
            <div className="mt-10 pt-8 border-t border-white/[0.08] grid grid-cols-3 gap-6 sm:gap-10 w-full max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold tabular-nums">
                  <CountUpStat
                    target={50}
                    prefix={language === "fa" ? "+" : ""}
                    suffix={language === "fa" ? "" : "+"}
                    faFormat={language === "fa"}
                  />
                </p>
                <p className="text-white/55 text-xs sm:text-sm mt-1">
                  {t.hero.stats.projects}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold tabular-nums">
                  <CountUpStat
                    target={98}
                    suffix={language === "fa" ? "٪" : "%"}
                    faFormat={language === "fa"}
                  />
                </p>
                <p className="text-white/55 text-xs sm:text-sm mt-1">
                  {t.hero.stats.clients}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-gold tabular-nums">
                  {language === "fa" ? "۲۴/۷" : "24/7"}
                </p>
                <p className="text-white/55 text-xs sm:text-sm mt-1">
                  {t.hero.stats.support}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Interactive Architectural Command Center with 3D Tilt */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 w-full perspective-[1400px]"
          >
            <motion.div
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                backgroundImage: `radial-gradient(420px circle at ${spot.x}% ${spot.y}%, rgba(212, 175, 55, 0.09), transparent 65%)`,
              }}
              className="relative rounded-2xl border border-white/[0.1] bg-navy-800/95 p-4 sm:p-6 shadow-2xl overflow-hidden"
            >
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-gold" />
                  <span className="text-xs font-medium text-white/75">
                    {language === "fa" ? (
                      <>
                        سامانه زنده نکسو <bdi dir="ltr">(NEXO Core)</bdi>
                      </>
                    ) : (
                      "NEXO.SYSTEMS // LIVE ARCHITECTURE"
                    )}
                  </span>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-gold/30 text-gold bg-gold/5">
                  {current.badge}
                </span>
              </div>

              {/* Module Switcher Tabs with shared layoutId */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4"
                role="tablist"
                aria-label="NEXO System Modules"
              >
                {modules.map((mod) => {
                  const isActive = mod.key === activeModule;
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveModule(mod.key)}
                      className={`relative flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? "text-navy-900 border-gold font-semibold"
                          : "bg-navy-900/70 text-white/70 border-white/[0.08] hover:border-gold/40 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="heroActiveTab"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-gold -z-0"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5 truncate">
                        {mod.icon}
                        <span className="truncate">{mod.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Module Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-xl bg-navy-900/90 border border-white/[0.07]">
                    <h2 className="text-sm sm:text-base font-semibold text-white mb-3">
                      {current.title}
                    </h2>
                    <div className="grid grid-cols-3 gap-2.5">
                      {current.metrics.map((m, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 sm:p-3 rounded-lg bg-navy-800/80 border border-white/[0.06]"
                        >
                          <p className="text-[11px] text-white/50 truncate">
                            <bdi dir="ltr">{m.k}</bdi>
                          </p>
                          <p className="text-sm sm:text-base font-bold text-white mt-0.5 tabular-nums">
                            {m.v}
                          </p>
                          <p className="text-[10px] text-gold mt-0.5 truncate">
                            {m.delta}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <ul className="space-y-2.5 px-1">
                    {current.rows.map((row, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-white/75"
                      >
                        <CheckCircle2
                          size={16}
                          className="text-gold shrink-0 mt-1"
                        />
                        <span>{row}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Action Strip */}
              <div className="mt-5 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-white/55">
                <span>
                  {language === "fa"
                    ? "آماده سفارشی‌سازی برای کسب‌وکار شما"
                    : "Engineered & tailored to your workflow"}
                </span>
                <Link
                  href="/services"
                  className="text-gold hover:underline font-medium inline-flex items-center gap-1"
                >
                  <span>
                    {language === "fa" ? "جزئیات خدمات" : "Explore Specs"}
                  </span>
                  <ArrowUpRight
                    size={14}
                    className={dir === "rtl" ? "-rotate-90" : ""}
                  />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
