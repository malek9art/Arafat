import type { Profile, SocialLink } from "@/lib/types";

/**
 * بيانات منظَّمة (Schema.org) لتحسين ظهور الموقع في محركات البحث.
 * لا تُخترَع أي روابط أو إنجازات — تُستخدم البيانات المتوفرة فقط.
 */
export function JsonLd({
  profile,
  socialLinks,
  siteUrl,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
  siteUrl?: string;
}) {
  const name = profile?.full_name ?? "عرفات المقرعي";
  const jobTitle = profile?.professional_title ?? "مصور فوتوغرافي";
  const description =
    profile?.tagline ||
    "مصور فوتوغرافي متخصص في الفعاليات، الكواليس، الاحتفالات، والمؤتمرات.";

  const sameAs = socialLinks
    .map((l) => l.url)
    .filter((u) => /^https?:\/\//.test(u));

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": siteUrl ? `${siteUrl}/#person` : "#person",
        name,
        jobTitle,
        description,
        knowsAbout: [
          "تصوير الفعاليات",
          "تصوير الكواليس",
          "تصوير الاحتفالات",
          "تصوير المؤتمرات",
        ],
        ...(siteUrl ? { url: siteUrl, image: `${siteUrl}/og-default.png` } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": siteUrl ? `${siteUrl}/#website` : "#website",
        name,
        ...(siteUrl ? { url: siteUrl } : {}),
        inLanguage: "ar",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
