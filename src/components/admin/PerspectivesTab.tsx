"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Edit3,
  Save,
  X,
  Loader2,
} from "lucide-react";
import {
  ClientPerspectiveRow,
  PerspectiveStatus,
  supabase,
} from "@/lib/supabase";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";

interface PerspectivesTabProps {
  perspectives: ClientPerspectiveRow[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export default function PerspectivesTab({
  perspectives,
  onRefresh,
  onToast,
}: PerspectivesTabProps) {
  const [filter, setFilter] = useState<PerspectiveStatus>("pending");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [quoteFa, setQuoteFa] = useState("");
  const [quoteEn, setQuoteEn] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => perspectives.filter((p) => p.status === filter),
    [perspectives, filter]
  );

  const counts = useMemo(
    () => ({
      pending: perspectives.filter((p) => p.status === "pending").length,
      approved: perspectives.filter((p) => p.status === "approved").length,
      rejected: perspectives.filter((p) => p.status === "rejected").length,
    }),
    [perspectives]
  );

  const updateStatus = async (id: string, status: PerspectiveStatus) => {
    if (!supabase) return;
    await supabase
      .from("client_perspectives")
      .update({ status })
      .eq("id", id);
    await onRefresh();
    onToast(
      status === "approved"
        ? "Perspective approved and published!"
        : "Perspective moved to rejected."
    );
  };

  const toggleFeatured = async (p: ClientPerspectiveRow) => {
    if (!supabase) return;
    await supabase
      .from("client_perspectives")
      .update({ is_featured: !p.is_featured })
      .eq("id", p.id);
    await onRefresh();
    onToast("Updated featured status.");
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm("Delete this client perspective permanently?")) return;
    await supabase.from("client_perspectives").delete().eq("id", id);
    await onRefresh();
    onToast("Perspective deleted.");
  };

  const startEdit = (p: ClientPerspectiveRow) => {
    setEditingId(p.id);
    setQuoteFa(p.quote_fa || "");
    setQuoteEn(p.quote_en || "");
  };

  const saveEdit = async (id: string) => {
    if (!supabase) return;
    setSaving(true);
    try {
      await supabase
        .from("client_perspectives")
        .update({
          quote_fa: quoteFa.trim() || null,
          quote_en: quoteEn.trim() || null,
        })
        .eq("id", id);
      await onRefresh();
      setEditingId(null);
      onToast("Perspective text updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "pending", label: `Pending Review (${counts.pending})` },
            { key: "approved", label: `Approved Live (${counts.approved})` },
            { key: "rejected", label: `Rejected (${counts.rejected})` },
          ] as { key: PerspectiveStatus; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`h-9 px-4 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              filter === tab.key
                ? "bg-[#EAB308] text-[#060D1A] border-[#EAB308]"
                : "bg-[#0A1324] text-white/75 border-white/10 hover:border-[#EAB308]/40"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-10 text-center text-white/50 text-sm">
            No {filter} perspectives right now.
          </div>
        ) : (
          filtered.map((p) => {
            const isEditing = editingId === p.id;
            return (
              <div
                key={p.id}
                className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 space-y-4 shadow-lg"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-white text-base">
                        {p.full_name}
                      </span>
                      {(p.service_tag || p.service_category) && (
                        <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#EAB308]/15 border border-[#EAB308]/30 text-[#EAB308]">
                          {p.service_tag || p.service_category}
                        </span>
                      )}
                      {p.is_featured && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-white">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-white/55">
                      <span>
                        {p.role_or_company_fa ||
                          p.role_or_company_en ||
                          p.role_company ||
                          "Client"}
                      </span>
                      <span>•</span>
                      <span className="text-[#EAB308] tracking-tight">
                        {"★".repeat(Math.max(1, Math.min(5, p.rating || 5)))}
                      </span>
                      <span>•</span>
                      <span className="font-mono">
                        {new Date(p.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => void updateStatus(p.id, "approved")}
                        className="h-9 px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-500/25 cursor-pointer"
                      >
                        <CheckCircle2 size={14} />
                        <span>Approve & Publish</span>
                      </button>
                    )}
                    {p.status !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => void updateStatus(p.id, "rejected")}
                        className="h-9 px-3 rounded-lg border border-white/10 bg-[#060D1A] text-white/70 hover:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <XCircle size={14} />
                        <span>Reject</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void toggleFeatured(p)}
                      className={`p-2 rounded-lg border cursor-pointer ${
                        p.is_featured
                          ? "border-[#EAB308]/50 bg-[#EAB308]/15 text-[#EAB308]"
                          : "border-white/10 bg-[#060D1A] text-white/60 hover:text-[#EAB308]"
                      }`}
                      title="Feature on Top"
                    >
                      <Star size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : startEdit(p))}
                      className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/80 hover:text-[#EAB308] cursor-pointer"
                      title="Inline Edit Quote"
                    >
                      {isEditing ? <X size={14} /> : <Edit3 size={14} />}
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

                {isEditing ? (
                  <div className="space-y-3 pt-2 border-t border-white/[0.08]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-white/60">
                          Quote (Dari RTL)
                        </label>
                        <AutoResizeTextarea
                          dir="rtl"
                          value={quoteFa}
                          onChange={(e) => setQuoteFa(e.target.value)}
                          placeholder="متن دیدگاه به دری..."
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-white/60">
                          Quote (English LTR)
                        </label>
                        <AutoResizeTextarea
                          dir="ltr"
                          value={quoteEn}
                          onChange={(e) => setQuoteEn(e.target.value)}
                          placeholder="Client quote in English..."
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void saveEdit(p.id)}
                        className="h-9 px-5 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {saving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Save size={14} />
                        )}
                        <span>Save Quote</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div
                      dir="rtl"
                      className="p-3.5 rounded-xl bg-[#060D1A]/90 border border-white/[0.06] text-white/80"
                    >
                      {p.quote_fa || (
                        <span className="text-white/35 italic">
                          No Dari translation yet
                        </span>
                      )}
                    </div>
                    <div
                      dir="ltr"
                      className="p-3.5 rounded-xl bg-[#060D1A]/90 border border-white/[0.06] text-white/80"
                    >
                      {p.quote_en || (
                        <span className="text-white/35 italic">
                          No English translation yet
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
