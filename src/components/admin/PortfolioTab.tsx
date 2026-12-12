"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit3,
  Trash2,
  Star,
  X,
  Loader2,
  ArrowUp,
  ArrowDown,
  Download,
} from "lucide-react";
import {
  PortfolioCategory,
  PortfolioProject,
  supabase,
} from "@/lib/supabase";
import { LEGACY_PORTFOLIO_PROJECTS } from "@/lib/legacyPortfolio";
import CloudinaryUploader from "@/components/admin/CloudinaryUploader";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";

interface PortfolioTabProps {
  projects: PortfolioProject[];
  onRefresh: () => Promise<void>;
  onToast?: (msg: string) => void;
}

const CATEGORIES: PortfolioCategory[] = [
  "web",
  "ai",
  "branding",
  "marketing",
  "admission_portal",
];

export default function PortfolioTab({
  projects,
  onRefresh,
  onToast,
}: PortfolioTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [titleFa, setTitleFa] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<PortfolioCategory>("web");
  const [summaryFa, setSummaryFa] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [clientName, setClientName] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [techStack, setTechStack] = useState("");
  const [coverUrls, setCoverUrls] = useState<string[]>([]);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [importingLegacy, setImportingLegacy] = useState(false);

  const missingLegacy = LEGACY_PORTFOLIO_PROJECTS.filter(
    (leg) => !projects.some((p) => p.slug === leg.slug)
  );

  const handleImportLegacy = async () => {
    if (!supabase || missingLegacy.length === 0) return;
    setImportingLegacy(true);
    try {
      const { error } = await supabase
        .from("portfolio_projects")
        .insert(missingLegacy);
      if (error) {
        onToast?.(`Error: ${error.message}`);
        return;
      }
      await onRefresh();
      onToast?.(`Imported ${missingLegacy.length} legacy portfolio projects.`);
    } finally {
      setImportingLegacy(false);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setTitleFa("");
    setTitleEn("");
    setSlug("");
    setCategory("web");
    setSummaryFa("");
    setSummaryEn("");
    setClientName("");
    setLiveUrl("");
    setTechStack("Next.js, TypeScript, Tailwind CSS");
    setCoverUrls([]);
    setGalleryUrls([]);
    setVideoUrl("");
    setDisplayOrder(projects.length + 1);
    setIsFeatured(false);
    setModalOpen(true);
  };

  const openEdit = (p: PortfolioProject) => {
    setEditingId(p.id);
    setTitleFa(p.title_fa || "");
    setTitleEn(p.title_en || "");
    setSlug(p.slug || "");
    setCategory(p.category || "web");
    setSummaryFa(p.summary_fa || "");
    setSummaryEn(p.summary_en || "");
    setClientName(p.client_name || "");
    setLiveUrl(p.live_url || "");
    setTechStack(
      Array.isArray(p.tech_stack)
        ? p.tech_stack.join(", ")
        : p.tech_stack || ""
    );
    setCoverUrls(p.cover_image_url ? [p.cover_image_url] : []);
    setGalleryUrls(p.gallery_urls || []);
    setVideoUrl(p.video_url || "");
    setDisplayOrder(p.display_order || 0);
    setIsFeatured(Boolean(p.is_featured));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !titleEn.trim()) return;
    setSaving(true);
    try {
      const baseSlug =
        (slug.trim() ||
          titleEn
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")) ||
        `project-${Date.now()}`;

      const slugExists = projects.some(
        (p) => p.slug === baseSlug && p.id !== editingId
      );
      const cleanSlug = slugExists
        ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`
        : baseSlug;

      const techArray = techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title_fa: titleFa.trim() || titleEn.trim(),
        title_en: titleEn.trim(),
        slug: cleanSlug,
        category,
        summary_fa: summaryFa.trim(),
        summary_en: summaryEn.trim(),
        client_name: clientName.trim() || null,
        live_url: liveUrl.trim() || null,
        tech_stack: techArray,
        cover_image_url: coverUrls[0] || null,
        gallery_urls: galleryUrls,
        video_url: videoUrl.trim() || null,
        display_order: Number(displayOrder) || 0,
        is_featured: isFeatured,
        status: "published",
      };

      const { error: dbError } = editingId
        ? await supabase
            .from("portfolio_projects")
            .update(payload)
            .eq("id", editingId)
        : await supabase.from("portfolio_projects").insert([payload]);

      if (dbError) {
        onToast?.(`Error: ${dbError.message}`);
        return;
      }

      await onRefresh();
      onToast?.(
        editingId ? "Portfolio project updated." : "Portfolio project created."
      );
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save project";
      onToast?.(`Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (p: PortfolioProject) => {
    if (!supabase) return;
    const { error } = await supabase
      .from("portfolio_projects")
      .update({ is_featured: !p.is_featured })
      .eq("id", p.id);
    if (error) {
      onToast?.(`Error: ${error.message}`);
      return;
    }
    await onRefresh();
    onToast?.(
      !p.is_featured
        ? "Project starred for Homepage Featured Work."
        : "Removed from Homepage Featured Work."
    );
  };

  const bumpOrder = async (p: PortfolioProject, delta: number) => {
    if (!supabase) return;
    const { error } = await supabase
      .from("portfolio_projects")
      .update({ display_order: (p.display_order || 0) + delta })
      .eq("id", p.id);
    if (error) {
      onToast?.(`Error: ${error.message}`);
      return;
    }
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm("Delete this portfolio project?")) return;
    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", id);
    if (error) {
      onToast?.(`Error: ${error.message}`);
      return;
    }
    await onRefresh();
    onToast?.("Portfolio project deleted.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-white/60">
          Manage live portfolio projects synced to the public website.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {missingLegacy.length > 0 && (
            <button
              type="button"
              disabled={importingLegacy}
              onClick={() => void handleImportLegacy()}
              className="h-10 px-4 rounded-lg border border-[#EAB308]/40 bg-[#EAB308]/10 text-[#EAB308] font-semibold text-xs sm:text-sm hover:bg-[#EAB308]/20 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {importingLegacy ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Download size={15} />
              )}
              <span>Import Legacy Projects ({missingLegacy.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="h-10 px-4 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-xs sm:text-sm hover:bg-[#facc15] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={16} />
            <span>New Project</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.length === 0 ? (
          <div className="md:col-span-2 rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-10 text-center text-white/50 text-sm">
            No portfolio projects in Supabase yet. Click &ldquo;New Project&rdquo;
            to add one.
          </div>
        ) : (
          projects.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 flex flex-col justify-between gap-4 shadow-lg"
            >
              <div className="flex items-start gap-4">
                {p.cover_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.cover_image_url}
                    alt={p.title_en}
                    className="w-24 h-16 object-cover rounded-lg border border-white/10 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-mono text-[#EAB308]">
                      #{p.display_order} • {p.category}
                    </span>
                    {p.is_featured && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308] font-semibold">
                        Featured
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-white truncate">{p.title_en}</h3>
                  <p className="text-xs text-white/55 line-clamp-2 mt-1">
                    {p.summary_en}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void bumpOrder(p, -1)}
                    className="p-1.5 rounded border border-white/10 bg-[#060D1A] text-white/70 hover:text-white cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void bumpOrder(p, 1)}
                    className="p-1.5 rounded border border-white/10 bg-[#060D1A] text-white/70 hover:text-white cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleFeatured(p)}
                    className={`p-2 rounded-lg border cursor-pointer ${
                      p.is_featured
                        ? "border-[#EAB308]/50 bg-[#EAB308]/15 text-[#EAB308]"
                        : "border-white/10 bg-[#060D1A] text-white/60 hover:text-[#EAB308]"
                    }`}
                    title="Toggle Featured"
                  >
                    <Star size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/80 hover:text-[#EAB308] cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(p.id)}
                    className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/60 hover:text-red-400 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Right-Side Executive Slide-Over Drawer */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[80] flex justify-end bg-[#060D1A]/80 backdrop-blur-sm">
            <motion.form
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              onSubmit={handleSave}
              className="w-full max-w-3xl h-dvh bg-[#0A1324] border-l border-white/15 flex flex-col shadow-2xl"
            >
              {/* Sticky Header */}
              <div className="px-6 py-4 border-b border-white/[0.08] bg-[#060D1A]/90 flex items-center justify-between shrink-0">
                <div>
                  <span className="text-[11px] font-semibold text-[#EAB308] uppercase">
                    Portfolio Manager
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {editingId ? "Edit Portfolio Project" : "New Portfolio Project"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-2 rounded-lg border border-white/10 bg-[#0A1324] text-white/70 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="flex-1 overflow-y-auto overscroll-contain scrollbar-thin p-6 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Title (English) *</label>
                    <input
                      required
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Title (Dari RTL)</label>
                    <input
                      dir="rtl"
                      value={titleFa}
                      onChange={(e) => setTitleFa(e.target.value)}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Slug</label>
                    <input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="auto-from-title"
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white font-mono outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Category</label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PortfolioCategory)
                      }
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Display Order</label>
                    <input
                      type="number"
                      value={displayOrder}
                      onChange={(e) => setDisplayOrder(Number(e.target.value))}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Summary (English)</label>
                    <AutoResizeTextarea
                      value={summaryEn}
                      onChange={(e) => setSummaryEn(e.target.value)}
                      placeholder="Concise project overview..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Summary (Dari RTL)</label>
                    <AutoResizeTextarea
                      dir="rtl"
                      value={summaryFa}
                      onChange={(e) => setSummaryFa(e.target.value)}
                      placeholder="خلاصه پروژه به دری..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Client Name</label>
                    <input
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Live URL</label>
                    <input
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-white/75">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    value={techStack}
                    onChange={(e) => setTechStack(e.target.value)}
                    className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                  />
                </div>

                <CloudinaryUploader
                  label="Cover Image"
                  accept="image/*"
                  multiple={false}
                  value={coverUrls}
                  onChange={(urls) => {
                    setCoverUrls(urls);
                    onToast?.("Cover image uploaded.");
                  }}
                />

                <CloudinaryUploader
                  label="Gallery Screenshots (Multiple)"
                  accept="image/*"
                  multiple={true}
                  value={galleryUrls}
                  onChange={(urls) => {
                    setGalleryUrls(urls);
                    onToast?.("Gallery media updated.");
                  }}
                />

                <div className="space-y-2">
                  <CloudinaryUploader
                    label="Demo Video Upload (Optional MP4/WebM)"
                    accept="video/*"
                    multiple={false}
                    value={videoUrl ? [videoUrl] : []}
                    onChange={(urls) => setVideoUrl(urls[0] || "")}
                  />
                  <input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Or paste YouTube / MP4 URL..."
                    className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-white/80 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#EAB308]"
                  />
                  <span>Feature on Homepage & Top of Portfolio</span>
                </label>
              </div>

              {/* Sticky Footer */}
              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#060D1A]/90 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-white/15 text-sm text-white/80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-6 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-sm hover:bg-[#facc15] inline-flex items-center gap-2 cursor-pointer"
                >
                  {saving && <Loader2 size={15} className="animate-spin" />}
                  <span>Save Project</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
