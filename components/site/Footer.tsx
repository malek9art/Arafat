import Link from "next/link";
import type { Profile, SocialLink } from "@/lib/types";

export function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const year = new Date().getFullYear();

  const marqueeWords = [
    "تصوير فوتوغرافي",
    "الضوء واللحظة",
    "Portraits",
    "حكايات بصرية",
    "Editorial",
    "جدة، السعودية",
  ];

  return (
    <footer className="border-t border-fg/12 bg-bg">
      {/* شريط كلمات متحركة تحريري */}
      <div className="overflow-hidden border-b border-fg/12 py-5">
        <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10">
              {marqueeWords.map((word) => (
                <span
                  key={word + dup}
                  className="flex items-center gap-10 font-display text-sm font-medium tracking-wide text-fg/45"
                >
                  {word}
                  <span className="h-1.5 w-1.5 rounded-full bg-accent/50" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="container-luxe py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* الهوية */}
          <div className="flex flex-col gap-5">
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight transition-colors hover:text-accent">
              {profile?.full_name ?? "عرفات المقرعي"}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-fg/50">
              {profile?.tagline ||
                "مصور فوتوغرافي يختزل الضوء واللحظة في صور تبقى أثرًا طويلًا."}
            </p>
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/35">
              Photographer · Jeddah
            </p>
          </div>

          {/* التنقل */}
          <div className="flex flex-col gap-4">
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
              تصفح
            </p>
            <ul className="flex flex-col gap-3">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/portfolio", label: "الأعمال" },
                { href: "/about", label: "عن المصور" },
                { href: "/contact", label: "تواصل" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* التواصل */}
          <div className="flex flex-col gap-4">
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
              روابط التواصل
            </p>
            <ul className="flex flex-col gap-3">
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {link.platform}
                  </a>
                </li>
              ))}
              {profile?.whatsapp_url && (
                <li>
                  <a
                    href={profile.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    واتساب
                  </a>
                </li>
              )}
              {profile?.contact_email && (
                <li>
                  <a
                    href={`mailto:${profile.contact_email}`}
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {profile.contact_email}
                  </a>
                </li>
              )}
              {profile?.contact_phone && (
                <li>
                  <a
                    href={`tel:${profile.contact_phone}`}
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {profile.contact_phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-fg/12 pt-7 text-xs text-fg/40 md:flex-row md:items-center md:justify-between">
          <p>© {year} {profile?.full_name ?? "عرفات المقرعي"}. جميع الحقوق محفوظة.</p>
          <p className="font-display tracking-wide">صُمّم للاحتفاء بفن الصورة.</p>
        </div>
      </div>
    </footer>
  );
}
