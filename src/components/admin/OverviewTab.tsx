"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Eye,
  FileText,
  Clock,
  Briefcase,
  FolderKanban,
  MessageSquareQuote,
} from "lucide-react";
import {
  ApplicationAdminRow,
  ClientPerspectiveRow,
  ContactMessageRow,
  Opportunity,
  PageViewRow,
  PortfolioProject,
} from "@/lib/supabase";

interface OverviewTabProps {
  pageViews: PageViewRow[];
  applications: ApplicationAdminRow[];
  messages: ContactMessageRow[];
  opportunities: Opportunity[];
  portfolio: PortfolioProject[];
  perspectives: ClientPerspectiveRow[];
}

function CountUpNumber({ target }: { target: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 650;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return <span className="tabular-nums">{val}</span>;
}

export default function OverviewTab({
  pageViews,
  applications,
  messages,
  opportunities,
  portfolio,
  perspectives,
}: OverviewTabProps) {
  const [hoveredDay, setHoveredDay] = useState<{
    label: string;
    views: number;
    apps: number;
  } | null>(null);

  const stats = useMemo(() => {
    const now = Date.now();
    const d7 = now - 7 * 24 * 60 * 60 * 1000;
    const d30 = now - 30 * 24 * 60 * 60 * 1000;

    const views7d = pageViews.filter(
      (v) => new Date(v.created_at).getTime() >= d7
    ).length;
    const views30d = pageViews.filter(
      (v) => new Date(v.created_at).getTime() >= d30
    ).length;

    const pendingApps = applications.filter((a) => {
      const st = (a.status || a.stage || "received").toLowerCase();
      return st === "received" || st === "reviewing" || st === "document_review";
    }).length;

    const pendingPerspectives = perspectives.filter(
      (p) => p.status === "pending"
    ).length;

    const publishedOpps = opportunities.filter(
      (o) => o.status === "published"
    ).length;

    const publishedPortfolio = portfolio.filter(
      (p) => p.status !== "draft"
    ).length;

    return {
      views7d,
      views30d,
      totalApps: applications.length,
      pendingApps,
      pendingPerspectives,
      publishedOpps,
      publishedPortfolio,
    };
  }, [pageViews, applications, perspectives, opportunities, portfolio]);

  const activity14d = useMemo(() => {
    const days: { key: string; label: string; views: number; apps: number }[] =
      [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      days.push({ key, label, views: 0, apps: 0 });
    }
    const dayMap = new Map(days.map((d) => [d.key, d]));

    for (const v of pageViews) {
      const k = (v.created_at || "").slice(0, 10);
      const item = dayMap.get(k);
      if (item) item.views += 1;
    }
    for (const a of applications) {
      const k = (a.created_at || "").slice(0, 10);
      const item = dayMap.get(k);
      if (item) item.apps += 1;
    }
    return days;
  }, [pageViews, applications]);

  const maxBar = useMemo(
    () => Math.max(1, ...activity14d.map((d) => Math.max(d.views, d.apps))),
    [activity14d]
  );

  const topPages = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const v of pageViews) {
      counts[v.path] = (counts[v.path] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [pageViews]);

  const recentFeed = useMemo(() => {
    const appItems = applications.slice(0, 5).map((a) => ({
      id: `app-${a.id}`,
      type: "Application",
      title: `${a.full_name} (${a.tracking_code})`,
      sub: a.status || a.stage || "received",
      time: a.created_at,
    }));
    const msgItems = messages.slice(0, 5).map((m) => ({
      id: `msg-${m.id}`,
      type: "Inquiry",
      title: m.full_name,
      sub: m.service_needed || "General",
      time: m.created_at,
    }));
    return [...appItems, ...msgItems]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 6);
  }, [applications, messages]);

  const kpis = [
    {
      label: "Page Views (7d / 30d)",
      value: (
        <>
          <CountUpNumber target={stats.views7d} />
          <span className="text-white/35 mx-1.5 font-normal">/</span>
          <CountUpNumber target={stats.views30d} />
        </>
      ),
      icon: <Eye size={18} className="text-[#EAB308]" />,
    },
    {
      label: "Total Applications",
      value: <CountUpNumber target={stats.totalApps} />,
      icon: <FileText size={18} className="text-[#EAB308]" />,
    },
    {
      label: "Pending Applications",
      value: <CountUpNumber target={stats.pendingApps} />,
      icon: <Clock size={18} className="text-[#EAB308]" />,
    },
    {
      label: "Published Opportunities",
      value: <CountUpNumber target={stats.publishedOpps} />,
      icon: <Briefcase size={18} className="text-[#EAB308]" />,
    },
    {
      label: "Portfolio Projects",
      value: <CountUpNumber target={stats.publishedPortfolio} />,
      icon: <FolderKanban size={18} className="text-[#EAB308]" />,
    },
    {
      label: "Pending Perspectives",
      value: <CountUpNumber target={stats.pendingPerspectives} />,
      icon: <MessageSquareQuote size={18} className="text-[#EAB308]" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Staggered KPI Cards */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.04 } },
        }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {kpis.map((kpi) => (
          <motion.div
            key={kpi.label}
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
            }}
            whileHover={{ y: -2 }}
            className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 flex items-center justify-between shadow-lg"
          >
            <div>
              <p className="text-xs text-white/55 mb-1.5">{kpi.label}</p>
              <p className="text-2xl font-extrabold text-white tabular-nums">
                {kpi.value}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#060D1A]/90 border border-white/10 flex items-center justify-center">
              {kpi.icon}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* 14-Day Activity Chart with Interactive Tooltip */}
      <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-white">
              14-Day Activity Overview
            </h2>
            <p className="text-xs text-white/50">
              {hoveredDay
                ? `${hoveredDay.label}: ${hoveredDay.views} views • ${hoveredDay.apps} applications`
                : "Hover any day bar to inspect daily page views vs. applications"}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-white/75">
              <span className="w-2.5 h-2.5 rounded-sm bg-white/35" />
              Page Views
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#EAB308]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EAB308]" />
              Applications
            </span>
          </div>
        </div>

        <div className="grid grid-cols-14 gap-1.5 sm:gap-2 items-end h-44 pt-4 border-b border-white/[0.08] pb-2">
          {activity14d.map((d, idx) => {
            const vHeight = Math.max(4, Math.round((d.views / maxBar) * 100));
            const aHeight = Math.max(
              d.apps > 0 ? 8 : 2,
              Math.round((d.apps / maxBar) * 100)
            );
            return (
              <div
                key={d.key}
                onMouseEnter={() => setHoveredDay(d)}
                onMouseLeave={() => setHoveredDay(null)}
                className="flex flex-col items-center justify-end h-full gap-1 group relative cursor-crosshair"
              >
                <div className="w-full flex items-end justify-center gap-0.5 h-full">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${vHeight}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.02 }}
                    className="w-1/2 bg-white/25 group-hover:bg-white/55 rounded-t-sm transition-colors"
                  />
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${aHeight}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.02 + 0.05 }}
                    className="w-1/2 bg-[#EAB308]/80 group-hover:bg-[#EAB308] rounded-t-sm transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-white/45 mt-2 font-mono">
          <span>{activity14d[0]?.label}</span>
          <span>{activity14d[6]?.label}</span>
          <span>{activity14d[13]?.label}</span>
        </div>
      </div>

      {/* Top Visited Pages + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6">
          <h3 className="text-base font-bold text-white mb-4">
            Top Visited Pages
          </h3>
          {topPages.length === 0 ? (
            <p className="text-xs text-white/50">No page views recorded yet.</p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {topPages.map(([path, count]) => (
                <div
                  key={path}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span className="font-mono text-white/80 text-xs sm:text-sm">
                    {path}
                  </span>
                  <span className="font-bold text-[#EAB308] tabular-nums">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/[0.08] border-t-white/15 bg-gradient-to-b from-[#0D172A] to-[#08101E] p-6">
          <h3 className="text-base font-bold text-white mb-4">
            Recent Activity Feed
          </h3>
          {recentFeed.length === 0 ? (
            <p className="text-xs text-white/50">No recent activity yet.</p>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {recentFeed.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-white/50">
                      {item.type} • {item.sub}
                    </p>
                  </div>
                  <span className="text-[11px] text-white/45 shrink-0 font-mono">
                    {new Date(item.time).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
