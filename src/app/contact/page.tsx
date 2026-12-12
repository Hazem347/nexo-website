"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Mail, MapPin, Send, AlertCircle, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteContent } from "@/context/SiteContentContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function ContactPage() {
  const { language, dir } = useLanguage();
  const { getContent } = useSiteContent();
  const whatsappDisplay = getContent(
    "contact_whatsapp",
    language,
    "+92 329 033 5528",
    "+92 329 033 5528"
  );
  const whatsappClean = whatsappDisplay.replace(/[^\d]/g, "") || "923290335528";
  const emailDisplay = getContent(
    "contact_email",
    language,
    "nexoservices.info@gmail.com",
    "nexoservices.info@gmail.com"
  );

  const [fullName, setFullName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState("website");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const serviceLabels: Record<string, { fa: string; en: string }> = {
    website: { fa: "وب‌سایت تجارتی / فروشگاه آنلاین", en: "Business Website / E-Commerce" },
    sarrafi: { fa: "سیستم صرافی (Sarrafi)", en: "Sarrafi Currency Exchange System" },
    pos: { fa: "سیستم POS و انبارداری", en: "Custom POS & Retail ERP" },
    app: { fa: "اپلیکیشن موبایل (iOS / Android)", en: "Mobile App (iOS / Android)" },
    lms: { fa: "سیستم آموزشی (LMS) / اتوماسیون واتساپ", en: "Education LMS / WhatsApp Automation" },
    turkey: { fa: "مشاوره پذیرش و بورسیه دانشگاه‌های ترکیه", en: "Turkey University Admission & Scholarship" },
    security: { fa: "ارزیابی امنیتی و بهینه‌سازی", en: "Security Audit & Optimization" },
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!fullName.trim() || !message.trim()) {
      setError(
        language === "fa"
          ? "لطفاً نام و توضیحات پیام خود را وارد کنید."
          : "Please enter your full name and project details."
      );
      return;
    }

    setError("");
    setSubmitting(true);

    const serviceLabel =
      serviceLabels[serviceNeeded]?.[language] ?? serviceNeeded;

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from("contact_messages").insert({
          full_name: fullName.trim(),
          business_type: businessType.trim() || null,
          service_needed: serviceNeeded,
          message: message.trim(),
        });
      } catch {
        // Proceed to WhatsApp even if background DB log fails
      }
    }

    setSubmitting(false);

    const text =
      language === "fa"
        ? `سلام تیم NEXO،\nنام: ${fullName.trim()}\nنوع کسب‌وکار: ${
            businessType.trim() || "مشخص نشده"
          }\nخدمت مورد نیاز: ${serviceLabel}\nپیام:\n${message.trim()}`
        : `Hello NEXO Team,\nName: ${fullName.trim()}\nBusiness Type: ${
            businessType.trim() || "Not specified"
          }\nService Needed: ${serviceLabel}\nMessage:\n${message.trim()}`;

    const waUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-white"
          >
            {language === "fa" ? "تماس با نکسو" : "Contact NEXO"}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-white/65 text-base md:text-lg"
          >
            {language === "fa"
              ? "آماده شروع پروژه نرم‌افزاری یا پیگیری پذیرش تحصیلی ترکیه هستید؟ مستقیماً در واتساپ با ما در ارتباط باشید."
              : "Ready to start a software build or Turkey university admission dossier? Reach us directly on WhatsApp."}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 max-w-6xl mx-auto">
          {/* Contact Info & WhatsApp */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/[0.08] bg-navy-800/80 p-6 sm:p-8 h-full flex flex-col justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold mb-6 text-white">
                  {language === "fa"
                    ? "ارتباط مستقیم (واتساپ)"
                    : "Direct Contact (WhatsApp)"}
                </h2>

                <div className="space-y-4 mb-10">
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-2xl bg-navy-900/90 hover:border-gold/60 border border-gold/30 transition-colors group"
                  >
                    <div className="w-12 h-12 rounded-full bg-gold text-navy-900 flex items-center justify-center shrink-0">
                      <MessageCircle size={22} />
                    </div>
                    <div>
                      <p className="font-bold text-base sm:text-lg text-gold">
                        {language === "fa" ? "واتساپ مستقیم نکسو" : "NEXO Direct WhatsApp"}
                      </p>
                      <p
                        dir="ltr"
                        className="text-white/75 text-sm font-mono tabular-nums"
                      >
                        {whatsappDisplay}
                      </p>
                    </div>
                  </a>
                </div>
              </div>

              <div className="space-y-5 pt-6 border-t border-white/[0.08]">
                <div className="flex items-center gap-3.5">
                  <Mail className="text-gold w-5 h-5 shrink-0" />
                  <a
                    href={`mailto:${emailDisplay}`}
                    className="text-white/80 hover:text-gold transition-colors text-sm sm:text-base break-all"
                  >
                    {emailDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-3.5">
                  <MapPin className="text-gold w-5 h-5 shrink-0" />
                  <span className="text-white/75 text-sm sm:text-base">
                    {language === "fa"
                      ? "خدمات دیجیتال منطقه‌ای و بین‌المللی"
                      : "Regional & International Digital Operations"}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form -> Supabase + Pre-filled WhatsApp */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl border border-white/[0.08] bg-navy-800/80 p-6 sm:p-8 md:p-10">
              <h2 className="text-xl sm:text-2xl font-bold mb-6 text-white">
                {language === "fa"
                  ? "ارسال جزئیات از طریق واتساپ"
                  : "Send Your Brief via WhatsApp"}
              </h2>

              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="block text-sm text-white/75 ms-1"
                    >
                      {language === "fa" ? "نام و نام خانوادگی *" : "Full Name *"}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-gold transition-colors text-sm"
                      placeholder={language === "fa" ? "مثلاً: احمد رحیمی" : "e.g. Ahmad Rahimi"}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-business"
                      className="block text-sm text-white/75 ms-1"
                    >
                      {language === "fa"
                        ? "نوع کسب‌وکار / رشته تحصیلی"
                        : "Business Type / Field"}
                    </label>
                    <input
                      id="contact-business"
                      type="text"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-gold transition-colors text-sm"
                      placeholder={
                        language === "fa"
                          ? "صرافی، فروشگاه، مکتب، متقاضی ترکیه..."
                          : "Sarrafi, Retail, School, Turkey Applicant..."
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-service"
                    className="block text-sm text-white/75 ms-1"
                  >
                    {language === "fa" ? "خدمت مورد نیاز" : "Service Needed"}
                  </label>
                  <select
                    id="contact-service"
                    value={serviceNeeded}
                    onChange={(e) => setServiceNeeded(e.target.value)}
                    className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-gold transition-colors text-sm"
                  >
                    {Object.entries(serviceLabels).map(([val, label]) => (
                      <option key={val} value={val}>
                        {label[language]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm text-white/75 ms-1"
                  >
                    {language === "fa" ? "پیام شما *" : "Your Message *"}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    className="w-full bg-navy-900 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-gold transition-colors resize-none text-sm"
                    placeholder={
                      language === "fa"
                        ? "توضیحات پروژه یا سوالات خود را بنویسید..."
                        : "Tell us about your project scope or admission goals..."
                    }
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gold text-navy-900 font-bold text-base rounded-xl px-6 py-4 flex items-center justify-center gap-2 hover:bg-gold-400 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} className={dir === "rtl" ? "rotate-180" : ""} />
                  )}
                  <span>
                    {language === "fa"
                      ? "ارسال در واتساپ"
                      : "Continue to WhatsApp"}
                  </span>
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
