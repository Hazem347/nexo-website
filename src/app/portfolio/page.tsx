"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ExternalLink, CheckCircle, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  supabase,
  isSupabaseConfigured,
  PortfolioProject,
} from "@/lib/supabase";

const ImageSlider = ({ images, title }: { images: string[]; title: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <>
      {images.map((img, i) => (
        <Image
          key={i}
          src={img}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className={`object-cover transition-all duration-700 ${
            i === currentIndex
              ? "opacity-95 group-hover/img:opacity-100 group-hover/img:scale-[1.03] z-10"
              : "opacity-0 z-0"
          }`}
        />
      ))}
    </>
  );
};

export default function PortfolioPage() {
  const { language, dir } = useLanguage();
  const [dynamicProjects, setDynamicProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    let active = true;
    async function loadPortfolio() {
      if (!isSupabaseConfigured || !supabase) return;
      try {
        const { data, error } = await supabase
          .from("portfolio_projects")
          .select("*")
          .order("display_order", { ascending: true });
        if (!error && data && data.length > 0 && active) {
          setDynamicProjects(data as PortfolioProject[]);
        }
      } catch {
        // Fallback to static projects
      }
    }
    void loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  const caseStudies = [
    {
      title: language === "fa" ? "اپلیکیشن موبایل PAF-IAST LMS" : "PAF-IAST LMS Mobile App",
      category: language === "fa" ? "اپلیکیشن موبایل" : "Mobile App",
      challenge:
        language === "fa"
          ? "سیستم آموزشی تحت وب قدیمی با رابط کاربری پیچیده و دسترسی دشوار برای محصلین در موبایل."
          : "Legacy web-based LMS with outdated UX and difficult mobile access for students.",
      solution:
        language === "fa"
          ? "طراحی مجدد و توسعه با React Native + Expo با رابط کاربری سریع، منظم و موبایل‌محور."
          : "Full mobile redesign and engineering using React Native + Expo with fast native navigation.",
      features:
        language === "fa"
          ? [
              "داشبورد جامع آموزشی",
              "سیستم حاضری دیجیتال",
              "کارنامه رسمی با کد QR",
              "ماژول لیلیه و کارآموزی با GPS",
            ]
          : [
              "Academic dashboard",
              "Attendance tracking",
              "Transcripts with QR code",
              "Hostel & internship modules with GPS check-in",
            ],
      img: "/images/1.jpg",
    },
    {
      title:
        language === "fa"
          ? "پلتفرم آموزشی Study Forge"
          : "Study Forge AI Learning Platform",
      category: language === "fa" ? "نرم‌افزار SaaS" : "SaaS Platform",
      challenge:
        language === "fa"
          ? "محصلین به یک محیط یکپارچه و هوشمند برای خلاصه‌سازی، تمرین و برنامه‌ریزی درسی نیاز داشتند."
          : "Students needed a unified AI-assisted workspace for revision, quizzing, and study planning.",
      solution:
        language === "fa"
          ? "توسعه پلتفرم SaaS با Next.js و یکپارچه‌سازی ابزارهای هوش مصنوعی برای یادگیری سریع‌تر."
          : "Next.js SaaS platform integrating AI study workflows, flashcards, and progress analytics.",
      features:
        language === "fa"
          ? [
              "دستیار آموزشی هوش مصنوعی",
              "تولید فلش‌کارت و آزمون",
              "برنامه‌ریز هوشمند درسی",
              "پیگیری معدل (CGPA)",
              "حالت تمرکز و گزارش پیشرفت",
            ]
          : [
              "AI study tutor",
              "Flashcard & quiz generation",
              "Smart study planner",
              "CGPA tracker",
              "Focus mode & analytics",
            ],
      img: "/images/2.jpg",
      link: "https://suforg.netlify.app",
    },
  ];

  const otherProjects = [
    {
      title:
        language === "fa"
          ? "Alghani Bakers — سیستم و وب‌سایت"
          : "Alghani Bakers — Website & Ordering System",
      category: language === "fa" ? "وب‌سایت فروشگاهی" : "E-commerce Website",
      desc:
        language === "fa"
          ? "یک وب‌سایت فروشگاهی کامل برای نانوایی و شیرینی‌پزی الغنی، شامل نمایش محصولات، سفارش آنلاین و مدیریت سفارشات مشتریان."
          : "A complete e-commerce website for Alghani Bakers, featuring a product showcase, online ordering, and customer order management.",
      images: ["/images/alghani1.png", "/images/alghani2.png", "/images/alghani3.png"],
      link: "https://www.alghanibakers.com",
      hasLink: true,
    },
    {
      title:
        language === "fa"
          ? "DM Battery House — سیستم مدیریت انبار و فروش"
          : "DM Battery House — Inventory & POS System",
      category:
        language === "fa" ? "سیستم مدیریت، انبارداری و POS" : "Inventory & POS System",
      desc:
        language === "fa"
          ? "یک سیستم تحت وب برای مدیریت انبار، ثبت فروش و کنترل موجودی فروشگاه باتری DM، با داشبورد کامل گزارش‌گیری."
          : "A web-based system for DM Battery House to manage inventory, record sales, and track stock with a full reporting dashboard.",
      images: ["/images/dm2.png", "/images/dm3.png", "/images/dm4.png"],
      link: "https://dmbatteryhouse.netlify.app/",
      hasLink: true,
    },
    {
      title: language === "fa" ? "سیستم POS دسکتاپ" : "Desktop POS System",
      category: language === "fa" ? "اپلیکیشن دسکتاپ" : "Desktop Application",
      desc:
        language === "fa"
          ? "یک اپلیکیشن دسکتاپ POS ساخته‌شده با .NET Framework برای مدیریت فروش، موجودی و مشتریان در محیط ویندوز."
          : "A desktop POS application built with .NET Framework for managing sales, inventory, and customers in Windows.",
      images: ["/images/pos1.png", "/images/pos2.png", "/images/pos3.png"],
      link: "",
      hasLink: false,
    },
  ];

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="max-w-3xl mb-14 md:mb-20">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-white"
          >
            {language === "fa" ? "نمونه‌کارهای برگزیده" : "Featured Portfolio"}
          </motion.h1>
          <p className="text-white/65 text-base md:text-lg leading-relaxed">
            {language === "fa"
              ? "بررسی دقیق پروژه‌های اجراشده در حوزه‌های موبایل، نرم‌افزارهای ابری، فروشگاه‌های آنلاین و سیستم‌های POS."
              : "Case studies and production deployments across mobile apps, SaaS platforms, e-commerce, and retail POS."}
          </p>
        </div>

        <div className="space-y-12 md:space-y-20 mb-20 md:mb-28">
          {caseStudies.map((study, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45 }}
              className="rounded-3xl border border-white/[0.08] bg-navy-800/80 p-6 sm:p-8 md:p-12"
            >
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
                <div className="w-full lg:w-1/2 rounded-2xl overflow-hidden bg-navy-900 border border-white/[0.08] relative aspect-[4/3] group">
                  <Image
                    src={study.img}
                    alt={study.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>

                <div className="w-full lg:w-1/2 space-y-6">
                  <div>
                    <span className="text-gold font-medium text-xs sm:text-sm mb-2 block">
                      {study.category}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">
                      {study.title}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-white/90 mb-1">
                        {language === "fa" ? "چالش:" : "Challenge:"}
                      </h4>
                      <p className="text-white/60 text-sm sm:text-base leading-relaxed">
                        {study.challenge}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white/90 mb-1">
                        {language === "fa" ? "راه‌حل:" : "Solution:"}
                      </h4>
                      <p className="text-white/60 text-sm sm:text-base leading-relaxed">
                        {study.solution}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white/90 mb-3">
                      {language === "fa" ? "ویژگی‌های کلیدی:" : "Key Features:"}
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {study.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle size={16} className="text-gold shrink-0 mt-1" />
                          <span className="text-white/75 text-sm">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {study.link && (
                    <a
                      href={study.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-navy-900 font-semibold text-sm hover:bg-gold-400 transition-colors"
                    >
                      <span>{language === "fa" ? "مشاهده زنده" : "Live View"}</span>
                      <ExternalLink size={16} />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dynamic Supabase Portfolio Projects (if populated in Admin) */}
        {dynamicProjects.length > 0 && (
          <div className="mb-16 md:mb-24">
            <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-white">
              {language === "fa" ? "پروژه‌های ثبت‌شده" : "Published Projects"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dynamicProjects.map((proj) => {
                const imgs = [
                  ...(proj.cover_image_url ? [proj.cover_image_url] : []),
                  ...(proj.gallery_urls || []),
                ];
                const tags = Array.isArray(proj.tech_stack)
                  ? proj.tech_stack
                  : typeof proj.tech_stack === "string"
                  ? proj.tech_stack.split(",").map((s) => s.trim()).filter(Boolean)
                  : [];

                return (
                  <div
                    key={proj.id}
                    className="rounded-2xl border border-white/[0.08] bg-navy-800/75 p-6 flex flex-col justify-between"
                  >
                    <div>
                      {imgs.length > 0 && (
                        <div className="aspect-video bg-navy-900 rounded-xl mb-5 relative overflow-hidden border border-white/[0.06] group/img">
                          <ImageSlider
                            images={imgs}
                            title={
                              language === "fa" ? proj.title_fa : proj.title_en
                            }
                          />
                        </div>
                      )}
                      <span className="text-gold text-xs font-medium mb-2 block">
                        {proj.category}
                      </span>
                      <h3 className="text-lg font-bold mb-2 text-white">
                        {language === "fa" ? proj.title_fa : proj.title_en}
                      </h3>
                      <p className="text-white/60 text-sm leading-relaxed mb-4">
                        {language === "fa" ? proj.summary_fa : proj.summary_en}
                      </p>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] px-2 py-0.5 rounded bg-navy-900 border border-white/10 text-white/70"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {proj.live_url && (
                      <a
                        href={proj.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-navy-900 hover:border-gold text-white hover:text-gold transition-colors text-xs sm:text-sm w-fit mt-auto"
                      >
                        <span>
                          {language === "fa" ? "مشاهده پروژه" : "View Project"}
                        </span>
                        <ArrowUpRight
                          size={14}
                          className={dir === "rtl" ? "-rotate-90" : ""}
                        />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Other Projects */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-white">
            {language === "fa" ? "سایر پروژه‌ها" : "Additional Systems & Deployments"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherProjects.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                className="rounded-2xl border border-white/[0.08] bg-navy-800/70 p-6 hover:border-gold/40 transition-colors flex flex-col"
              >
                <div className="aspect-video bg-navy-900 rounded-xl mb-5 relative overflow-hidden border border-white/[0.06] group/img">
                  <ImageSlider images={p.images} title={p.title} />
                </div>
                <span className="text-gold text-xs font-medium mb-2 block">
                  {p.category}
                </span>
                <h3 className="text-lg font-bold mb-2 text-white">{p.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed mb-6 flex-grow">
                  {p.desc}
                </p>
                {p.hasLink ? (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-navy-900 hover:border-gold text-white hover:text-gold transition-colors text-xs sm:text-sm w-fit mt-auto"
                  >
                    <span>{language === "fa" ? "مشاهده پروژه" : "View Project"}</span>
                    <ArrowUpRight
                      size={14}
                      className={dir === "rtl" ? "-rotate-90" : ""}
                    />
                  </a>
                ) : (
                  <div className="inline-flex items-center px-4 py-2 rounded-full border border-white/10 text-white/50 bg-navy-900/60 text-xs sm:text-sm w-fit cursor-default mt-auto">
                    {language === "fa" ? "اپلیکیشن دسکتاپ" : "Desktop App"}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
