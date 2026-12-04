import type { Metadata } from "next";

import "./globals.css";

import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { MobileBookingBar } from "@/components/site/MobileBookingBar";
import { I18nProvider } from "@/components/site/i18n";
import { JsonLd } from "@/components/site/JsonLd";
import { getProfile, getSocialLinks } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || undefined;

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: {
    default: "عرفات المقرعي — مصور فوتوغرافي",
    template: "%s | عرفات المقرعي",
  },
  description:
    "موقع المصور عرفات المقرعي — معرض أعمال فوتوغرافية احترافية في الفعاليات، الكواليس، الاحتفالات، والمؤتمرات، مع حجز مباشر وتواصل سهل.",
  keywords: [
    "مصور",
    "عرفات المقرعي",
    "تصوير فوتوغرافي",
    "تصوير فعاليات",
    "تصوير كواليس",
    "تصوير احتفالات",
    "تصوير مؤتمرات",
    "Photographer Jeddah",
  ],
  authors: [{ name: "عرفات المقرعي" }],
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
  openGraph: {
    type: "website",
    locale: "ar_SA",
    alternateLocale: ["en_US"],
    siteName: "عرفات المقرعي",
    title: "عرفات المقرعي — مصور فوتوغرافي",
    description:
      "معرض أعمال فوتوغرافية احترافية في الفعاليات والكواليس والاحتفالات والمؤتمرات. تواصل لحجز جلسة تصويرك.",
    url: SITE_URL,
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "عرفات المقرعي — مصور فوتوغرافي" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "عرفات المقرعي — مصور فوتوغرافي",
    description:
      "معرض أعمال فوتوغرافية احترافية في الفعاليات والكواليس والاحتفالات والمؤتمرات.",
    images: ["/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

// إيقاف التجميع للصفحات التي تعتمد على بيانات قاعدة البيانات
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, socialLinks] = await Promise.all([
    isSupabaseConfigured ? getProfile() : Promise.resolve(null),
    isSupabaseConfigured ? getSocialLinks() : Promise.resolve([]),
  ]);

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        {/* خط IBM Plex Sans Arabic من Google Fonts — خط عربيّ احترافي مرخّص */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* الوضع الداكن كوضع افتراضي + لغة/اتجاه من التفضيل المحفوظ، بلا توهج */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;var th=localStorage.getItem('theme');var dark=th?th!=='light':true;d.classList.toggle('dark',dark);var loc=localStorage.getItem('locale');if(loc==='en'){d.lang='en';d.dir='ltr';}else{d.lang='ar';d.dir='rtl';}}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-on-accent"
        >
          الذهاب إلى المحتوى
        </a>
        <JsonLd profile={profile} socialLinks={socialLinks} siteUrl={SITE_URL} />
        <I18nProvider>
          <ScrollProgress />
          <Navbar siteName={profile?.full_name ?? "عرفات المقرعي"} />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer profile={profile} socialLinks={socialLinks} />
          <MobileBookingBar />
        </I18nProvider>
      </body>
    </html>
  );
}
