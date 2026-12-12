import { PortfolioProject } from "@/lib/supabase";

export const LEGACY_PORTFOLIO_PROJECTS: Omit<PortfolioProject, "id" | "created_at">[] = [
  {
    slug: "paf-iast-lms",
    category: "web",
    title_fa: "اپلیکیشن موبایل PAF-IAST LMS",
    title_en: "PAF-IAST LMS Mobile App",
    summary_fa:
      "پلتفرم جامع آموزشی با رابط کاربری اختصاصی برای محصلین، شامل سیستم حاضری، کارنامه با QR Code و ماژول خوابگاه با GPS.",
    summary_en:
      "Comprehensive academic mobile platform using React Native + Expo with attendance tracking, QR transcripts, and GPS hostel check-in.",
    client_name: "PAF-IAST",
    live_url: null,
    tech_stack: ["React Native", "Expo", "QR Verification", "GPS"],
    cover_image_url: "/images/1.jpg",
    gallery_urls: [],
    video_url: null,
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
    client_name: "Study Forge",
    live_url: "https://suforg.netlify.app",
    tech_stack: ["Next.js", "AI Tutor", "SaaS", "Analytics"],
    cover_image_url: "/images/2.jpg",
    gallery_urls: [],
    video_url: null,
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
    client_name: "Alghani Bakers",
    live_url: "https://www.alghanibakers.com",
    tech_stack: ["Next.js", "E-Commerce", "Order Management"],
    cover_image_url: "/images/alghani1.png",
    gallery_urls: ["/images/alghani2.png", "/images/alghani3.png"],
    video_url: null,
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
    client_name: "DM Battery House",
    live_url: "https://dmbatteryhouse.netlify.app/",
    tech_stack: ["Web POS", "Inventory ERP", "Reporting"],
    cover_image_url: "/images/dm2.png",
    gallery_urls: ["/images/dm3.png", "/images/dm4.png"],
    video_url: null,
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
    client_name: "Retail Clients",
    live_url: null,
    tech_stack: [".NET Framework", "Windows POS", "SQL"],
    cover_image_url: "/images/pos1.png",
    gallery_urls: ["/images/pos2.png", "/images/pos3.png"],
    video_url: null,
    display_order: 5,
    is_featured: false,
    status: "published",
  },
];
