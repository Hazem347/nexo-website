"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  MessageCircle,
  Upload,
  AlertCircle,
  Loader2,
  MapPin,
  Calendar,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Opportunity, supabase, isSupabaseConfigured } from "@/lib/supabase";

interface ApplyModalProps {
  opportunity: Opportunity | null;
  onClose: () => void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";
const isCloudinaryConfigured = Boolean(
  cloudName &&
    uploadPreset &&
    cloudName !== "mock-cloud-name" &&
    !cloudName.includes("mock-") &&
    !uploadPreset.includes("mock-")
);

export default function ApplyModal({ opportunity, onClose }: ApplyModalProps) {
  const { language, dir } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [educationLevel, setEducationLevel] = useState("bachelor");
  const [gpa, setGpa] = useState("");
  const [notes, setNotes] = useState("");
  const [docUrl, setDocUrl] = useState<string | null>(null);
  const [docName, setDocName] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [submittedAt, setSubmittedAt] = useState<string>("");
  const [copied, setCopied] = useState(false);

  if (!opportunity) return null;

  const oppTitle = language === "fa" ? opportunity.title_fa : opportunity.title_en;
  const oppCountry =
    language === "fa" ? opportunity.country_fa : opportunity.country_en;
  const oppFee =
    language === "fa"
      ? opportunity.advisory_fee_fa || "بررسی اولیه رایگان"
      : opportunity.advisory_fee_en || "Free Initial Review";

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocName(file.name);
    if (!isCloudinaryConfigured) {
      setDocUrl(null);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: formData }
      );
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setDocUrl(data.secure_url || null);
    } catch {
      // Never block application submission if document upload fails
      setDocUrl(null);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !fatherName.trim() || !phone.trim()) {
      setError(
        language === "fa"
          ? "لطفاً نام و تخلص، نام پدر و شماره واتساپ را وارد کنید."
          : "Please fill in your full name, father's name, and WhatsApp/phone number."
      );
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      let generatedCode = `NX-${Math.floor(10000 + Math.random() * 90000)}`;

      if (isSupabaseConfigured && supabase) {
        // Attempt optional RPC tracking code generator without blocking
        try {
          const { data: rpcCode, error: rpcErr } = await supabase.rpc(
            "generate_nexo_tracking_code"
          );
          if (!rpcErr && typeof rpcCode === "string" && rpcCode.trim()) {
            generatedCode = rpcCode.trim();
          }
        } catch {
          // Fallback to client-side NX-XXXXX
        }

        const safeOppId = UUID_REGEX.test(opportunity.id)
          ? opportunity.id
          : null;

        const rawPayload: Record<string, string | null | undefined> = {
          tracking_code: generatedCode,
          opportunity_id: safeOppId,
          opportunity_title:
            opportunity.title_en || opportunity.title_fa || "General Application",
          full_name: fullName.trim(),
          father_name: fatherName.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          education_level: educationLevel,
          gpa: gpa.trim() || null,
          notes: notes.trim() || null,
          document_url: docUrl,
          status: "received",
        };

        const payload = Object.fromEntries(
          Object.entries(rawPayload).filter(([, v]) => v !== undefined)
        );

        // Insert WITHOUT .select() because anonymous users do not have SELECT RLS on applications
        const { error: insertError } = await supabase
          .from("applications")
          .insert([payload]);

        if (insertError) {
          console.warn("Application insert failed:", insertError);
          throw insertError;
        }
      }

      setSubmittedAt(
        new Date().toLocaleDateString(language === "fa" ? "fa-AF" : "en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      );
      setTrackingCode(generatedCode);
    } catch (err) {
      console.warn("Application submission error:", err);
      const detail =
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message || "")
          : "";
      setError(
        detail
          ? `${
              language === "fa"
                ? "خطا در ثبت درخواست: "
                : "Submission error: "
            }${detail}`
          : language === "fa"
          ? "خطا در ثبت درخواست. لطفاً دوباره تلاش کنید یا مستقیماً در واتساپ پیام دهید."
          : "Could not submit application. Please try again or contact us directly on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!trackingCode) return;
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const whatsappText =
    language === "fa"
      ? `سلام تیم NEXO،\nدرخواست خود را ثبت کردم.\nکد پیگیری: ${trackingCode}\nنام: ${fullName}\nفرصت انتخابی: ${oppTitle}\nمی‌خواهم اسناد خود را ارسال کنم.`
      : `Hello NEXO Team,\nI have submitted my application.\nTracking Code: ${trackingCode}\nName: ${fullName}\nOpportunity: ${oppTitle}\nI would like to send my supporting documents.`;

  const whatsappUrl = `https://wa.me/923290335528?text=${encodeURIComponent(
    whatsappText
  )}`;

  if (!mounted || !opportunity) return null;

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 sm:p-6 md:p-10 bg-[#030712]/85 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.22 }}
          dir={dir}
          className="relative w-full max-h-[88dvh] rounded-2xl sm:max-w-2xl border border-white/[0.12] border-t-2 border-t-gold bg-navy-800 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Sticky Top Executive Context Header */}
          <div className="px-5 sm:px-7 pt-5 pb-4 border-b border-white/[0.08] bg-navy-900/90 flex items-start justify-between gap-4 shrink-0">
            <div className="space-y-1.5 text-start min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-gold">
                  {language === "fa"
                    ? "پرونده جدید • مشاوره نکسو"
                    : "New Dossier • NEXO Advisory"}
                </span>
                <span className="text-white/30">•</span>
                <span className="inline-flex items-center gap-1 text-white/70">
                  <MapPin size={12} className="text-gold" />
                  {oppCountry}
                </span>
                <span className="text-white/30">•</span>
                <span className="inline-flex items-center gap-1 text-white/70">
                  <Calendar size={12} className="text-gold" />
                  {oppFee}
                </span>
              </div>
              <h2
                id="apply-modal-title"
                className="text-base sm:text-xl font-bold text-white leading-snug"
              >
                {oppTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg border border-white/15 bg-navy-800 text-white/70 hover:text-gold hover:border-gold/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {!trackingCode ? (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col flex-1 min-h-0"
              noValidate
            >
              {/* Scrollable Body */}
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin p-5 sm:p-7 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-fullname"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa" ? "نام و تخلص *" : "Full Name *"}
                    </label>
                    <input
                      id="apply-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors"
                      placeholder={
                        language === "fa"
                          ? "مثلاً: احمد رحیمی"
                          : "e.g. Ahmad Rahimi"
                      }
                    />
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-father"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa" ? "نام پدر *" : "Father's Name *"}
                    </label>
                    <input
                      id="apply-father"
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors"
                      placeholder={
                        language === "fa"
                          ? "مثلاً: محمد کریم"
                          : "e.g. Mohammad Karim"
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-phone"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa"
                        ? "شماره واتساپ / تماس *"
                        : "WhatsApp / Phone Number *"}
                    </label>
                    <input
                      id="apply-phone"
                      type="tel"
                      dir={phone ? "ltr" : dir}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors tabular-nums"
                      placeholder={
                        language === "fa"
                          ? "مثلاً: 0700123456 یا +92300..."
                          : "+93 7X XXX XXXX / +92 3XX..."
                      }
                    />
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-email"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa" ? "ایمیل (اختیاری)" : "Email (Optional)"}
                    </label>
                    <input
                      id="apply-email"
                      type="email"
                      dir={email ? "ltr" : dir}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-edu"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa" ? "مقطع تحصیلی" : "Education Level"}
                    </label>
                    <select
                      id="apply-edu"
                      value={educationLevel}
                      onChange={(e) => setEducationLevel(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors"
                    >
                      <option value="high_school">
                        {language === "fa"
                          ? "فارغ صنف دوازدهم / لیسه"
                          : "High School / 12th Grade"}
                      </option>
                      <option value="bachelor">
                        {language === "fa" ? "لیسانس" : "Bachelor's Degree"}
                      </option>
                      <option value="master">
                        {language === "fa" ? "ماستری" : "Master's Degree"}
                      </option>
                      <option value="phd">
                        {language === "fa" ? "دوکتورا" : "PhD / Doctorate"}
                      </option>
                    </select>
                  </div>
                  <div className="space-y-1.5 text-start">
                    <label
                      htmlFor="apply-gpa"
                      className="block text-xs sm:text-sm text-white/75"
                    >
                      {language === "fa" ? "فیصدی یا معدل" : "GPA / Percentage Score"}
                    </label>
                    <input
                      id="apply-gpa"
                      type="text"
                      value={gpa}
                      onChange={(e) => setGpa(e.target.value)}
                      className="w-full min-h-[44px] bg-navy-900 border border-white/10 rounded-lg px-3.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold transition-colors"
                      placeholder={
                        language === "fa"
                          ? "مثلاً: ۸۸٪ یا ۳.۶"
                          : "e.g. 88% or 3.6/4.0"
                      }
                    />
                  </div>
                </div>

                {isCloudinaryConfigured && (
                  <div className="space-y-1.5 text-start">
                    <label className="block text-xs sm:text-sm text-white/75">
                      {language === "fa"
                        ? "آپلود اسناد (اختیاری — می‌توانید بعداً از طریق واتساپ ارسال کنید)"
                        : "Upload Documents (Optional — you can also send them later via WhatsApp)"}
                    </label>
                    <label className="flex items-center justify-between gap-3 px-4 py-3 min-h-[44px] rounded-lg border border-dashed border-white/20 bg-navy-900/80 hover:border-gold/50 cursor-pointer transition-colors">
                      <span className="text-xs sm:text-sm text-white/70 truncate">
                        {uploading
                          ? language === "fa"
                            ? "در حال آپلود..."
                            : "Uploading..."
                          : docName ||
                            (language === "fa"
                              ? "انتخاب فایل PDF یا تصویر (اختیاری)"
                              : "Select PDF or image file (optional)")}
                      </span>
                      <Upload size={16} className="text-gold shrink-0" />
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                <div className="space-y-1.5 text-start">
                  <label
                    htmlFor="apply-notes"
                    className="block text-xs sm:text-sm text-white/75"
                  >
                    {language === "fa"
                      ? "توضیحات یا رشته مورد نظر"
                      : "Preferred Major / Notes"}
                  </label>
                  <textarea
                    id="apply-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-navy-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-white text-base sm:text-sm text-start outline-none focus:border-gold resize-none transition-colors"
                    placeholder={
                      language === "fa"
                        ? "رشته مورد علاقه، شهر یا هر توضیح اضافی..."
                        : "Preferred major, city, or any additional context..."
                    }
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 text-xs sm:text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <p className="text-[11px] text-white/45 leading-relaxed text-start">
                  {language === "fa"
                    ? "تیم نکسو خدمات مشاوره، آماده‌سازی اسناد و ثبت‌نام شفاف را ارائه می‌دهد؛ تصمیم نهایی پذیرش و ویزه بر عهده دانشگاه و سفارت مربوطه است."
                    : "NEXO provides transparent advisory and application filing; final admission and visa decisions remain solely with the respective institution and embassy."}
                </p>
              </div>

              {/* Sticky Submit Footer */}
              <div className="px-5 sm:px-7 py-4 border-t border-white/[0.08] bg-navy-900/90 shrink-0">
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="w-full min-h-[48px] h-12 bg-gold text-navy-900 font-bold text-sm sm:text-base rounded-lg px-6 flex items-center justify-center gap-2 hover:bg-gold-400 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 size={18} className="animate-spin" />}
                  <span>
                    {language === "fa"
                      ? "ثبت درخواست و دریافت کد پیگیری"
                      : "Submit Application"}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            /* Instant Receipt & Tracking Card */
            <div
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin p-5 sm:p-7 space-y-6"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-gold/15 border border-gold/40 text-gold flex items-center justify-center shrink-0">
                  <CheckCircle2 size={22} />
                </div>
                <div className="text-start">
                  <h3 className="text-lg sm:text-xl font-bold text-white">
                    {language === "fa"
                      ? "رسید ثبت درخواست نکسو"
                      : "NEXO Application Receipt"}
                  </h3>
                  <p className="text-white/60 text-xs sm:text-sm mt-0.5">
                    {language === "fa"
                      ? "کد پیگیری زیر را برای بررسی وضعیت پرونده خود ذخیره کنید."
                      : "Save your tracking code below to check your dossier progress anytime."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gold/35 bg-navy-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                  <div>
                    <p className="text-[11px] text-white/50">
                      {language === "fa" ? "کد پیگیری پرونده" : "Tracking Code"}
                    </p>
                    <span
                      dir="ltr"
                      className="text-2xl font-extrabold font-mono text-gold tabular-nums"
                    >
                      {trackingCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/15 bg-navy-800 text-white/85 hover:text-gold hover:border-gold/50 text-xs font-medium transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-gold" />
                        <span>{language === "fa" ? "کپی شد" : "Copied"}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>{language === "fa" ? "کپی کد" : "Copy Code"}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs text-start">
                  <div>
                    <span className="text-white/45 block">
                      {language === "fa" ? "متقاضی" : "Applicant"}
                    </span>
                    <span className="text-white font-medium">{fullName}</span>
                  </div>
                  <div>
                    <span className="text-white/45 block">
                      {language === "fa" ? "تاریخ ثبت" : "Submitted"}
                    </span>
                    <span className="text-white font-medium">{submittedAt}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-gold text-navy-900 font-bold text-sm hover:bg-gold-400 transition-colors"
                >
                  <MessageCircle size={18} />
                  <span>
                    {language === "fa"
                      ? "ارسال اسناد در واتساپ"
                      : "Send Documents via WhatsApp"}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] px-6 rounded-lg border border-white/15 bg-navy-900 text-white font-semibold text-sm hover:border-white/30 transition-colors cursor-pointer"
                >
                  {language === "fa" ? "بستن" : "Done"}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
