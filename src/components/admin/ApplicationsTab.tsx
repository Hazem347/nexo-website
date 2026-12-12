"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Download,
  Trash2,
  ExternalLink,
  MessageCircle,
  X,
  Loader2,
  Edit3,
  FileText,
} from "lucide-react";
import {
  ApplicationAdminRow,
  ApplicationAdminStatus,
  supabase,
} from "@/lib/supabase";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";

interface ApplicationsTabProps {
  applications: ApplicationAdminRow[];
  onRefresh: () => Promise<void>;
  onToast?: (msg: string) => void;
}

const STATUS_OPTIONS: ApplicationAdminStatus[] = [
  "received",
  "reviewing",
  "submitted",
  "interview",
  "approved",
  "rejected",
];

function getDownloadUrl(url: string): string {
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace("/upload/", "/upload/fl_attachment/");
  }
  return url;
}

function getFileTypeBadge(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes(".pdf") || lower.includes("/raw/")) return "PDF";
  if (/\.(png|jpg|jpeg|webp|gif)(\?|$)/.test(lower)) return "Image";
  return "File";
}

function getFileNameFromUrl(url: string): string {
  try {
    const clean = url.split("?")[0];
    const parts = clean.split("/");
    return decodeURIComponent(parts[parts.length - 1] || "applicant-document");
  } catch {
    return "applicant-document";
  }
}

