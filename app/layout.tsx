import type { Metadata } from "next";

import "./globals.css";

import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { getProfile, getSocialLinks } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "عرفات المقرعي — مصور فوتوغرافي",
    template: "%s | عرفات المقرعي",
  },
  description:
    "موقع المصور عرفات المقرعي — معرض أعمال فوتوغرافية احترافية، جلسات تصوير مخصصة، وتواصل مباشر لحجز جلسة تصوير.",
  keywords: [
    "مصور",
    "عرفات المقرعي",
    "تصوير فوتوغرافي",
    "جلسة تصوير",
    "portfolio",
    "Photographer Jeddah",
  ],
  openGraph: {
    title: "عرفات المقرعي — مصور فوتوغرافي",
    description:
      "معرض أعمال فوتوغرافية احترافية وجلسات تصوير مخصصة. تواصل لحجز جلسة تصويرك.",
    type: "website",
    locale: "ar_AR",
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
        {/* الوضع الداكن كوضع افتراضي، بدون توهج عند التحميل */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t!=='light':true;document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ink-950"
        >
          الذهاب إلى المحتوى
        </a>
        <ScrollProgress />
        <Navbar siteName={profile?.full_name ?? "عرفات المقرعي"} />
        <main id="main" className="min-h-[70vh]">
          {children}
        </main>
        <Footer profile={profile} socialLinks={socialLinks} />
      </body>
    </html>
  );
}
