"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Briefcase,
  Megaphone,
  Mail,
  MessageSquareQuote,
  LogOut,
  RefreshCw,
  ExternalLink,
  Menu,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  ApplicationAdminRow,
  ClientPerspectiveRow,
  ContactMessageRow,
  Opportunity,
  PageViewRow,
  PortfolioProject,
  SiteContentRow,
  supabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import OverviewTab from "@/components/admin/OverviewTab";
import ApplicationsTab from "@/components/admin/ApplicationsTab";
import PortfolioTab from "@/components/admin/PortfolioTab";
import OpportunitiesTab from "@/components/admin/OpportunitiesTab";
import ContentTab from "@/components/admin/ContentTab";
import MessagesTab from "@/components/admin/MessagesTab";
import PerspectivesTab from "@/components/admin/PerspectivesTab";

type AdminTab =
  | "overview"
  | "applications"
  | "portfolio"
  | "opportunities"
  | "perspectives"
  | "content"
  | "messages";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("");
  const [loadingData, setLoadingData] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [pageViews, setPageViews] = useState<PageViewRow[]>([]);
  const [applications, setApplications] = useState<ApplicationAdminRow[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [perspectives, setPerspectives] = useState<ClientPerspectiveRow[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentRow[]>([]);
  const [messages, setMessages] = useState<ContactMessageRow[]>([]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const fetchAllData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoadingData(true);
    try {
      const [pvRes, appRes, portRes, oppRes, perspRes, scRes, msgRes] =
        await Promise.all([
          supabase
            .from("page_views")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(1000),
          supabase
            .from("applications")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("portfolio_projects")
            .select("*")
            .order("display_order", { ascending: true }),
          supabase
            .from("opportunities")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("client_perspectives")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("site_content").select("*"),
          supabase
            .from("contact_messages")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);

      if (pvRes.data) setPageViews(pvRes.data as PageViewRow[]);
      if (appRes.data) setApplications(appRes.data as ApplicationAdminRow[]);
      if (portRes.data) setPortfolio(portRes.data as PortfolioProject[]);
      if (oppRes.data) setOpportunities(oppRes.data as Opportunity[]);
      if (perspRes.data)
        setPerspectives(perspRes.data as ClientPerspectiveRow[]);
      if (scRes.data) setSiteContent(scRes.data as SiteContentRow[]);
      if (msgRes.data) setMessages(msgRes.data as ContactMessageRow[]);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function verifySession() {
      if (!isSupabaseConfigured || !supabase) {
        router.replace("/admin/login");
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      if (mounted) {
        setUserEmail(user.email || "Admin");
        setCheckingAuth(false);
        void fetchAllData();
      }
    }
    void verifySession();
    return () => {
      mounted = false;
    };
  }, [router, fetchAllData]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/admin/login");
    router.refresh();
  };

  const pendingPerspectivesCount = useMemo(
    () => perspectives.filter((p) => p.status === "pending").length,
    [perspectives]
  );

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Analytics & Overview",
      icon: <LayoutDashboard size={17} />,
    },
    {
      id: "applications",
      label: "Applications Desk",
      icon: <FileText size={17} />,
    },
    {
      id: "portfolio",
      label: "Portfolio Manager",
      icon: <FolderKanban size={17} />,
    },
    {
      id: "opportunities",
      label: "Opportunities",
      icon: <Briefcase size={17} />,
    },
    {
      id: "perspectives",
      label: "Client Perspectives",
      icon: <MessageSquareQuote size={17} />,
      badge: pendingPerspectivesCount,
    },
    {
      id: "content",
      label: "Announcements & Text",
      icon: <Megaphone size={17} />,
    },
    {
      id: "messages",
      label: "Contact Inbox",
      icon: <Mail size={17} />,
    },
  ];

  if (checkingAuth) {
    return (
      <div
        dir="ltr"
        className="min-h-screen bg-[#060D1A] flex items-center justify-center text-white/70 text-sm gap-2"
      >
        <Loader2 size={18} className="animate-spin text-[#EAB308]" />
        <span>Verifying NEXO Admin session...</span>
      </div>
    );
  }

  const activeTitle =
    navItems.find((n) => n.id === activeTab)?.label || "Command Center";

  return (
    <div dir="ltr" className="min-h-screen bg-[#060D1A] text-white flex">
      {/* Top-Right Animated Toast */}
      <AnimatePresence>
        {toastMsg && (() => {
          const isErr =
            toastMsg.startsWith("Error:") ||
            toastMsg.startsWith("Update failed:") ||
            toastMsg.startsWith("Delete failed:");
          return (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className={`fixed top-5 right-5 z-[100] rounded-xl px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white border ${
                isErr
                  ? "border-red-500/50 bg-[#1B0B12]"
                  : "border-[#EAB308]/40 bg-[#0A1324]"
              }`}
            >
              <CheckCircle2
                size={16}
                className={isErr ? "text-red-400 shrink-0" : "text-[#EAB308] shrink-0"}
              />
              <span>{toastMsg}</span>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-68 shrink-0 flex-col border-r border-white/[0.08] bg-[#0A1324] p-5 justify-between sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
            <Image
              src="/images/logo1.png"
              alt="NEXO"
              width={100}
              height={32}
              className="h-7 w-auto object-contain"
            />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EAB308]/15 text-[#EAB308] border border-[#EAB308]/30">
              ADMIN
            </span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#060D1A] font-bold"
                      : "text-white/70 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-active-nav"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#EAB308] z-0"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                        isActive
                          ? "bg-[#060D1A] text-[#EAB308]"
                          : "bg-[#EAB308] text-[#060D1A]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
          <div className="px-2 pb-1">
            <p className="text-[11px] text-white/45">Signed in as</p>
            <p className="text-xs text-white/85 truncate font-mono">
              {userEmail}
            </p>
          </div>
          <Link
            href="/"
            className="w-full h-9 px-3.5 rounded-lg border border-white/10 bg-[#060D1A] text-xs font-medium text-white/80 hover:text-[#EAB308] flex items-center justify-between whitespace-nowrap"
          >
            <span>View Public Site</span>
            <ExternalLink size={14} className="shrink-0" />
          </Link>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full h-9 px-3.5 rounded-lg border border-white/10 bg-[#060D1A] text-xs font-medium text-white/80 hover:text-red-400 hover:border-red-400/30 flex items-center justify-between whitespace-nowrap cursor-pointer"
          >
            <span>Sign Out</span>
            <LogOut size={14} className="shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#060D1A]/90 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-lg border border-white/15 bg-[#0A1324] text-white cursor-pointer"
              aria-label="Toggle admin menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-white">
              {activeTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => void fetchAllData()}
            disabled={loadingData}
            className="h-9 px-3.5 rounded-lg border border-white/15 bg-[#0A1324] hover:border-[#EAB308]/50 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw
              size={14}
              className={
                loadingData ? "animate-spin text-[#EAB308]" : "text-[#EAB308]"
              }
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-b border-white/[0.08] bg-[#0A1324] p-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  item.id === activeTab
                    ? "bg-[#EAB308] text-[#060D1A] font-bold"
                    : "text-white/75"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAB308] text-[#060D1A]">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
            <div className="pt-2 border-t border-white/[0.08] flex gap-2">
              <Link
                href="/"
                className="flex-1 h-9 rounded-lg border border-white/15 text-xs text-white/80 flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>Public Site</span>
                <ExternalLink size={13} />
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex-1 h-9 rounded-lg border border-red-400/30 text-xs text-red-300 flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>Sign Out</span>
                <LogOut size={13} />
              </button>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-8 flex-1">
          {activeTab === "overview" && (
            <OverviewTab
              pageViews={pageViews}
              applications={applications}
              messages={messages}
              opportunities={opportunities}
              portfolio={portfolio}
              perspectives={perspectives}
            />
          )}
          {activeTab === "applications" && (
            <ApplicationsTab
              applications={applications}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}
          {activeTab === "portfolio" && (
            <PortfolioTab
              projects={portfolio}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}
          {activeTab === "opportunities" && (
            <OpportunitiesTab
              opportunities={opportunities}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}
          {activeTab === "perspectives" && (
            <PerspectivesTab
              perspectives={perspectives}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}
          {activeTab === "content" && (
            <ContentTab
              rows={siteContent}
              onRefresh={fetchAllData}
              onToast={showToast}
            />
          )}
          {activeTab === "messages" && (
            <MessagesTab messages={messages} onRefresh={fetchAllData} />
          )}
        </main>
      </div>
    </div>
  );
}
