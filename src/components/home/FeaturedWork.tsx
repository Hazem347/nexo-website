"use client";

import { useState, useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  supabase,
  isSupabaseConfigured,
  PortfolioProject,
} from "@/lib/supabase";
import PortfolioMediaSlideshow from "@/components/portfolio/PortfolioMediaSlideshow";

const TiltCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 200, damping: 25 });
  const mouseYSpring = useSpring(y, { stiffness: 200, damping: 25 });

  const transform = useMotionTemplate`rotateX(${mouseXSpring}deg) rotateY(${mouseYSpring}deg)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(yPct * 6);
    y.set(xPct * 6);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d", transform }}
      className={`relative w-full rounded-2xl overflow-hidden border border-white/[0.1] bg-navy-800 ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default function FeaturedWork() {
  const { language, dir } = useLanguage();
  const [dbProjects, setDbProjects] = useState<PortfolioProject[]>([]);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      if (!isSupabaseConfigured || !supabase) return;
      try {
        const { data, error } = await supabase
          .from("portfolio_projects")
          .select("*")
          .eq("status", "published")
          .order("display_order", { ascending: true });

        if (!error && data && data.length > 0 && active) {
          const rows = data as PortfolioProject[];
          const starred = rows.filter((r) => r.is_featured);
          setDbProjects(starred.length > 0 ? starred : rows);
        }
      } catch {
        // Fallback to static works
      }
    }
    void loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  const staticWorks = [
    {
      title:
        language === "fa" ? (
          <>
            اپلیکیشن موبایل <bdi dir="ltr">PAF-IAST LMS</bdi>
          </>
        ) : (
          "PAF-IAST LMS Mobile App"
        ),
      altTitle: "PAF-IAST LMS Mobile App",
      category: language === "fa" ? "اپلیکیشن موبایل" : "Mobile App",
      desc:
        language === "fa"
          ? "یک پلتفرم جامع آموزشی با رابط کاربری اختصاصی برای محصلین، شامل سیستم حاضری، کارنامه دیجیتال و نقشه یکپارچه."
          : "A comprehensive academic platform for students, featuring attendance tracking, digital transcripts, and integrated campus maps.",
      images: ["/images/1.jpg"],
      link: "/portfolio",
      hasLink: true,
      reverse: false,
    },
    {
      title:
        language === "fa" ? (
          <>
            پلتفرم آموزشی هوش مصنوعی <bdi dir="ltr">Study Forge</bdi>
          </>
        ) : (
          "Study Forge AI Learning Platform"
        ),
      altTitle: "Study Forge AI Learning Platform",
      category:
        language === "fa" ? (
          <>
            وب‌سایت <bdi dir="ltr">SaaS</bdi>
          </>
        ) : (
          "SaaS Web App"
        ),
      desc:
        language === "fa"
          ? "یک پلتفرم نوین یادگیری مبتنی بر هوش مصنوعی با امکاناتی نظیر تولید فلش‌کارت، برنامه‌ریز هوشمند و پیگیری معدل."
          : "An AI-powered learning platform with flashcard generation, smart study planner, and CGPA tracking.",
      images: ["/images/2.jpg"],
      link: "https://suforg.netlify.app/",
      hasLink: true,
      reverse: true,
    },
    {
      title:
        language === "fa" ? (
          <>
            <bdi dir="ltr">Alghani Bakers</bdi> — سیستم و وب‌سایت
          </>
        ) : (
          "Alghani Bakers — Website & Ordering System"
        ),
      altTitle: "Alghani Bakers",
      category: language === "fa" ? "وب‌سایت فروشگاهی" : "E-commerce Website",
      desc:
        language === "fa"
          ? "وب‌سایت فروشگاهی کامل برای نانوایی و شیرینی‌پزی الغنی، شامل نمایش محصولات، سفارش آنلاین و مدیریت سفارشات."
          : "A complete e-commerce website for Alghani Bakers, featuring a product showcase, online ordering, and order management.",
      images: ["/images/alghani1.png", "/images/alghani2.png", "/images/alghani3.png"],
      link: "https://www.alghanibakers.com",
      hasLink: true,
      reverse: false,
    },
    {
      title:
        language === "fa" ? (
          <>
            <bdi dir="ltr">DM Battery House</bdi> — سیستم مدیریت انبار و فروش
          </>
        ) : (
          "DM Battery House — Inventory & POS System"
        ),
      altTitle: "DM Battery House",
      category:
        language === "fa" ? (
          <>
            سیستم مدیریت، انبارداری و <bdi dir="ltr">POS</bdi>
          </>
        ) : (
          "Inventory & POS System"
        ),
      desc:
        language === "fa"
          ? "سیستم تحت وب برای مدیریت انبار، ثبت فروش و کنترل موجودی فروشگاه باتری DM با داشبورد گزارش‌گیری."
          : "A web-based system for DM Battery House to manage inventory, record sales, and track stock with a full reporting dashboard.",
      images: ["/images/dm2.png", "/images/dm3.png", "/images/dm4.png"],
      link: "https://dmbatteryhouse.netlify.app/",
      hasLink: true,
      reverse: true,
    },
    {
      title:
        language === "fa" ? (
          <>
            سیستم <bdi dir="ltr">POS</bdi> دسکتاپ
          </>
        ) : (
          "Desktop POS System"
        ),
      altTitle: "Desktop POS System",
      category: language === "fa" ? "اپلیکیشن دسکتاپ" : "Desktop Application",
      desc:
        language === "fa" ? (
          <>
            اپلیکیشن دسکتاپ <bdi dir="ltr">POS</bdi> ساخته‌شده با{" "}
            <bdi dir="ltr">.NET Framework</bdi> برای مدیریت فروش، موجودی و مشتریان در محیط ویندوز.
          </>
        ) : (
          "A desktop POS application built with .NET Framework for managing sales, inventory, and customers in Windows."
        ),
      images: ["/images/pos1.png", "/images/pos2.png", "/images/pos3.png"],
      link: "",
      hasLink: false,
      reverse: false,
    },
  ];

  const works =
    dbProjects.length > 0
      ? dbProjects.map((proj, idx) => {
          const imgs = [
            ...(proj.cover_image_url ? [proj.cover_image_url] : []),
            ...(proj.gallery_urls || []),
          ];
          const titleText =
            language === "fa"
              ? proj.title_fa || proj.title_en
              : proj.title_en || proj.title_fa;
          return {
            title: titleText,
            altTitle: proj.title_en || proj.title_fa,
            category: proj.category,
            desc:
              language === "fa"
                ? proj.summary_fa || proj.summary_en
                : proj.summary_en || proj.summary_fa,
            images: imgs.length > 0 ? imgs : ["/images/1.jpg"],
            link: proj.live_url || "/portfolio",
            hasLink: true,
            reverse: idx % 2 !== 0,
          };
        })
      : staticWorks;

  return (
    <section className="py-16 md:py-24 bg-navy-900 relative z-10 overflow-hidden border-b border-white/[0.06]">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 text-white">
              {language === "fa" ? "پروژه‌های برگزیده" : "Featured Work"}
            </h2>
            <p className="text-white/60 text-sm sm:text-base">
              {language === "fa"
                ? "نگاهی به سیستم‌های نرم‌افزاری، وب‌سایت‌ها و اپلیکیشن‌هایی که برای مشتریان خود اجرا کرده‌ایم."
                : "A selection of web platforms, mobile apps, and operational systems engineered for our clients."}
            </p>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-gold hover:text-gold-400 transition-colors text-sm font-semibold shrink-0"
          >
            <span>
              {language === "fa" ? "مشاهده همه نمونه‌کارها" : "See All Projects"}
            </span>
            <ArrowUpRight
              size={16}
              className={dir === "rtl" ? "-rotate-90" : ""}
            />
          </Link>
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes marquee-ltr {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              @keyframes marquee-rtl {
                0% { transform: translateX(0); }
                100% { transform: translateX(50%); }
              }
              .animate-marquee-ltr {
                animation: marquee-ltr 80s linear infinite;
              }
              .animate-marquee-rtl {
                animation: marquee-rtl 80s linear infinite;
              }
            `,
          }}
        />

        <div className="relative w-full overflow-hidden flex" dir={dir}>
          <div
            className={`absolute top-0 bottom-0 ${
              dir === "rtl" ? "right-0" : "left-0"
            } w-10 md:w-28 z-20 pointer-events-none`}
            style={{
              background:
                dir === "rtl"
                  ? "linear-gradient(to left, #050B14, transparent)"
                  : "linear-gradient(to right, #050B14, transparent)",
            }}
          />
          <div
            className={`absolute top-0 bottom-0 ${
              dir === "rtl" ? "left-0" : "right-0"
            } w-10 md:w-28 z-20 pointer-events-none`}
            style={{
              background:
                dir === "rtl"
                  ? "linear-gradient(to right, #050B14, transparent)"
                  : "linear-gradient(to left, #050B14, transparent)",
            }}
          />

          <div
            className={`flex w-max gap-8 md:gap-14 group ${
              dir === "rtl" ? "animate-marquee-rtl" : "animate-marquee-ltr"
            } hover:[animation-play-state:paused] py-6 px-6 md:px-14`}
          >
            {[...works, ...works].map((work, idx) => (
              <div
                key={idx}
                className={`w-[84vw] md:w-[680px] lg:w-[860px] flex-shrink-0 flex flex-col ${
                  work.reverse ? "lg:flex-row-reverse" : "lg:flex-row"
                } items-center gap-6 lg:gap-10`}
              >
                <div className="w-full lg:w-1/2 perspective-[2000px]">
                  <TiltCard className="p-1.5">
                    <PortfolioMediaSlideshow
                      coverUrl={work.images[0]}
                      galleryUrls={work.images.slice(1)}
                      title={work.altTitle}
                    />
                  </TiltCard>
                </div>

                <div className="w-full lg:w-1/2" dir={dir}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-px w-8 bg-gold" />
                    <span className="text-gold font-medium text-xs sm:text-sm">
                      {work.category}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold mb-3 text-white">
                    {work.title}
                  </h3>
                  <p className="text-white/60 text-sm sm:text-base mb-6">
                    {work.desc}
                  </p>
                  {work.hasLink ? (
                    <Link
                      href={work.link}
                      target={work.link.startsWith("http") ? "_blank" : undefined}
                      rel={work.link.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 bg-navy-800 hover:border-gold hover:text-gold transition-colors text-white text-sm font-medium w-fit"
                    >
                      <span>{language === "fa" ? "مشاهده پروژه" : "View Project"}</span>
                      <ArrowUpRight
                        size={16}
                        className={dir === "rtl" ? "-rotate-90" : ""}
                      />
                    </Link>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/10 text-white/50 bg-navy-800/60 text-sm w-fit cursor-default">
                      {language === "fa" ? "اپلیکیشن دسکتاپ" : "Desktop App"}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
