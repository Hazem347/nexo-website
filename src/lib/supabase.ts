import { createBrowserClient } from "@supabase/ssr";
import { SupabaseClient } from "@supabase/supabase-js";

export type OpportunityCategory = "scholarship" | "admission" | "job" | "internship";
export type FundingType =
  | "fully_funded"
  | "partial"
  | "tuition_discount"
  | "self_funded"
  | "paid";

export interface Opportunity {
  id: string;
  slug: string;
  category: OpportunityCategory;
  country_fa: string;
  country_en: string;
  source_label_fa?: string;
  source_label_en?: string;
  source_name?: string | null;
  source_url?: string | null;
  title_fa: string;
  title_en: string;
  summary_fa: string;
  summary_en: string;
  details_fa: string;
  details_en: string;
  coverage_fa?: string;
  coverage_en?: string;
  degree_fa?: string;
  degree_en?: string;
  advisory_fee_fa?: string;
  advisory_fee_en?: string;
  funding_type: FundingType;
  deadline: string | null;
  is_rolling?: boolean;
  image_url: string | null;
  is_featured: boolean;
  status: "draft" | "published" | "archived";
  created_at: string;
}

export type ApplicationStage =
  | "received"
  | "document_review"
  | "submitted"
  | "final_decision";

export type ApplicationAdminStatus =
  | "received"
  | "reviewing"
  | "submitted"
  | "interview"
  | "approved"
  | "rejected";

export interface ApplicationStatusResult {
  tracking_code: string;
  full_name: string;
  opportunity_title?: string | null;
  opportunity_title_fa?: string | null;
  opportunity_title_en?: string | null;
  status?: string | null;
  stage?: ApplicationStage | string | null;
  advisor_notes_fa?: string | null;
  advisor_notes_en?: string | null;
  admin_note_fa?: string | null;
  admin_note_en?: string | null;
  updated_at: string;
}

export interface ApplicationAdminRow {
  id: string;
  tracking_code: string;
  opportunity_id: string | null;
  full_name: string;
  father_name: string | null;
  phone: string;
  email: string | null;
  education_level: string | null;
  gpa: string | null;
  document_url: string | null;
  notes: string | null;
  status?: ApplicationAdminStatus | string | null;
  stage?: string | null;
  advisor_notes_fa?: string | null;
  advisor_notes_en?: string | null;
  admin_note_fa?: string | null;
  admin_note_en?: string | null;
  created_at: string;
  updated_at?: string;
  opportunities?: {
    title_fa?: string | null;
    title_en?: string | null;
  } | null;
}

export type PortfolioCategory =
  | "web"
  | "ai"
  | "branding"
  | "marketing"
  | "admission_portal";

export interface PortfolioProject {
  id: string;
  slug: string;
  category: PortfolioCategory;
  title_fa: string;
  title_en: string;
  summary_fa: string;
  summary_en: string;
  client_name: string | null;
  live_url: string | null;
  tech_stack: string[] | string | null;
  cover_image_url: string | null;
  gallery_urls: string[] | null;
  video_url: string | null;
  display_order: number;
  is_featured: boolean;
  status?: "draft" | "published";
  created_at?: string;
}

export interface SiteContentRow {
  id?: string;
  key: string;
  label?: string | null;
  section?: string | null;
  value_fa: string | null;
  value_en: string | null;
  is_active: boolean;
  updated_at?: string;
}

export type ContactStatus = "new" | "read" | "replied" | "archived";

export interface ContactMessageRow {
  id: string;
  full_name: string;
  business_type: string | null;
  service_needed: string | null;
  message: string;
  phone?: string | null;
  email?: string | null;
  status?: ContactStatus | string;
  created_at: string;
}

export interface PageViewRow {
  id?: string;
  path: string;
  locale: string | null;
  referrer: string | null;
  created_at: string;
}

export type PerspectiveStatus = "pending" | "approved" | "rejected";

export interface ClientPerspectiveRow {
  id: string;
  full_name: string;
  role_or_company_fa?: string | null;
  role_or_company_en?: string | null;
  role_company?: string | null;
  service_tag?: "web" | "ai" | "branding" | "admissions" | "general" | string | null;
  service_category?: string | null;
  rating: number;
  quote_fa: string | null;
  quote_en: string | null;
  status: PerspectiveStatus;
  is_featured: boolean;
  created_at: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith("http") &&
    !supabaseUrl.includes("mock-project-id") &&
    !supabaseAnonKey.includes("mock-anon")
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createBrowserClient(supabaseUrl, supabaseAnonKey)
  : null;
