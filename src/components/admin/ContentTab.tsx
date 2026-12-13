"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, Plus, Save, Loader2, X } from "lucide-react";
import { SiteContentRow, supabase } from "@/lib/supabase";
import AutoResizeTextarea from "@/components/ui/AutoResizeTextarea";
import { fa } from "@/dictionaries/fa";
import { en } from "@/dictionaries/en";

interface ContentTabProps {
  rows: SiteContentRow[];
  onRefresh: () => Promise<void>;
  onToast?: (msg: string) => void;
}

const DEFAULT_KEYS: {
  key: string;
  section: string;
  label: string;
  defaultFa: string;
  defaultEn: string;
}[] = [
  {
    key: "hero_title",
    section: "Hero & Headlines",
    label: "Hero Headline",
    defaultFa: fa.hero.title,
    defaultEn: en.hero.title,
  },
  {
    key: "hero_subtitle",
    section: "Hero & Headlines",
    label: "Hero Subtitle",
    defaultFa: fa.hero.subtitle,
    defaultEn: en.hero.subtitle,
  },
  {
    key: "contact_whatsapp",
    section: "Contact & WhatsApp",
    label: "WhatsApp Number",
    defaultFa: "+92 329 033 5528",
    defaultEn: "+92 329 033 5528",
  },
  {
    key: "contact_email",
    section: "Contact & WhatsApp",
    label: "Contact Email",
    defaultFa: "nexoservices.info@gmail.com",
    defaultEn: "nexoservices.info@gmail.com",
  },
];

const DEFAULT_META: Record<string, { section: string; label: string }> = {
  ...Object.fromEntries(
    DEFAULT_KEYS.map((d) => [d.key, { section: d.section, label: d.label }])
  ),
  announcement_text: { section: "Announcement", label: "Announcement Text" },
  announcement_active: {
    section: "Announcement",
    label: "Announcement Active",
  },
  announcement_link: { section: "Announcement", label: "Announcement Link" },
};

const LTR_ONLY_KEYS = new Set(["contact_whatsapp", "contact_email"]);
const HIDDEN_KEYS = new Set([
  "announcement_text",
  "announcement_active",
  "announcement_link",
  "announcement_banner",
  "hero_headline",
  "hero_subheadline",
]);

