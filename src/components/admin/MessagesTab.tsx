"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  Mail,
  MessageCircle,
  Check,
  Archive,
} from "lucide-react";
import { ContactMessageRow, ContactStatus, supabase } from "@/lib/supabase";

interface MessagesTabProps {
  messages: ContactMessageRow[];
  onRefresh: () => Promise<void>;
}

const TABS: ("all" | ContactStatus)[] = [
  "all",
  "new",
  "read",
  "replied",
  "archived",
];

export default function MessagesTab({
  messages,
  onRefresh,
}: MessagesTabProps) {
  const [filter, setFilter] = useState<"all" | ContactStatus>("all");

  const filtered = useMemo(() => {
    return messages.filter((m) => {
      const st = (m.status || "new").toLowerCase();
      return filter === "all" || st === filter;
    });
  }, [messages, filter]);

  const updateStatus = async (id: string, status: ContactStatus) => {
    if (!supabase) return;
    await supabase.from("contact_messages").update({ status }).eq("id", id);
    await onRefresh();
  };

  const handleExportCsv = () => {
    const headers = [
      "Name",
      "Business Type",
      "Service Needed",
      "Message",
      "Status",
      "Date",
    ];
    const rows = filtered.map((m) => [
      m.full_name,
      m.business_type || "",
      m.service_needed || "",
      m.message,
      m.status || "new",
      m.created_at,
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
    a.download = `nexo-messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`h-9 px-3.5 rounded-lg text-xs font-semibold border capitalize cursor-pointer ${
                filter === t
                  ? "bg-[#EAB308] text-[#060D1A] border-[#EAB308]"
                  : "bg-[#0A1324] text-white/75 border-white/10 hover:border-[#EAB308]/40"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="h-9 px-4 rounded-lg border border-white/15 bg-[#0A1324] hover:border-[#EAB308]/60 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Download size={14} className="text-[#EAB308]" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#0A1324] p-10 text-center text-white/50 text-sm">
            No messages in this folder.
          </div>
        ) : (
          filtered.map((m) => {
            const st = (m.status || "new").toLowerCase();
            const cleanPhone = (m.phone || "923290335528").replace(/[^\d]/g, "");
            const waText = `Hello ${m.full_name}, thank you for contacting NEXO regarding ${
              m.service_needed || "your project"
            }.`;
            return (
              <div
                key={m.id}
                className="rounded-xl border border-white/[0.08] bg-[#0A1324] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-white">{m.full_name}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308]">
                        {st}
                      </span>
                    </div>
                    <p className="text-xs text-white/55">
                      {m.service_needed || "General"}{" "}
                      {m.business_type ? `• ${m.business_type}` : ""} •{" "}
                      {new Date(m.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        waText
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => void updateStatus(m.id, "replied")}
                      className="h-8 px-3 rounded-lg border border-[#EAB308]/40 bg-[#EAB308]/10 text-[#EAB308] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAB308]/20"
                    >
                      <MessageCircle size={13} />
                      <span>WhatsApp</span>
                    </a>
                    {m.email && (
                      <a
                        href={`mailto:${m.email}?subject=Re: NEXO Inquiry`}
                        onClick={() => void updateStatus(m.id, "replied")}
                        className="h-8 px-3 rounded-lg border border-white/15 bg-[#060D1A] text-white/80 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#EAB308]/50"
                      >
                        <Mail size={13} />
                        <span>Email</span>
                      </a>
                    )}
                    {st !== "read" && (
                      <button
                        type="button"
                        onClick={() => void updateStatus(m.id, "read")}
                        className="h-8 px-2.5 rounded-lg border border-white/10 bg-[#060D1A] text-white/70 hover:text-white text-xs inline-flex items-center gap-1 cursor-pointer"
                        title="Mark Read"
                      >
                        <Check size={13} />
                        <span>Read</span>
                      </button>
                    )}
                    {st !== "archived" && (
                      <button
                        type="button"
                        onClick={() => void updateStatus(m.id, "archived")}
                        className="h-8 px-2.5 rounded-lg border border-white/10 bg-[#060D1A] text-white/60 hover:text-white text-xs inline-flex items-center gap-1 cursor-pointer"
                        title="Archive"
                      >
                        <Archive size={13} />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-white/80 bg-[#060D1A] border border-white/[0.06] rounded-lg p-3.5 whitespace-pre-wrap">
                  {m.message}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
