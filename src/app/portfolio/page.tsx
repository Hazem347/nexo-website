"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { ExternalLink, ArrowUpRight, ArrowUpLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  supabase,
  isSupabaseConfigured,
  PortfolioProject,
  PortfolioCategory,
} from "@/lib/supabase";
import { LEGACY_PORTFOLIO_PROJECTS } from "@/lib/legacyPortfolio";
import PortfolioMediaSlideshow from "@/components/portfolio/PortfolioMediaSlideshow";

export default function PortfolioPage() {
  const { language, dir } = useLanguage();
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<"all" | PortfolioCategory>(
    "all"
  );

  useEffect(() => {
    let active = true;
    async function loadPortfolio() {
      if (!isSupabaseConfigured || !supabase) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase
          .from("portfolio_projects")
          .select("*")
          .eq("status", "published")
          .order("display_order", { ascending: true });
        if (!error && data && data.length > 0 && active) {
          setProjects(data as PortfolioProject[]);
        }
      } catch {
        // Fallback to legacy projects
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  const displayProjects: PortfolioProject[] = useMemo(() => {
    if (projects.length > 0) return projects;
    return LEGACY_PORTFOLIO_PROJECTS.map((p, idx) => ({
      ...p,
      id: `legacy-${idx}`,
    }));
  }, [projects]);

  const filterPills: {
    key: "all" | PortfolioCategory;
    fa: string;
    en: string;
  }[] = [
    { key: "all", fa: "همه پروژه‌ها", en: "All" },
    { key: "web", fa: "وب و سیستم‌ها", en: "Web & Systems" },
    { key: "ai", fa: "پلتفرم‌های هوش مصنوعی", en: "AI Platforms" },
    {
      key: "admission_portal",
      fa: "پورتال‌های پذیرش",
      en: "Admission Portals",
    },
    { key: "branding", fa: "برندینگ", en: "Branding" },
  ];

  const categoryLabels: Record<PortfolioCategory, { fa: string; en: string }> = {
    web: { fa: "وب و سیستم‌ها", en: "Web & Systems" },
    ai: { fa: "هوش مصنوعی", en: "AI Platform" },
    admission_portal: { fa: "پورتال پذیرش", en: "Admission Portal" },
    branding: { fa: "برندینگ", en: "Branding" },
    marketing: { fa: "بازاریابی دیجیتال", en: "Marketing" },
  };

  const filtered = useMemo(() => {
    if (activeCategory === "all") return displayProjects;
    return displayProjects.filter((p) => p.category === activeCategory);
  }, [displayProjects, activeCategory]);

  return (
    <div className="pt-12 md:pt-16 pb-20 md:pb-28 relative z-10 bg-navy-900 bg-grid-architectural min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        {/* Page Header */}
        <div className="max-w-3xl mb-10 md:mb-12 text-start">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl md:text-6xl font-extrabold mb-4 text-white"
          >
            {language === "fa" ? "نمونه‌کارهای برگزیده" : "Featured Portfolio"}
          </motion.h1>
          <p className="text-white/65 text-base md:text-lg leading-relaxed">
            {language === "fa"
              ? "مجموعه‌ای از وب‌سایت‌ها، پلتفرم‌های هوش مصنوعی، اپلیکیشن‌های موبایل و سیستم‌های تجاری اجراشده توسط نکسو."
              : "Production web platforms, AI tools, mobile apps, and retail systems engineered by NEXO."}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mb-10">
          {filterPills.map((pill) => {
            const isActive = activeCategory === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setActiveCategory(pill.key)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-gold text-navy-900 border-gold"
                    : "bg-navy-800/80 text-white/75 border-white/10 hover:border-gold/40 hover:text-white"
                }`}
              >
                {pill[language]}
              </button>
            );
          })}
        </div>

        {/* Uniform 3-Column 16:9 Grid */}
        {loading && projects.length === 0 ? (
          <div className="py-16 text-center text-white/60 text-sm">
            {language === "fa"
              ? "در حال بارگذاری پروژه‌ها..."
              : "Loading portfolio projects..."}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-navy-800/60 p-12 text-center text-white/60 text-sm">
            {language === "fa"
              ? "پروژه‌ای در این دسته‌بندی ثبت نشده است."
              : "No projects found in this category."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((proj, idx) => {
              const title =
                language === "fa"
                  ? proj.title_fa || proj.title_en
                  : proj.title_en || proj.title_fa;
              const summary =
                language === "fa"
                  ? proj.summary_fa || proj.summary_en
                  : proj.summary_en || proj.summary_fa;
              const tags = Array.isArray(proj.tech_stack)
                ? proj.tech_stack
                : typeof proj.tech_stack === "string"
                ? proj.tech_stack
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                : [];
              const catLabel =
                categoryLabels[proj.category]?.[language] || proj.category;

              return (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="rounded-2xl border border-white/[0.08] bg-navy-800/75 p-5 sm:p-6 hover:border-gold/40 transition-colors flex flex-col h-full text-start"
                >
                  {/* 16:9 Multi-Photo Slideshow + Lightbox */}
                  <PortfolioMediaSlideshow
                    coverUrl={proj.cover_image_url}
                    galleryUrls={proj.gallery_urls}
                    title={title}
                    className="mb-5 shrink-0"
                  />

                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-gold text-xs font-semibold">
                      {catLabel}
                    </span>
                    {proj.client_name && (
                      <span className="text-[11px] text-white/45 truncate">
                        {proj.client_name}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold mb-2 text-white leading-snug">
                    {title}
                  </h2>

                  <p className="text-white/60 text-sm leading-relaxed mb-4 flex-grow">
                    {summary}
                  </p>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {tags.map((tag, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2.5 py-0.5 rounded bg-navy-900 border border-white/10 text-white/75"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {(proj.live_url || proj.video_url) && (
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.06] mt-auto">
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/15 bg-navy-900 hover:border-gold text-white hover:text-gold transition-colors text-xs sm:text-sm font-medium"
                        >
                          <span>
                            {language === "fa" ? "مشاهده پروژه" : "Live Preview"}
                          </span>
                          {dir === "rtl" ? (
                            <ArrowUpLeft size={14} />
                          ) : (
                            <ArrowUpRight size={14} />
                          )}
                        </a>
                      )}
                      {proj.video_url && (
                        <a
                          href={proj.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gold/30 bg-gold/10 hover:bg-gold/20 text-gold transition-colors text-xs sm:text-sm font-medium"
                        >
                          <span>
                            {language === "fa" ? "ویدیوی دمو" : "Watch Demo"}
                          </span>
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
