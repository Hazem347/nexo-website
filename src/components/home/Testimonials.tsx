"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
  Plus,
  X,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  ClientPerspectiveRow,
  supabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";

interface DisplayTestimonial {
  id: string;
  name: string;
  role: string;
  service: string;
  rating: number;
  text: string;
}

const SERVICE_CATEGORIES = [
  { value: "web", fa: "مهندسی وب و سیستم‌ها", en: "Web Engineering" },
  { value: "ai", fa: "اتوماسیون و هوش مصنوعی", en: "AI Automation" },
  { value: "branding", fa: "برندینگ و هویت بصری", en: "Branding" },
  { value: "admissions", fa: "پذیرش تحصیلی ترکیه", en: "Admissions" },
  { value: "general", fa: "مشاوره عمومی", en: "General" },
];

export default function Testimonials() {
  const { language, dir } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);
  const [dbPerspectives, setDbPerspectives] = useState<ClientPerspectiveRow[]>(
    []
  );

  // Submission Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [roleCompany, setRoleCompany] = useState("");
  const [serviceCat, setServiceCat] = useState("web");
  const [rating, setRating] = useState(5);
  const [experience, setExperience] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadApproved() {
      if (!isSupabaseConfigured || !supabase) return;
      try {
        const { data, error: err } = await supabase
          .from("client_perspectives")
          .select("*")
          .eq("status", "approved")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false });
        if (!err && data && data.length > 0 && active) {
          setDbPerspectives(data as ClientPerspectiveRow[]);
        }
      } catch {
        // Fallback to static testimonials
      }
    }
    void loadApproved();
    return () => {
      active = false;
    };
  }, []);

  const fallbackTestimonials: DisplayTestimonial[] =
    language === "fa"
      ? [
          {
            id: "static-1",
            name: "احمد رحیمی",
            role: "مدیرعامل شرکت تجارتی آریانا",
            service: "مهندسی وب و سیستم‌ها",
            rating: 5,
            text: "تیم نکسو ساختار دیجیتال و سیستم فروش ما را از اساس مهندسی کرد. سرعت کار، دقت در جزئیات و پشتیبانی تخنیکی آن‌ها بسیار قابل اعتماد است.",
          },
          {
            id: "static-2",
            name: "سارا حسینی",
            role: "بنیان‌گذار پلتفرم آموزشی",
            service: "مهندسی وب و سیستم‌ها",
            rating: 5,
            text: "اپلیکیشنی که نکسو برای ما طراحی کرد تجربه کاربری بسیار روانی دارد و باعث شد مدیریت امور محصلین ما کاملاً منظم شود.",
          },
          {
            id: "static-3",
            name: "محمد کریمی",
            role: "مدیر بازاریابی",
            service: "برندینگ و هویت بصری",
            rating: 5,
            text: "هویت بصری و وب‌سایت جدیدی که نکسو اجرا کرد جایگاه برند ما را در بازار به شکل محسوسی ارتقا داد.",
          },
        ]
      : [
          {
            id: "static-1",
            name: "Ahmad Rahimi",
            role: "CEO, Ariana Trading Corp",
            service: "Web Engineering",
            rating: 5,
            text: "NEXO re-engineered our digital storefront and internal sales workflow. Their execution speed, attention to detail, and ongoing support are dependable.",
          },
          {
            id: "static-2",
            name: "Sara Hosseini",
            role: "Founder, EduPlatform",
            service: "Web Engineering",
            rating: 5,
            text: "The mobile application NEXO built for us delivered a clean, reliable experience for our students and streamlined our academic administration.",
          },
          {
            id: "static-3",
            name: "Mohammad Karimi",
            role: "Marketing Director",
            service: "Branding",
            rating: 5,
            text: "NEXO's visual identity and web platform elevated how clients perceive our brand from the very first visit.",
          },
        ];

  const testimonials: DisplayTestimonial[] =
    dbPerspectives.length > 0
      ? dbPerspectives.map((p) => ({
          id: p.id,
          name: p.full_name,
          role:
            (language === "fa"
              ? p.role_or_company_fa || p.role_or_company_en
              : p.role_or_company_en || p.role_or_company_fa) ||
            p.role_company ||
            (language === "fa" ? "مشتری نکسو" : "NEXO Client"),
          service: p.service_tag || p.service_category || "web",
          rating: p.rating || 5,
          text:
            language === "fa"
              ? p.quote_fa || p.quote_en || ""
              : p.quote_en || p.quote_fa || "",
        }))
      : fallbackTestimonials;

  const safeIndex = currentIndex % testimonials.length;
  const activeItem = testimonials[safeIndex];

  const next = () =>
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () =>
    setCurrentIndex(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );

  const openModal = () => {
    setFullName("");
    setRoleCompany("");
    setServiceCat("web");
    setRating(5);
    setExperience("");
    setSubmitted(false);
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !experience.trim()) {
      setError(
        language === "fa"
          ? "لطفاً نام خود و متن دیدگاه را وارد کنید."
          : "Please enter your name and your experience."
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const payload = {
          full_name: fullName.trim(),
          role_or_company_fa: language === "fa" ? roleCompany.trim() : "",
          role_or_company_en: language === "en" ? roleCompany.trim() : "",
          service_tag: serviceCat,
          rating,
          quote_fa: language === "fa" ? experience.trim() : "",
          quote_en: language === "en" ? experience.trim() : "",
          status: "pending",
        };
        const { error: insertErr } = await supabase
          .from("client_perspectives")
          .insert([payload]);
        if (insertErr) {
          console.warn("Client perspective insert failed:", insertErr);
          throw insertErr;
        }
      }
      setSubmitted(true);
    } catch (err) {
      console.warn("Client perspective insert failed:", err);
      const detail =
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message || "")
          : "";
      setError(
        detail
          ? `${
              language === "fa"
                ? "خطا در ارسال دیدگاه: "
                : "Submission error: "
            }${detail}`
          : language === "fa"
          ? "خطا در ارسال دیدگاه. لطفاً دوباره تلاش کنید."
          : "Unable to submit right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-navy-900 relative z-10 border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
            {language === "fa" ? "دیدگاه مشتریان ما" : "Client Perspectives"}
          </h2>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <div className="rounded-2xl border border-white/[0.08] bg-navy-800/75 px-6 sm:px-14 py-10 sm:py-14 relative">
            <div className="min-h-[210px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center text-center"
                >
                  <Quote className="text-gold w-8 h-8 opacity-60 mb-4" />
                  <div className="flex items-center gap-1 mb-4 text-gold">
                    {Array.from({ length: activeItem.rating }).map((_, idx) => (
                      <Star key={idx} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-base sm:text-xl md:text-2xl font-medium leading-relaxed text-white/90 mb-6 max-w-2xl">
                    &ldquo;{activeItem.text}&rdquo;
                  </p>
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-gold">
                      {activeItem.name}
                    </h4>
                    <p className="text-white/55 text-sm">{activeItem.role}</p>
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
                      safeIndex === i
                        ? "bg-gold w-7"
                        : "bg-white/20 w-2 hover:bg-white/40"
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

          {/* Share Your Perspective Button */}
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gold/35 bg-navy-800/80 text-gold hover:bg-gold hover:text-navy-900 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus size={15} />
              <span>
                {language === "fa"
                  ? "ثبت دیدگاه شما"
                  : "Share Your Perspective"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Perspective Submission Modal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <div
                className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 sm:p-6 md:p-10 bg-[#030712]/85 backdrop-blur-md"
                role="dialog"
                aria-modal="true"
              >
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  dir={dir}
                  className="w-full max-h-[88dvh] rounded-2xl sm:max-w-lg border border-white/15 border-t-2 border-t-gold bg-navy-800 shadow-2xl relative flex flex-col overflow-hidden"
                >
              {/* Sticky Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-white/[0.08] bg-navy-900/90 flex items-start justify-between gap-3 shrink-0">
                <div className="text-start">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {language === "fa"
                      ? "ثبت دیدگاه و تجربه همکاری"
                      : "Share Your Perspective"}
                  </h3>
                  <p className="text-xs text-white/60 mt-0.5">
                    {language === "fa"
                      ? "دیدگاه شما پس از بررسی توسط تیم نکسو منتشر خواهد شد."
                      : "Your review will be published after quick verification by our team."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                  className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg border border-white/10 bg-navy-800 text-white/70 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {!submitted ? (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col flex-1 min-h-0"
                  noValidate
                >
                  <div
                    data-lenis-prevent
                    onWheel={(e) => e.stopPropagation()}
                    className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin p-5 sm:p-6 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-start">
                      <div className="space-y-1">
                        <label className="text-xs text-white/75">
                          {language === "fa" ? "نام و تخلص *" : "Full Name *"}
                        </label>
                        <input
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-xl px-3.5 text-base sm:text-sm text-white outline-none focus:border-gold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-white/75">
                          {language === "fa" ? "سمت / شرکت" : "Role / Company"}
                        </label>
                        <input
                          value={roleCompany}
                          onChange={(e) => setRoleCompany(e.target.value)}
                          className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-xl px-3.5 text-base sm:text-sm text-white outline-none focus:border-gold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-start">
                      <div className="space-y-1">
                        <label className="text-xs text-white/75">
                          {language === "fa" ? "بخش خدمات" : "Service Category"}
                        </label>
                        <select
                          value={serviceCat}
                          onChange={(e) => setServiceCat(e.target.value)}
                          className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-xl px-3.5 text-base sm:text-sm text-white outline-none focus:border-gold"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {language === "fa" ? c.fa : c.en}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-white/75">
                          {language === "fa" ? "امتیاز" : "Rating"}
                        </label>
                        <div className="min-h-[44px] px-3 rounded-xl bg-navy-900 border border-white/10 flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="text-gold p-1 cursor-pointer"
                              aria-label={`${star} stars`}
                            >
                              <Star
                                size={18}
                                fill={star <= rating ? "currentColor" : "none"}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-start">
                      <label className="text-xs text-white/75">
                        {language === "fa" ? "تجربه شما *" : "Your Experience *"}
                      </label>
                      <AutoResizeTextarea
                        required
                        className="text-base sm:text-sm"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder={
                          language === "fa"
                            ? "تجربه همکاری خود با تیم نکسو را بنویسید..."
                            : "Write about your experience working with NEXO..."
                        }
                      />
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3.5 py-2.5">
                        <AlertCircle size={15} className="shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}
                  </div>

                  {/* Sticky Submit Footer */}
                  <div className="px-5 sm:px-6 py-4 border-t border-white/[0.08] bg-navy-900/90 shrink-0">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[48px] h-12 rounded-xl bg-gold text-navy-900 font-bold text-sm hover:bg-gold-400 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {submitting && <Loader2 size={16} className="animate-spin" />}
                      <span>
                        {language === "fa" ? "ارسال دیدگاه" : "Submit Perspective"}
                      </span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-gold/15 border border-gold/40 text-gold flex items-center justify-center mx-auto">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    {language === "fa"
                      ? "دیدگاه شما دریافت شد"
                      : "Perspective Submitted"}
                  </h3>
                  <p className="text-sm text-white/70 leading-relaxed max-w-sm mx-auto">
                    {language === "fa"
                      ? "سپاسگزاریم! دیدگاه شما برای بررسی و تأیید به تیم نکسو ارسال شد و پس از تأیید منتشر خواهد شد."
                      : "Thank you! Your perspective has been submitted to the NEXO team for verification before publishing."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[44px] px-6 rounded-lg bg-gold text-navy-900 font-bold text-sm cursor-pointer"
                  >
                    {language === "fa" ? "بستن" : "Close"}
                  </button>
                </div>
              )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
