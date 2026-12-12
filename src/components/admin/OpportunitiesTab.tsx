"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  CheckCircle2,
  Star,
  Trash2,
  Edit3,
  X,
  Loader2,
} from "lucide-react";
import {
  FundingType,
  Opportunity,
  OpportunityCategory,
  supabase,
} from "@/lib/supabase";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";

interface OpportunitiesTabProps {
  opportunities: Opportunity[];
  onRefresh: () => Promise<void>;
  onToast?: (msg: string) => void;
}

const CATEGORIES: OpportunityCategory[] = [
  "scholarship",
  "admission",
  "job",
  "internship",
];
const FUNDING_TYPES: FundingType[] = [
  "fully_funded",
  "partial",
  "tuition_discount",
  "self_funded",
  "paid",
];

export default function OpportunitiesTab({
  opportunities,
  onRefresh,
  onToast,
}: OpportunitiesTabProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">(
    "all"
  );
  const [catFilter, setCatFilter] = useState<"all" | OpportunityCategory>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [titleFa, setTitleFa] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summaryFa, setSummaryFa] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [detailsFa, setDetailsFa] = useState("");
  const [detailsEn, setDetailsEn] = useState("");
  const [countryFa, setCountryFa] = useState("");
  const [countryEn, setCountryEn] = useState("");
  const [category, setCategory] = useState<OpportunityCategory>("scholarship");
  const [fundingType, setFundingType] = useState<FundingType>("fully_funded");
  const [deadline, setDeadline] = useState("");
  const [isRolling, setIsRolling] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [sourceUrl, setSourceUrl] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");

  const filtered = useMemo(() => {
    return opportunities.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (catFilter !== "all" && o.category !== catFilter) return false;
      return true;
    });
  }, [opportunities, statusFilter, catFilter]);

  const openNew = () => {
    setEditingId(null);
    setTitleFa("");
    setTitleEn("");
    setSummaryFa("");
    setSummaryEn("");
    setDetailsFa("");
    setDetailsEn("");
    setCountryFa("ترکیه");
    setCountryEn("Turkey");
    setCategory("scholarship");
    setFundingType("fully_funded");
    setDeadline("");
    setIsRolling(false);
    setIsFeatured(false);
    setSourceUrl("");
    setStatus("published");
    setModalOpen(true);
  };

  const openEdit = (o: Opportunity) => {
    setEditingId(o.id);
    setTitleFa(o.title_fa || "");
    setTitleEn(o.title_en || "");
    setSummaryFa(o.summary_fa || "");
    setSummaryEn(o.summary_en || "");
    setDetailsFa(o.details_fa || "");
    setDetailsEn(o.details_en || "");
    setCountryFa(o.country_fa || "");
    setCountryEn(o.country_en || "");
    setCategory(o.category || "scholarship");
    setFundingType(o.funding_type || "fully_funded");
    setDeadline(o.deadline || "");
    setIsRolling(Boolean(o.is_rolling));
    setIsFeatured(Boolean(o.is_featured));
    setSourceUrl(o.source_url || "");
    setStatus(o.status === "draft" ? "draft" : "published");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !titleEn.trim()) return;
    setSaving(true);
    try {
      const slug =
        titleEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Date.now().toString().slice(-4);

      const payload = {
        title_fa: titleFa.trim() || titleEn.trim(),
        title_en: titleEn.trim(),
        summary_fa: summaryFa.trim(),
        summary_en: summaryEn.trim(),
        details_fa: detailsFa.trim(),
        details_en: detailsEn.trim(),
        country_fa: countryFa.trim() || "بین‌المللی",
        country_en: countryEn.trim() || "International",
        category,
        funding_type: fundingType,
        deadline: deadline.trim() || null,
        is_rolling: isRolling,
        is_featured: isFeatured,
        source_url: sourceUrl.trim() || null,
        status,
      };

      if (editingId) {
        await supabase
          .from("opportunities")
          .update(payload)
          .eq("id", editingId);
      } else {
        await supabase.from("opportunities").insert({ ...payload, slug });
      }
      await onRefresh();
      onToast?.(editingId ? "Opportunity updated." : "Opportunity created.");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const approvePublish = async (id: string) => {
    if (!supabase) return;
    await supabase
      .from("opportunities")
      .update({ status: "published" })
      .eq("id", id);
    await onRefresh();
    onToast?.("Opportunity approved and published.");
  };

  const toggleFeatured = async (o: Opportunity) => {
    if (!supabase) return;
    await supabase
      .from("opportunities")
      .update({ is_featured: !o.is_featured })
      .eq("id", o.id);
    await onRefresh();
    onToast?.("Updated featured status.");
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm("Delete this opportunity?")) return;
    await supabase.from("opportunities").delete().eq("id", id);
    await onRefresh();
    onToast?.("Opportunity deleted.");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "published", "draft"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                statusFilter === st
                  ? "bg-[#EAB308] text-[#060D1A] border-[#EAB308]"
                  : "bg-[#0A1324] text-white/75 border-white/10 hover:border-[#EAB308]/40"
              }`}
            >
              {st === "all"
                ? "All"
                : st === "published"
                ? "Published"
                : "Draft (Pending)"}
            </button>
          ))}

          <select
            value={catFilter}
            onChange={(e) =>
              setCatFilter(e.target.value as "all" | OpportunityCategory)
            }
            className="h-9 bg-[#0A1324] border border-white/10 rounded-lg px-3 text-xs text-white outline-none focus:border-[#EAB308]"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="h-10 px-4 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-xs sm:text-sm hover:bg-[#facc15] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>New Opportunity</span>
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-10 text-center text-white/50 text-sm">
            No opportunities match your filter.
          </div>
        ) : (
          filtered.map((o) => (
            <div
              key={o.id}
              className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      o.status === "published"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {o.status}
                  </span>
                  <span className="text-[#EAB308] font-mono">
                    {o.category} • {o.country_en}
                  </span>
                  {o.is_featured && (
                    <span className="px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308] font-semibold">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-white truncate">{o.title_en}</h3>
                <p className="text-xs text-white/55 truncate">{o.summary_en}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {o.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => void approvePublish(o.id)}
                    className="h-9 px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <CheckCircle2 size={14} />
                    <span>Approve</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void toggleFeatured(o)}
                  className={`p-2 rounded-lg border cursor-pointer ${
                    o.is_featured
                      ? "border-[#EAB308]/50 bg-[#EAB308]/15 text-[#EAB308]"
                      : "border-white/10 bg-[#060D1A] text-white/60 hover:text-[#EAB308]"
                  }`}
                  title="Toggle Featured"
                >
                  <Star size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(o)}
                  className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/80 hover:text-[#EAB308] cursor-pointer"
                  title="Edit"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(o.id)}
                  className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/60 hover:text-red-400 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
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
                    Opportunities Hub
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    {editingId ? "Edit Opportunity" : "Create Opportunity"}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Country (English)</label>
                    <input
                      value={countryEn}
                      onChange={(e) => setCountryEn(e.target.value)}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Country (Dari RTL)</label>
                    <input
                      dir="rtl"
                      value={countryFa}
                      onChange={(e) => setCountryFa(e.target.value)}
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Category</label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as OpportunityCategory)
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
                    <label className="text-xs text-white/75">Funding</label>
                    <select
                      value={fundingType}
                      onChange={(e) =>
                        setFundingType(e.target.value as FundingType)
                      }
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    >
                      {FUNDING_TYPES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Deadline</label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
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
                      placeholder="Short summary..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Summary (Dari RTL)</label>
                    <AutoResizeTextarea
                      dir="rtl"
                      value={summaryFa}
                      onChange={(e) => setSummaryFa(e.target.value)}
                      placeholder="خلاصه فرصت به دری..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Details (English)</label>
                    <AutoResizeTextarea
                      value={detailsEn}
                      onChange={(e) => setDetailsEn(e.target.value)}
                      placeholder="Full eligibility and required documents..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Details (Dari RTL)</label>
                    <AutoResizeTextarea
                      dir="rtl"
                      value={detailsFa}
                      onChange={(e) => setDetailsFa(e.target.value)}
                      placeholder="جزئیات کامل و مدارک لازم..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Source URL</label>
                    <input
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-white/75">Status</label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as "published" | "draft")
                      }
                      className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs text-white/80">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isRolling}
                      onChange={(e) => setIsRolling(e.target.checked)}
                      className="accent-[#EAB308]"
                    />
                    <span>Rolling Admission</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="accent-[#EAB308]"
                    />
                    <span>Featured</span>
                  </label>
                </div>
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
                  <span>Save Opportunity</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
