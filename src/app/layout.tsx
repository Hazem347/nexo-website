import type { Metadata } from "next";
import { Outfit, Vazirmatn } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteContentProvider } from "@/context/SiteContentContext";
import LenisProvider from "@/components/providers/LenisProvider";
import PublicShell from "@/components/layout/PublicShell";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const vazirmatn = Vazirmatn({ subsets: ["arabic"], variable: "--font-vazirmatn" });

const SITE_URL = "https://nexodigi.website";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NEXO | Digital Engineering, Custom Systems & Advisory",
    template: "%s | NEXO",
  },
  description:
    "Bespoke web platforms, mobile apps, POS & ERP, Sarrafi currency exchange systems, education LMS, WhatsApp automation, and Turkey university admission consulting.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "NEXO",
    title: "NEXO | Digital Engineering, Custom Systems & Advisory",
    description:
      "Bespoke web platforms, mobile apps, POS & ERP, Sarrafi currency exchange systems, education LMS, and Turkey university admission consulting.",
    locale: "fa_AF",
    alternateLocale: ["en_US"],
    images: [
      {
        url: "/images/logo1.png",
        width: 800,
        height: 400,
        alt: "NEXO Digital Agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXO | Digital Engineering, Custom Systems & Advisory",
    description:
      "Bespoke web platforms, mobile apps, POS & ERP, Sarrafi systems, and Turkey university admission consulting.",
    images: ["/images/logo1.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body
        className={`${outfit.variable} ${vazirmatn.variable} font-sans bg-[var(--background)] text-[var(--foreground)] min-h-screen flex flex-col antialiased selection:bg-gold/30 selection:text-white overflow-x-hidden`}
      >
        <LanguageProvider>
          <SiteContentProvider>
            <LenisProvider>
              <PublicShell>{children}</PublicShell>
            </LenisProvider>
          </SiteContentProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