export default function ContentTab({
  rows,
  onRefresh,
  onToast,
}: ContentTabProps) {
  const [drafts, setDrafts] = useState<Record<string, SiteContentRow>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newSection, setNewSection] = useState("Custom");
  const [newFa, setNewFa] = useState("");
  const [newEn, setNewEn] = useState("");

  useEffect(() => {
    const map: Record<string, SiteContentRow> = {};
    for (const def of DEFAULT_KEYS) {
      map[def.key] = {
        key: def.key,
        label: def.label,
        section: def.section,
        value_fa: def.defaultFa,
        value_en: def.defaultEn,
        is_active: true,
      };
    }
    map["announcement_text"] = {
      key: "announcement_text",
      label: "Announcement Text",
      section: "Announcement",
      value_fa:
        "ثبت‌نام بورسیه‌های ترکیه و مشاوره سیستم‌های دیجیتال نکسو فعال است.",
      value_en:
        "Turkey University Admissions & NEXO Digital Systems Advisory are open.",
      is_active: true,
    };
    map["announcement_active"] = {
      key: "announcement_active",
      label: "Announcement Active",
      section: "Announcement",
      value_fa: "true",
      value_en: "true",
      is_active: true,
    };
    map["announcement_link"] = {
      key: "announcement_link",
      label: "Announcement Link",
      section: "Announcement",
      value_fa: "/opportunities",
      value_en: "/opportunities",
      is_active: true,
    };

    for (const r of rows) {
      const existing = map[r.key];
      map[r.key] = {
        ...existing,
        ...r,
        label: r.label || existing?.label || DEFAULT_META[r.key]?.label || r.key,
        section:
          r.section ||
          existing?.section ||
          DEFAULT_META[r.key]?.section ||
          "Custom",
        value_fa:
          r.value_fa && r.value_fa.trim() !== ""
            ? r.value_fa
            : existing?.value_fa ?? "",
        value_en:
          r.value_en && r.value_en.trim() !== ""
            ? r.value_en
            : existing?.value_en ?? "",
      };
    }

    setDrafts(map);
  }, [rows]);

  const updateField = (
    key: string,
    field: "value_fa" | "value_en" | "is_active",
    val: string | boolean
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || {
          key,
          label: DEFAULT_META[key]?.label || key,
          value_fa: "",
          value_en: "",
          is_active: true,
        }),
        [field]: val,
      },
    }));
  };

  const syncReturnedRows = (returned: SiteContentRow[] | null) => {
    if (!returned || returned.length === 0) return;
    setDrafts((prev) => {
      const next = { ...prev };
      for (const r of returned) {
        if (r.key) next[r.key] = r;
      }
      return next;
    });
  };

  const saveKey = async (key: string) => {
    if (!supabase || !drafts[key]) return;
    setSavingKey(key);
    try {
      const row = drafts[key];
      const { data, error } = await supabase
        .from("site_content")
        .upsert(
          [
            {
              key: row.key,
              label: row.label || DEFAULT_META[row.key]?.label || row.key,
              section:
                row.section || DEFAULT_META[row.key]?.section || "Custom",
              value_fa: row.value_fa ?? "",
              value_en: row.value_en ?? "",
              is_active: row.is_active ?? true,
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: "key" }
        )
        .select();

      if (error) {
        onToast?.(`Error: ${error.message}`);
        return;
      }

      syncReturnedRows(data as SiteContentRow[] | null);
      await onRefresh();
      onToast?.(`Saved "${key}".`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save content";
      onToast?.(`Error: ${msg}`);
    } finally {
      setSavingKey(null);
    }
  };

  const saveAnnouncement = async () => {
    if (!supabase) return;
    setSavingKey("announcement");
    try {
      const textRow = drafts["announcement_text"];
      const activeRow = drafts["announcement_active"];
      const linkRow = drafts["announcement_link"];

      const isActive =
        Boolean(activeRow?.is_active) &&
        activeRow?.value_en !== "false" &&
        activeRow?.value_fa !== "false";

      const linkVal = (
        linkRow?.value_en ||
        linkRow?.value_fa ||
        "/opportunities"
      ).trim();
      const now = new Date().toISOString();

      const payload = [
        {
          key: "announcement_text",
          label: textRow?.label || "Announcement Text",
          section: "Announcement",
          value_fa: textRow?.value_fa ?? "",
          value_en: textRow?.value_en ?? "",
          is_active: isActive,
          updated_at: now,
        },
        {
          key: "announcement_active",
          label: activeRow?.label || "Announcement Active",
          section: "Announcement",
          value_fa: isActive ? "true" : "false",
          value_en: isActive ? "true" : "false",
          is_active: isActive,
          updated_at: now,
        },
        {
          key: "announcement_link",
          label: linkRow?.label || "Announcement Link",
          section: "Announcement",
          value_fa: linkVal,
          value_en: linkVal,
          is_active: true,
          updated_at: now,
        },
      ];

      const { data, error } = await supabase
        .from("site_content")
        .upsert(payload, { onConflict: "key" })
        .select();

      if (error) {
        onToast?.(`Error: ${error.message}`);
        return;
      }

      syncReturnedRows(data as SiteContentRow[] | null);
      await onRefresh();
      onToast?.("Announcement banner saved.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to save announcement";
      onToast?.(`Error: ${msg}`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !newKey.trim()) return;
    setSavingKey("new");
    try {
      const cleanKey = newKey.trim().toLowerCase().replace(/\s+/g, "_");
      const { data, error } = await supabase
        .from("site_content")
        .upsert(
          [
            {
              key: cleanKey,
              label: cleanKey,
              section: newSection.trim() || "Custom",
              value_fa: newFa,
              value_en: newEn,
              is_active: true,
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: "key" }
        )
        .select();

      if (error) {
        onToast?.(`Error: ${error.message}`);
        return;
      }

      syncReturnedRows(data as SiteContentRow[] | null);
      await onRefresh();
      onToast?.(`Created "${cleanKey}".`);
      setNewKey("");
      setNewFa("");
      setNewEn("");
      setAddOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create key";
      onToast?.(`Error: ${msg}`);
    } finally {
      setSavingKey(null);
    }
  };

  const textDraft = drafts["announcement_text"] || {
    key: "announcement_text",
    value_fa: "",
    value_en: "",
    is_active: true,
  };
  const activeDraft = drafts["announcement_active"] || {
    key: "announcement_active",
    value_fa: "true",
    value_en: "true",
    is_active: true,
  };
  const isAnnouncementActive =
    Boolean(activeDraft.is_active) &&
    activeDraft.value_en !== "false" &&
    activeDraft.value_fa !== "false";

  const linkDraft = drafts["announcement_link"] || {
    key: "announcement_link",
    value_fa: "/opportunities",
    value_en: "/opportunities",
    is_active: true,
  };

  const editableKeys = Object.values(drafts).filter(
    (r) => !HIDDEN_KEYS.has(r.key)
  );

  return (
    <div className="space-y-6">
      {/* Top Announcement Banner Card */}
      <div className="rounded-xl border border-[#EAB308]/35 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 space-y-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <Megaphone size={18} className="text-[#EAB308]" />
            <div>
              <h2 className="text-base font-bold text-white">
                Top Announcement Banner
              </h2>
              <p className="text-xs text-white/55">
                Displays a gold bar at the top of the public site when active.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
            <input
              type="checkbox"
              checked={isAnnouncementActive}
              onChange={(e) => {
                const checked = e.target.checked;
                setDrafts((prev) => ({
                  ...prev,
                  announcement_active: {
                    ...(prev["announcement_active"] || {
                      key: "announcement_active",
                      label: "Announcement Active",
                      section: "Announcement",
                    }),
                    is_active: checked,
                    value_fa: checked ? "true" : "false",
                    value_en: checked ? "true" : "false",
                  },
                }));
              }}
              className="accent-[#EAB308] w-4 h-4"
            />
            <span>{isAnnouncementActive ? "Active (Visible)" : "Hidden"}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-white/75">
              Announcement Text (Dari RTL)
            </label>
            <AutoResizeTextarea
              dir="rtl"
              className="min-h-[68px]"
              value={textDraft.value_fa || ""}
              onChange={(e) =>
                updateField("announcement_text", "value_fa", e.target.value)
              }
              placeholder="ثبت‌نام بورسیه‌های ترکیه آغاز شد..."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-white/75">
              Announcement Text (English LTR)
            </label>
            <AutoResizeTextarea
              dir="ltr"
              className="min-h-[68px]"
              value={textDraft.value_en || ""}
              onChange={(e) =>
                updateField("announcement_text", "value_en", e.target.value)
              }
              placeholder="Turkey 2027 admissions are now open..."
            />
          </div>
        </div>

        {/* Live Preview Strip */}
        {(textDraft.value_fa || textDraft.value_en) && (
          <div className="space-y-2">
            <p className="text-[11px] text-white/50">Live Banner Preview</p>
            <div className="rounded-lg overflow-hidden border border-[#EAB308]/40 bg-[#EAB308] text-[#060D1A] px-4 py-2 text-xs font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span dir="rtl" className="truncate">
                {textDraft.value_fa || "—"}
              </span>
              <span dir="ltr" className="truncate opacity-80">
                {textDraft.value_en || "—"}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs text-white/75">
              Target Link (`announcement_link`)
            </label>
            <input
              dir="ltr"
              value={linkDraft.value_en || ""}
              onChange={(e) => {
                updateField("announcement_link", "value_en", e.target.value);
                updateField("announcement_link", "value_fa", e.target.value);
              }}
              placeholder="/opportunities"
              className="w-full h-11 bg-[#060D1A]/90 border border-white/10 rounded-xl px-4 text-sm text-white font-mono outline-none focus:border-[#EAB308]"
            />
          </div>

          <button
            type="button"
            disabled={savingKey === "announcement"}
            onClick={() => void saveAnnouncement()}
            className="h-11 px-5 rounded-xl bg-[#EAB308] text-[#060D1A] font-bold text-sm hover:bg-[#facc15] inline-flex items-center gap-2 cursor-pointer"
          >
            {savingKey === "announcement" ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            <span>Save Announcement</span>
          </button>
        </div>
      </div>

      {/* Site Content Keys */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">
          Website Text Overrides (`site_content`)
        </h3>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 px-3.5 rounded-lg border border-white/15 bg-[#0A1324] hover:border-[#EAB308]/60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} className="text-[#EAB308]" />
          <span>Add Custom Content Key</span>
        </button>
      </div>

      <div className="space-y-4">
        {editableKeys.map((row) => {
          const forceLtr = LTR_ONLY_KEYS.has(row.key);
          return (
            <div
              key={row.key}
              className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 space-y-3 shadow-lg"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] text-[#EAB308] font-semibold">
                    {row.section || "General"}
                  </span>
                  <p className="text-sm font-mono text-white font-bold">
                    {row.label || row.key}{" "}
                    <span className="text-xs font-normal text-white/45">
                      ({row.key})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingKey === row.key}
                  onClick={() => void saveKey(row.key)}
                  className="h-9 px-4 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-xs hover:bg-[#facc15] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {savingKey === row.key ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/55">
                    {forceLtr ? "Dari Override (LTR Phone/Email)" : "Dari (RTL)"}
                  </label>
                  <AutoResizeTextarea
                    dir={forceLtr ? "ltr" : "rtl"}
                    className={forceLtr ? "text-left font-mono min-h-[68px]" : ""}
                    value={row.value_fa || ""}
                    onChange={(e) =>
                      updateField(row.key, "value_fa", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] text-white/55">
                    English (LTR)
                  </label>
                  <AutoResizeTextarea
                    dir="ltr"
                    className={forceLtr ? "text-left font-mono min-h-[68px]" : ""}
                    value={row.value_en || ""}
                    onChange={(e) =>
                      updateField(row.key, "value_en", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Key Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#060D1A]/85 backdrop-blur-sm">
          <form
            onSubmit={handleAddCustom}
            className="w-full max-w-lg rounded-xl border border-white/15 border-t-2 border-t-[#EAB308] bg-[#0A1324] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                Add Custom Content Key
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1.5 rounded-lg border border-white/10 text-white/70 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-white/75">Key *</label>
                <input
                  required
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="e.g. footer_tagline"
                  className="w-full h-10 bg-[#060D1A] border border-white/15 rounded-lg px-3 text-sm text-white font-mono outline-none focus:border-[#EAB308]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-white/75">Section</label>
                <input
                  value={newSection}
                  onChange={(e) => setNewSection(e.target.value)}
                  className="w-full h-10 bg-[#060D1A] border border-white/15 rounded-lg px-3 text-sm text-white outline-none focus:border-[#EAB308]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/75">Value (Dari RTL)</label>
              <AutoResizeTextarea
                dir="rtl"
                value={newFa}
                onChange={(e) => setNewFa(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-white/75">
                Value (English LTR)
              </label>
              <AutoResizeTextarea
                dir="ltr"
                value={newEn}
                onChange={(e) => setNewEn(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="h-9 px-4 rounded-lg border border-white/15 text-xs text-white/80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingKey === "new"}
                className="h-9 px-5 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-xs cursor-pointer"
              >
                Create Key
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
