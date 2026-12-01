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

  return (
    <footer className="border-t border-[var(--fg)]/10 bg-[var(--bg)]/40">
      <div className="container-luxe py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <p className="text-2xl font-semibold tracking-wide">
              {profile?.full_name ?? "عرفات المقرعي"}
            </p>
            <p className="mt-2 text-sm text-[var(--fg)]/55">
              {profile?.professional_title ?? "مصور فوتوغرافي"}
            </p>
            {profile?.tagline && (
              <p className="mt-4 text-sm leading-relaxed text-[var(--fg)]/50">
                {profile.tagline}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4 sm:items-end">
            <div>
              <p className="mb-3 text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/45">
                روابط التواصل
              </p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[var(--fg)]/65 transition hover:text-accent"
                    >
                      {link.platform}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    href="/contact"
                    className="text-sm text-[var(--fg)]/65 transition hover:text-accent"
                  >
                    تواصل مباشر
                  </Link>
                </li>
                {profile?.whatsapp_url && (
                  <li>
                    <a
                      href={profile.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[var(--fg)]/65 transition hover:text-accent"
                    >
                      واتساب
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="text-sm text-[var(--fg)]/50">
              {profile?.contact_email && (
                <a
                  href={`mailto:${profile.contact_email}`}
                  className="block transition hover:text-accent"
                >
                  {profile.contact_email}
                </a>
              )}
              {profile?.contact_phone && (
                <a
                  href={`tel:${profile.contact_phone}`}
                  className="block transition hover:text-accent"
                >
                  {profile.contact_phone}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[var(--fg)]/10 pt-6 text-xs text-[var(--fg)]/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} {profile?.full_name ?? "عرفات المقرعي"}. جميع الحقوق محفوظة.</p>
          <p>صُمّم بعناية للاحتفاء بفن الصورة.</p>
        </div>
      </div>
    </footer>
  );
}
