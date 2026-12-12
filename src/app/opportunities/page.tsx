"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Search,
  MapPin,
  Calendar,
  ChevronDown,
  ArrowUpRight,
  ArrowUpLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Building2,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  Opportunity,
  OpportunityCategory,
  FundingType,
  ApplicationStatusResult,
  ApplicationStage,
  supabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import ApplyModal from "@/components/opportunities/ApplyModal";

function toPersianDigits(val: number | string): string {
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(val).replace(/\d/g, (d) => digits[Number(d)]);
}

const SEED_OPPORTUNITIES: Opportunity[] = [
  {
    id: "seed-1",
    slug: "turkiye-burslari-2027",
    category: "scholarship",
    country_fa: "ترکیه",
    country_en: "Turkey",
    source_label_fa: "بورسیه دولتی ترکیه",
    source_label_en: "Türkiye Bursları",
    title_fa: (
      "بورسیه دولتی ترکیه (Türkiye Bursları) — مقاطع لیسانس، ماستری و دوکتورا"
    ),
    title_en:
      "Türkiye Bursları Government Scholarship — Bachelor's, Master's & PhD",
    summary_fa:
      "پوشش کامل شهریه پوهنتون، لیلیه رایگان، معاش ماهوار، بیمه صحی و دوره یک‌ساله زبان ترکی.",
    summary_en:
      "Full tuition coverage, free dormitory, monthly stipend, health insurance, and 1-year Turkish language course.",
    details_fa:
      "شامل تمام رشته‌های طب، انجنیری، علوم کمپیوتر، اقتصاد و علوم انسانی در پوهنتون‌های دولتی معتبر ترکیه. اسناد لازم: پاسپورت یا تذکره، ترانسکریپت نمرات، شهادت‌نامه و توصیه‌نامه.",
    details_en:
      "Covers Medicine, Engineering, Computer Science, Economics, and Humanities across leading Turkish public universities. Required: Passport/ID, transcripts, diploma, and recommendation letters.",
    coverage_fa: "شهریه + خوابگاه + معاش",
    coverage_en: "Tuition + Dorm + Stipend",
    degree_fa: "لیسانس، ماستری، دوکتورا",
    degree_en: "Bachelor's, Master's, PhD",
    advisory_fee_fa: "بررسی و ثبت‌نام: $120",
    advisory_fee_en: "Filing Fee: $120",
    funding_type: "fully_funded",
    is_rolling: false,
    deadline: "2027-02-20",
    image_url: null,
    is_featured: true,
    status: "published",
    created_at: "2026-01-15T10:00:00Z",
  },
  {
    id: "seed-2",
    slug: "turkey-private-universities-admission",
    category: "admission",
    country_fa: "ترکیه (استانبول و انقره)",
    country_en: "Turkey (Istanbul & Ankara)",
    source_label_fa: "بخش پذیرش تحصیلی نکسو",
    source_label_en: "NEXO Education Desk",
    title_fa: "پذیرش پوهنتون‌های خصوصی ترکیه با تخفیف ۲۵٪ تا ۷۵٪ شهریه",
    title_en:
      "Private Turkish University Admissions with 25%–75% Tuition Scholarships",
    summary_fa:
      "ثبت‌نام مستقیم در رشته‌های انجنیری، طب، دندانپزشکی و مدیریت به زبان انگلیسی یا ترکی بدون نیاز به امتحان کانکور.",
    summary_en:
      "Direct admission in Engineering, Medicine, Dentistry, and Business taught in English or Turkish without entrance exams.",
    details_fa:
      "ما پرونده شما را برای دریافت بیشترین میزان تخفیف شهریه در پوهنتون‌های معتبر استانبول و انقره آماده و ثبت می‌کنیم و راهنمای کامل مراحل ویزه را ارائه می‌دهیم.",
    details_en:
      "We prepare and submit your dossier to secure maximum tuition scholarships at accredited Istanbul and Ankara universities, alongside step-by-step visa guidance.",
    coverage_fa: "تخفیف ۲۵٪ تا ۷۵٪ شهریه",
    coverage_en: "25%–75% Tuition Grant",
    degree_fa: "لیسانس و ماستری",
    degree_en: "Bachelor's & Master's",
    advisory_fee_fa: "مشاوره اولیه رایگان",
    advisory_fee_en: "Free Initial Review",
    funding_type: "tuition_discount",
    is_rolling: true,
    deadline: null,
    image_url: null,
    is_featured: true,
    status: "published",
    created_at: "2026-01-10T10:00:00Z",
  },
  {
    id: "seed-3",
    slug: "turkey-public-universities-yos",
    category: "admission",
    country_fa: "ترکیه",
    country_en: "Turkey",
    source_label_fa: "بخش پذیرش تحصیلی نکسو",
    source_label_en: "NEXO Education Desk",
    title_fa: "پذیرش پوهنتون‌های دولتی ترکیه از طریق ترانسکریپت و آزمون TR-YÖS",
    title_en:
      "Turkish Public University Admissions via Transcript & TR-YÖS",
    summary_fa:
      "تحصیل در پوهنتون‌های دولتی با شهریه بسیار پایین سالانه و اعتبار علمی بین‌المللی.",
    summary_en:
      "Study at accredited public universities with low annual tuition and internationally recognized degrees.",
    details_fa:
      "انتخاب هوشمندانه ۱۰ پوهنتون متناسب با فیصدی صنف دوازدهم یا نمره TR-YÖS شما، پیگیری ثبت‌نام پورتال و دریافت نامه پذیرش رسمی.",
    details_en:
      "Strategic selection of up to 10 public universities matched to your 12th-grade GPA or TR-YÖS score, portal filing, and acceptance follow-up.",
    coverage_fa: "شهریه پایین دولتی",
    coverage_en: "Low Public Tuition",
    degree_fa: "لیسانس",
    degree_en: "Bachelor's",
    advisory_fee_fa: "پکیج ثبت‌نام: $150",
    advisory_fee_en: "Filing Package: $150",
    funding_type: "self_funded",
    is_rolling: true,
    deadline: null,
    image_url: null,
    is_featured: false,
    status: "published",
    created_at: "2026-01-05T10:00:00Z",
  },
  {
    id: "seed-4",
    slug: "nexo-remote-frontend-internship",
    category: "job",
    country_fa: "دورکاری (Remote)",
    country_en: "Remote",
    source_label_fa: "تیم مهندسی نکسو",
    source_label_en: "NEXO Engineering",
    title_fa: "برنامه کارآموزی و همکاری ریموت توسعه وب (React & Next.js)",
    title_en: "Remote Web Engineering Internship (React & Next.js)",
    summary_fa:
      "فرصت یادگیری عملی روی پروژه‌های واقعی برای محصلین و فارغان مستعد رشته کمپیوتر ساینس.",
    summary_en:
      "Hands-on mentorship on live client platforms for promising Computer Science students and graduates.",
    details_fa:
      "کار با React، Next.js، Tailwind CSS و سیستم‌های دیتابیس ابری همراه با ارزیابی تخنیکی و امکان جذب دائمی.",
    details_en:
      "Work with React, Next.js, Tailwind CSS, and cloud databases with technical code reviews and potential full-time transition.",
    coverage_fa: "معاش + منتورشیپ",
    coverage_en: "Stipend + Mentorship",
    degree_fa: "محصلین / فارغان IT",
    degree_en: "CS Students / Grads",
    advisory_fee_fa: "رایگان",
    advisory_fee_en: "Free",
    funding_type: "paid",
    is_rolling: true,
    deadline: null,
    image_url: null,
    is_featured: false,
    status: "published",
    created_at: "2026-01-02T10:00:00Z",
  },
];