export default function ApplicationsTab({
  applications,
  onRefresh,
  onToast,
}: ApplicationsTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editing, setEditing] = useState<ApplicationAdminRow | null>(null);
  const [editStatus, setEditStatus] =
    useState<ApplicationAdminStatus>("received");
  const [notesFa, setNotesFa] = useState("");
  const [notesEn, setNotesEn] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const currentStatus = (
        app.status ||
        app.stage ||
        "received"
      ).toLowerCase();
      if (statusFilter !== "all" && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        app.tracking_code.toLowerCase().includes(q) ||
        app.full_name.toLowerCase().includes(q) ||
        app.phone.toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter]);

  const openEditor = (app: ApplicationAdminRow) => {
    setEditing(app);
    const st = (app.status || "received").toLowerCase() as ApplicationAdminStatus;
    setEditStatus(STATUS_OPTIONS.includes(st) ? st : "received");
    setNotesFa(app.advisor_notes_fa || app.admin_note_fa || "");
    setNotesEn(app.advisor_notes_en || app.admin_note_en || "");
  };

  const handleSave = async () => {
    if (!editing || !supabase) return;
    setSaving(true);
    try {
      const { data: updatedRow, error: updateError } = await supabase
        .from("applications")
        .update({
          status: editStatus,
          advisor_notes_fa: notesFa.trim() || null,
          advisor_notes_en: notesEn.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editing.id)
        .select()
        .single();

      if (updateError) {
        onToast?.(`Update failed: ${updateError.message}`);
        return;
      }

      if (updatedRow) {
        setEditing(updatedRow as ApplicationAdminRow);
      }

      await onRefresh();
      onToast?.(`Updated ${editing.tracking_code} to ${editStatus}.`);
      setEditing(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unexpected error updating status";
      onToast?.(`Update failed: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm("Delete this application permanently?")) return;
    const { error } = await supabase.from("applications").delete().eq("id", id);
    if (error) {
      onToast?.(`Delete failed: ${error.message}`);
      return;
    }
    await onRefresh();
    onToast?.("Application deleted.");
  };

  const handleExportCsv = () => {
    const headers = [
      "Tracking Code",
      "Full Name",
      "Father Name",
      "Phone",
      "Email",
      "Education",
      "GPA",
      "Status",
      "Created At",
    ];
    const rows = filtered.map((a) => [
      a.tracking_code,
      a.full_name,
      a.father_name || "",
      a.phone,
      a.email || "",
      a.education_level || "",
      a.gpa || "",
      a.status || a.stage || "received",
      a.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexo-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildWhatsAppLink = (app: ApplicationAdminRow, currentStatus: string) => {
    const cleanPhone = app.phone.replace(/[^\d]/g, "");
    const text = `Hello ${app.full_name},\n\nYour NEXO application (${app.tracking_code}) status has been updated to: *${currentStatus.toUpperCase()}*.\n\nTrack live progress anytime at: https://nexodigi.website/opportunities`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/45"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, phone..."
              className="w-full h-10 bg-[#0A1324] border border-white/10 rounded-lg pl-9 pr-3 text-sm text-white outline-none focus:border-[#EAB308]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 bg-[#0A1324] border border-white/10 rounded-lg px-3 text-sm text-white outline-none focus:border-[#EAB308]"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="h-10 px-4 rounded-lg border border-white/15 bg-[#0A1324] hover:border-[#EAB308]/60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Download size={15} className="text-[#EAB308]" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] overflow-x-auto shadow-lg">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/[0.08] text-xs text-white/55 bg-[#060D1A]/60">
            <tr>
              <th className="py-3.5 px-4">Code</th>
              <th className="py-3.5 px-4">Applicant</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Submitted</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-white/50">
                  No applications match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((app) => {
                const st = (app.status || app.stage || "received").toLowerCase();
                return (
                  <tr key={app.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4 font-mono text-xs text-[#EAB308] font-bold">
                      {app.tracking_code}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-white">{app.full_name}</p>
                      <p className="text-xs text-white/50">
                        {app.education_level || "—"} {app.gpa ? `• ${app.gpa}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-white/80">
                      {app.phone}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
                        {st}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-white/55">
                      {new Date(app.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditor(app)}
                          className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/80 hover:text-[#EAB308] hover:border-[#EAB308]/40 cursor-pointer"
                          title="Edit Status & Notes"
                        >
                          <Edit3 size={14} />
                        </button>
                        <a
                          href={buildWhatsAppLink(app, st)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/80 hover:text-[#EAB308] hover:border-[#EAB308]/40"
                          title="Send WhatsApp Update"
                        >
                          <MessageCircle size={14} />
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleDelete(app.id)}
                          className="p-2 rounded-lg border border-white/10 bg-[#060D1A] text-white/60 hover:text-red-400 hover:border-red-400/40 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Right-Side Executive Slide-Over Drawer */}
      <AnimatePresence>
        {editing && (
          <div className="fixed inset-0 z-[80] flex justify-end bg-[#060D1A]/80 backdrop-blur-sm">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="w-full max-w-2xl h-dvh bg-[#0A1324] border-l border-white/15 flex flex-col shadow-2xl"
            >
              {/* Sticky Header */}
              <div className="px-6 py-4 border-b border-white/[0.08] bg-[#060D1A]/90 flex items-start justify-between gap-3 shrink-0">
                <div>
                  <p className="text-xs font-mono text-[#EAB308]">
                    {editing.tracking_code}
                  </p>
                  <h3 className="text-lg font-bold text-white">
                    {editing.full_name}
                  </h3>
                  <p className="text-xs text-white/55">
                    {editing.phone} {editing.email ? `• ${editing.email}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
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
                {/* Applicant Document Card */}
                <div className="rounded-xl border border-white/[0.08] bg-[#060D1A]/90 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <FileText size={15} className="text-[#EAB308]" />
                      <span>Applicant Document</span>
                    </div>
                    {editing.document_url ? (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#EAB308]/15 border border-[#EAB308]/30 text-[#EAB308]">
                        {getFileTypeBadge(editing.document_url)}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">
                        No file uploaded — applicant may send via WhatsApp
                      </span>
                    )}
                  </div>

                  {editing.document_url && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                      <span className="text-xs text-white/70 font-mono truncate">
                        {getFileNameFromUrl(editing.document_url)}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={editing.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3.5 rounded-lg border border-white/15 bg-[#0A1324] text-xs font-semibold text-white hover:border-[#EAB308]/50 hover:text-[#EAB308] inline-flex items-center gap-1.5"
                        >
                          <ExternalLink size={13} />
                          <span>Preview / Open</span>
                        </a>
                        <a
                          href={getDownloadUrl(editing.document_url)}
                          download={getFileNameFromUrl(editing.document_url)}
                          className="h-9 px-3.5 rounded-lg bg-[#EAB308]/15 border border-[#EAB308]/40 text-xs font-semibold text-[#EAB308] hover:bg-[#EAB308]/25 inline-flex items-center gap-1.5"
                        >
                          <Download size={13} />
                          <span>Download File</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {editing.notes && (
                  <div className="p-4 rounded-xl bg-[#060D1A]/90 border border-white/[0.08] text-xs text-white/75 leading-relaxed">
                    <span className="font-semibold text-white block mb-1">
                      Applicant Notes:
                    </span>
                    {editing.notes}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs text-white/75">
                    Application Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as ApplicationAdminStatus)
                    }
                    className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white outline-none focus:border-[#EAB308]"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st.charAt(0).toUpperCase() + st.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs text-white/75">
                    Advisor Note (Dari — RTL)
                  </label>
                  <AutoResizeTextarea
                    dir="rtl"
                    value={notesFa}
                    onChange={(e) => setNotesFa(e.target.value)}
                    placeholder="یادداشت برای متقاضی..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs text-white/75">
                    Advisor Note (English — LTR)
                  </label>
                  <AutoResizeTextarea
                    dir="ltr"
                    value={notesEn}
                    onChange={(e) => setNotesEn(e.target.value)}
                    placeholder="Note visible to applicant..."
                  />
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-6 py-4 border-t border-white/[0.08] bg-[#060D1A]/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <a
                  href={buildWhatsAppLink(editing, editStatus)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-lg border border-[#EAB308]/40 bg-[#EAB308]/10 text-[#EAB308] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#EAB308]/20"
                >
                  <MessageCircle size={15} />
                  <span>Send WhatsApp Update</span>
                </a>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="h-10 px-6 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-sm hover:bg-[#facc15] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                >
                  {saving && <Loader2 size={15} className="animate-spin" />}
                  <span>Save Update</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
