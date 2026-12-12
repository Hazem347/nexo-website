import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const SUPABASE_URL = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  ""
).trim();
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ""
).trim();
const CLOUD_NAME = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "").trim();
const UPLOAD_PRESET = (
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "nexo_unsigned"
).trim();

const LEGACY_PROJECTS = [
  {
    slug: "paf-iast-lms",
    category: "web",
    title_fa: "اپلیکیشن موبایل PAF-IAST LMS",
    title_en: "PAF-IAST LMS Mobile App",
    summary_fa:
      "پلتفرم جامع آموزشی با رابط کاربری اختصاصی برای محصلین، شامل سیستم حاضری، کارنامه با QR Code و ماژول خوابگاه با GPS.",
    summary_en:
      "Comprehensive academic mobile platform using React Native + Expo with attendance tracking, QR transcripts, and GPS hostel check-in.",
    client_name: "Delivered Project",
    live_url: null,
    tech_stack: ["React Native", "Expo", "QR Verification", "GPS"],
    local_images: ["public/images/1.jpg"],
    display_order: 1,
    is_featured: true,
    status: "published",
  },
  {
    slug: "study-forge-ai",
    category: "ai",
    title_fa: "پلتفرم آموزشی هوش مصنوعی Study Forge",
    title_en: "Study Forge AI Learning Platform",
    summary_fa:
      "پلتفرم SaaS یادگیری مبتنی بر هوش مصنوعی با معلم هوشمند، تولید فلش‌کارت، آزمون، برنامه‌ریز درسی و پیگیری معدل.",
    summary_en:
      "Next.js AI-powered learning SaaS integrating an AI tutor, flashcard & quiz generation, smart study planner, and CGPA tracker.",
    client_name: "Delivered Project",
    live_url: "https://suforg.netlify.app",
    tech_stack: ["Next.js", "AI Tutor", "SaaS", "Analytics"],
    local_images: ["public/images/2.jpg"],
    display_order: 2,
    is_featured: true,
    status: "published",
  },
  {
    slug: "alghani-bakers",
    category: "web",
    title_fa: "Alghani Bakers — سیستم و وب‌سایت فروشگاهی",
    title_en: "Alghani Bakers — Website & Ordering System",
    summary_fa:
      "وب‌سایت فروشگاهی کامل برای نانوایی و شیرینی‌پزی الغنی، شامل نمایش محصولات، سفارش آنلاین و مدیریت سفارشات مشتریان.",
    summary_en:
      "Complete e-commerce website for Alghani Bakers featuring a product showcase, online ordering, and customer order management.",
    client_name: "Delivered Project",
    live_url: "https://www.alghanibakers.com",
    tech_stack: ["Next.js", "E-Commerce", "Order Management"],
    local_images: [
      "public/images/alghani1.png",
      "public/images/alghani2.png",
      "public/images/alghani3.png",
    ],
    display_order: 3,
    is_featured: true,
    status: "published",
  },
  {
    slug: "dm-battery-house",
    category: "web",
    title_fa: "DM Battery House — سیستم مدیریت انبار و فروش",
    title_en: "DM Battery House — Inventory & POS System",
    summary_fa:
      "سیستم تحت وب برای مدیریت انبار، ثبت فروش و کنترل موجودی فروشگاه باتری DM با داشبورد کامل گزارش‌گیری.",
    summary_en:
      "Web-based system for DM Battery House to manage inventory, record sales, and track stock with a full reporting dashboard.",
    client_name: "Delivered Project",
    live_url: "https://dmbatteryhouse.netlify.app/",
    tech_stack: ["Web POS", "Inventory ERP", "Reporting"],
    local_images: [
      "public/images/dm2.png",
      "public/images/dm3.png",
      "public/images/dm4.png",
    ],
    display_order: 4,
    is_featured: true,
    status: "published",
  },
  {
    slug: "desktop-pos-system",
    category: "web",
    title_fa: "سیستم POS دسکتاپ",
    title_en: "Desktop POS System",
    summary_fa:
      "اپلیکیشن دسکتاپ POS ساخته‌شده با .NET Framework برای مدیریت فروش، موجودی و مشتریان در محیط ویندوز.",
    summary_en:
      "Desktop POS application built with .NET Framework for managing sales, inventory, and customers in a Windows environment.",
    client_name: "Delivered Project",
    live_url: null,
    tech_stack: [".NET Framework", "Windows POS", "SQL"],
    local_images: [
      "public/images/pos1.png",
      "public/images/pos2.png",
      "public/images/pos3.png",
    ],
    display_order: 5,
    is_featured: true,
    status: "published",
  },
];

async function uploadToCloudinary(relPath) {
  const absPath = path.join(ROOT, relPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing local file: ${absPath}`);
  }
  const buffer = fs.readFileSync(absPath);
  const ext = path.extname(absPath).toLowerCase();
  const mime = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mime }), path.basename(absPath));
  form.append("upload_preset", UPLOAD_PRESET);
  form.append("folder", "nexo-portfolio");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  );
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Cloudinary HTTP ${res.status}: ${body}`);
  }
  const data = await res.json();
  return data.secure_url;
}

async function upsertProject(row) {
  const endpoint = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/portfolio_projects?on_conflict=slug`;
  const headers = {
    "User-Agent": "nexo-portfolio-migrator/1.0",
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  };
  if (SUPABASE_KEY.startsWith("eyJ")) {
    headers["Authorization"] = `Bearer ${SUPABASE_KEY}`;
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase HTTP ${res.status}: ${body}`);
  }
}

async function main() {
  if (!SUPABASE_URL || !SUPABASE_KEY || !CLOUD_NAME) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY/ANON_KEY, or NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in .env.local"
    );
    process.exit(1);
  }

  console.log(`Cloud Name: ${CLOUD_NAME} | Preset: ${UPLOAD_PRESET}`);

  for (const proj of LEGACY_PROJECTS) {
    console.log(`\n--- Migrating: ${proj.slug} ---`);
    const uploadedUrls = [];
    for (const imgPath of proj.local_images) {
      const url = await uploadToCloudinary(imgPath);
      uploadedUrls.push(url);
      console.log(`  Uploaded ${imgPath} -> ${url}`);
    }

    const row = {
      slug: proj.slug,
      category: proj.category,
      title_fa: proj.title_fa,
      title_en: proj.title_en,
      summary_fa: proj.summary_fa,
      summary_en: proj.summary_en,
      client_name: proj.client_name,
      live_url: proj.live_url,
      tech_stack: proj.tech_stack,
      cover_image_url: uploadedUrls[0] || null,
      gallery_urls: uploadedUrls,
      video_url: null,
      display_order: proj.display_order,
      is_featured: proj.is_featured,
      status: proj.status,
    };

    await upsertProject(row);
    console.log(`  Upserted slug "${proj.slug}" with ${uploadedUrls.length} photo(s).`);
  }

  console.log("\n=== Legacy portfolio migration complete! ===");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