function renderTitleWithBdi(title: string, isFa: boolean) {
  if (!isFa) return title;
  // Isolate parenthesized Latin terms like (Türkiye Bursları) or (React & Next.js) or TR-YÖS
  const parts = title.split(/(\([A-Za-z0-9\s&.+_-]+\)|TR-YÖS)/g);
  return parts.map((part, idx) =>
    /^(\([A-Za-z0-9\s&.+_-]+\)|TR-YÖS)$/.test(part) ? (
      <bdi key={idx} dir="ltr">
        {part}
      </bdi>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export default function OpportunitiesPage() {
  const { language, dir } = useLanguage();

  // Tracker state
  const [trackCode, setTrackCode] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackResult, setTrackResult] =
    useState<ApplicationStatusResult | null>(null);

  // Feed state
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>(SEED_OPPORTUNITIES);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [activeCategory, setActiveCategory] = useState<
    "all" | OpportunityCategory
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchOpportunities() {
      if (!isSupabaseConfigured || !supabase) {
        setLoadingFeed(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("opportunities")
          .select("*")
          .eq("status", "published")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0 && active) {
          setOpportunities(data as Opportunity[]);
        }
      } catch {
        // Keep seed fallback on error
      } finally {
        if (active) setLoadingFeed(false);
      }
    }
    fetchOpportunities();
    return () => {
      active = false;
    };
  }, []);

  const handleTrackSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trackCode.trim() || !trackPhone.trim()) {
      setTrackError(
        language === "fa"
          ? "لطفاً کد پیگیری و شماره تماس ثبت‌شده را وارد کنید."
          : "Please enter both your tracking code and phone number."
      );
      return;
    }

    setTrackingLoading(true);
    setTrackError("");
    setTrackResult(null);

    try {
      if (!isSupabaseConfigured || !supabase) {
        setTrackError(
          language === "fa"
            ? "سیستم پیگیری آنلاین پس از اتصال دیتابیس فعال می‌شود. برای استعلام فوری در واتساپ پیام دهید."
            : "Live tracking activates once Supabase keys are connected. Message us on WhatsApp for an instant status check."
        );
        return;
      }

      const { data, error } = await supabase.rpc("track_nexo_application", {
        p_tracking_code: trackCode.trim().toUpperCase(),
        p_phone: trackPhone.trim(),
      });

      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) {
        setTrackError(
          language === "fa"
            ? "درخواستی با این کد پیگیری و شماره تماس یافت نشد."
            : "No application found matching that tracking code and phone number."
        );
        return;
      }
      setTrackResult(row as ApplicationStatusResult);
    } catch {
      setTrackError(
        language === "fa"
          ? "خطا در بررسی وضعیت. لطفاً دوباره تلاش کنید."
          : "Unable to check status right now. Please try again."
      );
    } finally {
      setTrackingLoading(false);
    }
  };

  const categoryCounts = useMemo(() => {
    return {
      all: opportunities.length,
      scholarship: opportunities.filter((o) => o.category === "scholarship").length,
      admission: opportunities.filter((o) => o.category === "admission").length,
      job: opportunities.filter((o) => o.category === "job").length,
    };
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (activeCategory !== "all" && opp.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        opp.title_fa.toLowerCase().includes(q) ||
        opp.title_en.toLowerCase().includes(q) ||
        opp.country_fa.toLowerCase().includes(q) ||
        opp.country_en.toLowerCase().includes(q) ||
        opp.summary_fa.toLowerCase().includes(q) ||
        opp.summary_en.toLowerCase().includes(q)
      );
    });
  }, [opportunities, activeCategory, searchQuery]);

  const fundingLabels: Record<FundingType, { fa: string; en: string }> = {
    fully_funded: { fa: "فول فاند", en: "Fully Funded" },
    partial: { fa: "کمک‌هزینه جزئی", en: "Partial Funding" },
    tuition_discount: { fa: "تخفیف شهریه", en: "Tuition Grant" },
    self_funded: { fa: "شهریه دولتی", en: "Public Tuition" },
    paid: { fa: "دارای معاش", en: "Paid" },
  };

  const stageOrder = [
    "received",
    "reviewing",
    "submitted",
    "interview",
    "approved",
  ] as const;

  const stageLabels: Record<string, { fa: string; en: string }> = {
    received: { fa: "دریافت شد", en: "Received" },
    reviewing: { fa: "بررسی اسناد", en: "Reviewing" },
    submitted: { fa: "ثبت‌نام پورتال", en: "Submitted" },
    interview: { fa: "مصاحبه", en: "Interview" },
    approved: { fa: "تأیید / پذیرش", en: "Approved" },
    rejected: { fa: "رد شده", en: "Rejected" },
  };

  const normalizeStatusKey = (raw?: string | null): string => {
    const s = (raw || "received").toLowerCase().trim();
    if (s === "document_review") return "reviewing";
    if (s === "final_decision") return "approved";
    return s;
  };

  const filterTabs: {
    key: "all" | OpportunityCategory;
    fa: string;
    en: string;
    count: number;
  }[] = [
    { key: "all", fa: "همه", en: "All", count: categoryCounts.all },
    {
      key: "scholarship",
      fa: "بورسیه‌ها",
      en: "Scholarships",
      count: categoryCounts.scholarship,
    },
    {
      key: "admission",
      fa: "پذیرش دانشگاه",
      en: "Admissions",
      count: categoryCounts.admission,
    },
    {
      key: "job",
      fa: "کار و کارآموزی",
      en: "Jobs & Internships",
      count: categoryCounts.job,
    },
  ];

  const formatDeadline = (opp: Opportunity) => {
    if (opp.is_rolling || !opp.deadline) {
      return language === "fa" ? "پذیرش باز (مداوم)" : "Rolling Admission";
    }
    if (opp.deadline === "2027-02-20") {
      return language === "fa"
        ? "مهلت ثبت‌نام: ۲۰ فبروری ۲۰۲۷"
        : "Deadline: Feb 20, 2027";
    }
    const dt = new Date(opp.deadline);
    if (Number.isNaN(dt.getTime())) return opp.deadline;
    return language === "fa"
      ? `مهلت ثبت‌نام: ${dt.toLocaleDateString("fa-AF", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}`
      : `Deadline: ${dt.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}`;
  };

  return (
    <div className="pt-10 sm:pt-14 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen overflow-x-hidden">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        {/* Editorial Split Hero + Compact Desk Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12 md:mb-14">
          <div className="lg:col-span-7 text-start">
            <p className="text-xs font-semibold text-gold mb-3">
              {language === "fa"
                ? "مرکز فرصت‌ها و پیگیری پرونده نکسو"
                : "NEXO Admissions & Opportunities Desk"}
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">
              {language === "fa"
                ? "بورسیه‌ها، پذیرش ترکیه و فرصت‌های شغلی"
                : "Scholarships, Turkey Admissions & Careers"}
            </h1>
            <p className="text-white/65 text-base md:text-lg max-w-2xl">
              {language === "fa"
                ? "فرصت‌های تاییدشده را با جزئیات کامل بررسی کنید، درخواست رسمی ثبت نمایید و مراحل پرونده خود را به صورت زنده پیگیری کنید."
                : "Review verified programs with transparent requirements, file your dossier online, and track every stage in real time."}
            </p>
          </div>

          {/* Compact NEXO Desk Application Tracker */}
          <div className="lg:col-span-5 w-full">
            <div className="rounded-xl border border-white/[0.1] border-t-2 border-t-gold bg-navy-800/95 p-5 sm:p-6 shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {language === "fa"
                    ? "پیگیری وضعیت پرونده"
                    : "NEXO Desk Application Tracker"}
                </h2>
                <span className="text-[11px] text-white/50">
                  {language === "fa" ? "نمونه: NX-48291" : "e.g. NX-48291"}
                </span>
              </div>

              <form onSubmit={handleTrackSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    dir={trackCode ? "ltr" : dir}
                    value={trackCode}
                    onChange={(e) => setTrackCode(e.target.value)}
                    placeholder={
                      language === "fa" ? "کد پیگیری (NX-48291)" : "Tracking Code"
                    }
                    className="min-h-[44px] h-11 bg-navy-900 border border-white/15 rounded-lg px-3 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors tabular-nums"
                  />
                  <input
                    type="tel"
                    dir={trackPhone ? "ltr" : dir}
                    value={trackPhone}
                    onChange={(e) => setTrackPhone(e.target.value)}
                    placeholder={
                      language === "fa" ? "شماره تماس" : "Phone Number"
                    }
                    className="min-h-[44px] h-11 bg-navy-900 border border-white/15 rounded-lg px-3 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackingLoading}
                  className="w-full min-h-[44px] h-11 rounded-lg bg-gold text-navy-900 font-bold text-sm hover:bg-gold-400 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {trackingLoading && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  <span>
                    {language === "fa" ? "بررسی وضعیت" : "Track Status"}
                  </span>
                </button>
              </form>

              {trackError && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2.5"
                >
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackResult && (() => {
                const activeKey = normalizeStatusKey(
                  trackResult.status || trackResult.stage
                );
                const isRejected = activeKey === "rejected";
                const activeIdx = stageOrder.indexOf(
                  activeKey as (typeof stageOrder)[number]
                );
                const advisorNote =
                  language === "fa"
                    ? trackResult.advisor_notes_fa ||
                      trackResult.admin_note_fa ||
                      trackResult.advisor_notes_en ||
                      trackResult.admin_note_en
                    : trackResult.advisor_notes_en ||
                      trackResult.admin_note_en ||
                      trackResult.advisor_notes_fa ||
                      trackResult.admin_note_fa;

                return (
                  <div className="mt-4 pt-4 border-t border-white/[0.08] space-y-3">
                    <div className="text-start flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-white/55">
                          {trackResult.full_name} •{" "}
                          <bdi dir="ltr" className="font-mono text-gold">
                            {trackResult.tracking_code}
                          </bdi>
                        </p>
                        <p className="text-sm font-bold text-white mt-0.5">
                          {(language === "fa"
                            ? trackResult.opportunity_title_fa
                            : trackResult.opportunity_title_en) ||
                            trackResult.opportunity_title ||
                            ""}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${
                          isRejected
                            ? "border-red-400/40 bg-red-500/10 text-red-300"
                            : "border-[#EAB308] bg-[#EAB308]/15 text-[#EAB308]"
                        }`}
                      >
                        {stageLabels[activeKey]?.[language] || activeKey}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {stageOrder.map((st, idx) => {
                        const done = !isRejected && activeIdx >= idx;
                        return (
                          <div
                            key={st}
                            className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                              done
                                ? "border-[#EAB308] bg-[#EAB308]/15 text-[#EAB308]"
                                : "bg-navy-900/70 border-white/[0.08] text-white/45"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2
                                size={13}
                                className="text-[#EAB308] shrink-0"
                              />
                            ) : (
                              <Clock size={13} className="shrink-0" />
                            )}
                            <span className="font-semibold truncate">
                              {stageLabels[st][language]}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {advisorNote && (
                      <div className="p-3 rounded-lg bg-navy-900 border border-white/[0.08] text-xs text-white/85 text-start leading-relaxed">
                        <span className="font-bold text-[#EAB308]">
                          {language === "fa" ? "یادداشت مشاور: " : "Advisor Note: "}
                        </span>
                        {advisorNote}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Clean Editorial Tab Underline Bar + Search */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4 mb-8 border-b border-white/[0.08]">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {filterTabs.map((tab) => {
              const isActive = activeCategory === tab.key;
              const countLabel =
                language === "fa" ? toPersianDigits(tab.count) : tab.count;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`relative pb-3.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? "text-gold"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <span>
                    {tab[language]} ({countLabel})
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="opp-tab-underline"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 pb-2.5">
            <Search
              size={15}
              className="absolute top-[11px] start-3 text-white/45 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === "fa"
                  ? "جستجوی کشور یا عنوان..."
                  : "Search country or title..."
              }
              className="w-full min-h-[44px] h-11 bg-navy-800 border border-white/10 rounded-lg ps-9 pe-3 text-base sm:text-sm text-white text-start outline-none focus:border-gold transition-colors"
            />
          </div>
        </div>

        {/* Structured Dossier Opportunity Cards */}
        {loadingFeed ? (
          <div className="py-16 text-center text-white/60 text-sm">
            {language === "fa"
              ? "در حال بارگذاری فرصت‌ها..."
              : "Loading opportunities..."}
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-navy-800/60 p-12 text-center text-white/60 text-sm">
            {language === "fa"
              ? "فرصتی با این مشخصات یافت نشد."
              : "No opportunities match your filter."}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredOpportunities.map((opp) => {
              const isExpanded = expandedId === opp.id;
              const titleText =
                language === "fa" ? opp.title_fa : opp.title_en;
              const sourceLabel =
                language === "fa"
                  ? opp.source_label_fa || "بخش مشاوره نکسو"
                  : opp.source_label_en || "NEXO Desk";

              return (
                <motion.div
                  key={opp.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                    opp.is_featured
                      ? "bg-navy-800/95 border-gold/35"
                      : "bg-navy-800/70 border-white/[0.08]"
                  }`}
                >
                  {opp.image_url && (
                    <div className="relative aspect-[16/6] w-full bg-navy-900 border-b border-white/[0.08]">
                      <Image
                        src={opp.image_url}
                        alt={titleText}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between text-start">
                    <div>
                      {/* Top Metadata Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/[0.07] text-xs">
                        <div className="flex flex-wrap items-center gap-3 text-white/75">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <MapPin size={13} className="text-gold" />
                            {language === "fa" ? opp.country_fa : opp.country_en}
                          </span>
                          <span className="text-white/25">•</span>
                          <span className="inline-flex items-center gap-1 text-white/60">
                            <Building2 size={13} className="text-gold/80" />
                            {sourceLabel}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-gold font-medium">
                          <Calendar size={13} />
                          <span>{formatDeadline(opp)}</span>
                        </span>
                      </div>

                      {/* Headline + Summary */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                          {renderTitleWithBdi(titleText, language === "fa")}
                        </h2>
                        <span className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-gold/15 border border-gold/30 text-gold">
                          {fundingLabels[opp.funding_type][language]}
                        </span>
                      </div>

                      <p className="text-white/65 text-sm leading-relaxed mb-5">
                        {language === "fa" ? opp.summary_fa : opp.summary_en}
                      </p>

                      {/* Structured Highlights Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/[0.08] rounded-lg overflow-hidden divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-white/[0.08] bg-navy-900/70 mb-5">
                        <div className="p-3">
                          <span className="block text-[11px] text-white/45 mb-0.5">
                            {language === "fa" ? "پوشش" : "Coverage"}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {language === "fa"
                              ? opp.coverage_fa || fundingLabels[opp.funding_type].fa
                              : opp.coverage_en || fundingLabels[opp.funding_type].en}
                          </span>
                        </div>
                        <div className="p-3">
                          <span className="block text-[11px] text-white/45 mb-0.5">
                            {language === "fa" ? "مقطع" : "Degree"}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {language === "fa"
                              ? opp.degree_fa || "همه مقاطع"
                              : opp.degree_en || "All Levels"}
                          </span>
                        </div>
                        <div className="p-3">
                          <span className="block text-[11px] text-white/45 mb-0.5">
                            {language === "fa" ? "هزینه مشاوره" : "Advisory Fee"}
                          </span>
                          <span className="text-xs font-semibold text-gold">
                            {language === "fa"
                              ? opp.advisory_fee_fa || "بررسی اولیه رایگان"
                              : opp.advisory_fee_en || "Free Initial Review"}
                          </span>
                        </div>
                      </div>

                      {/* Expandable Details & Requirements Accordion */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mb-5 p-4 rounded-lg bg-navy-900 border border-white/[0.08] text-xs sm:text-sm text-white/75 leading-relaxed">
                              {language === "fa" ? opp.details_fa : opp.details_en}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Action Row */}
                    <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : opp.id)
                        }
                        className="h-11 inline-flex items-center gap-1.5 px-4 rounded-lg border border-white/15 bg-navy-900 text-white/85 hover:border-gold/50 hover:text-gold text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                      >
                        <span>
                          {language === "fa"
                            ? "جزئیات و مدارک لازم"
                            : "Details & Requirements"}
                        </span>
                        <ChevronDown
                          size={15}
                          className={`transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedOpp(opp)}
                        className="h-11 inline-flex items-center gap-2 px-5 rounded-lg bg-gold text-navy-900 hover:bg-gold-400 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                      >
                        <span>
                          {language === "fa" ? "درخواست ثبت‌نام" : "Apply Now"}
                        </span>
                        {dir === "rtl" ? (
                          <ArrowUpLeft size={16} />
                        ) : (
                          <ArrowUpRight size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Executive Application Modal */}
      <ApplyModal
        opportunity={selectedOpp}
        onClose={() => setSelectedOpp(null)}
      />
    </div>
  );
}
