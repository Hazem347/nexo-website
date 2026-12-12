import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type OpportunityCategory = "scholarship" | "admission" | "job";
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
  title_fa: string;
  title_en: string;
  summary_fa: string;
  summary_en: string;
  details_fa: string;
  details_en: string;
  funding_type: FundingType;
  deadline: string | null;
  is_rolling?: boolean;
  source_label_fa?: string;
  source_label_en?: string;
  coverage_fa?: string;
  coverage_en?: string;
  degree_fa?: string;
  degree_en?: string;
  advisory_fee_fa?: string;
  advisory_fee_en?: string;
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

export interface ApplicationStatusResult {
  tracking_code: string;
  full_name: string;
  opportunity_title_fa: string | null;
  opportunity_title_en: string | null;
  stage: ApplicationStage;
  admin_note_fa: string | null;
  admin_note_en: string | null;
  updated_at: string;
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
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
