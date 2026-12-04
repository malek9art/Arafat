/**
 * سجل منصات التواصل الاجتماعي — مصدر واحد للوحة التحكم والموقع.
 * يُخزَّن في قاعدة البيانات مفتاح المنصة (مثل "instagram") في عمود platform.
 */

export type SocialPlatformKey =
  | "instagram"
  | "x"
  | "tiktok"
  | "snapchat"
  | "youtube"
  | "facebook"
  | "linkedin"
  | "behance"
  | "whatsapp"
  | "telegram"
  | "threads"
  | "pinterest"
  | "vimeo"
  | "website";

export interface SocialPlatform {
  key: SocialPlatformKey;
  /** الاسم المعروض (يُعرض كما هو في اللغتين لأنه اسم علامة تجارية) */
  label: string;
  labelAr: string;
  /** بادئة الرابط لتكوينه من اسم المستخدم */
  prefix?: string;
  /** نص المساعدة داخل الحقل */
  placeholder: string;
  /** النطاقات المقبولة لهذا النوع (للتحقق من صحة الرابط) */
  hosts: string[];
  /** يمكن إضافته أكثر من مرة */
  multiple?: boolean;
}

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  { key: "instagram", label: "Instagram", labelAr: "إنستغرام", prefix: "https://instagram.com/", placeholder: "username", hosts: ["instagram.com", "instagr.am"] },
  { key: "x", label: "X", labelAr: "إكس (تويتر)", prefix: "https://x.com/", placeholder: "username", hosts: ["x.com", "twitter.com"] },
  { key: "tiktok", label: "TikTok", labelAr: "تيك توك", prefix: "https://www.tiktok.com/@", placeholder: "username", hosts: ["tiktok.com"] },
  { key: "snapchat", label: "Snapchat", labelAr: "سناب شات", prefix: "https://www.snapchat.com/add/", placeholder: "username", hosts: ["snapchat.com"] },
  { key: "youtube", label: "YouTube", labelAr: "يوتيوب", prefix: "https://www.youtube.com/@", placeholder: "channel", hosts: ["youtube.com", "youtu.be"] },
  { key: "whatsapp", label: "WhatsApp", labelAr: "واتساب", prefix: "https://wa.me/", placeholder: "9665XXXXXXXX", hosts: ["wa.me", "whatsapp.com", "api.whatsapp.com"] },
  { key: "facebook", label: "Facebook", labelAr: "فيسبوك", prefix: "https://facebook.com/", placeholder: "page", hosts: ["facebook.com", "fb.com", "fb.me"] },
  { key: "linkedin", label: "LinkedIn", labelAr: "لينكدإن", prefix: "https://www.linkedin.com/in/", placeholder: "username", hosts: ["linkedin.com"] },
  { key: "behance", label: "Behance", labelAr: "بيهانس", prefix: "https://www.behance.net/", placeholder: "username", hosts: ["behance.net"] },
  { key: "telegram", label: "Telegram", labelAr: "تيليجرام", prefix: "https://t.me/", placeholder: "username", hosts: ["t.me", "telegram.me"] },
  { key: "threads", label: "Threads", labelAr: "ثريدز", prefix: "https://www.threads.net/@", placeholder: "username", hosts: ["threads.net", "threads.com"] },
  { key: "pinterest", label: "Pinterest", labelAr: "بنترست", prefix: "https://pinterest.com/", placeholder: "username", hosts: ["pinterest.com", "pin.it"] },
  { key: "vimeo", label: "Vimeo", labelAr: "فيميو", prefix: "https://vimeo.com/", placeholder: "username", hosts: ["vimeo.com"] },
  { key: "website", label: "Website", labelAr: "موقع إلكتروني", placeholder: "https://example.com", hosts: [], multiple: true },
];

const BY_KEY = new Map(SOCIAL_PLATFORMS.map((p) => [p.key, p]));

export function isPlatformKey(v: string): v is SocialPlatformKey {
  return BY_KEY.has(v as SocialPlatformKey);
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "").replace(/^m\./, "").toLowerCase();
  } catch {
    return null;
  }
}

/** اكتشاف المنصة من الرابط (للروابط القديمة المخزنة بأسماء حرة) */
export function detectPlatform(url: string): SocialPlatform | null {
  const host = hostOf(url);
  if (!host) return null;
  return (
    SOCIAL_PLATFORMS.find((p) =>
      p.hosts.some((h) => host === h || host.endsWith(`.${h}`))
    ) ?? null
  );
}

/**
 * بيانات المنصة لعرض رابط محفوظ — يدعم المفاتيح الجديدة والأسماء الحرة القديمة
 * (مثل "Instagram") ويكتشف من الرابط عند الحاجة.
 */
export function platformMeta(platform: string, url?: string): SocialPlatform {
  const raw = (platform ?? "").trim();
  const key = raw.toLowerCase();
  if (isPlatformKey(key)) return BY_KEY.get(key)!;
  const byName = SOCIAL_PLATFORMS.find(
    (p) => p.label.toLowerCase() === key || p.labelAr === raw || (key === "twitter" && p.key === "x")
  );
  if (byName) return byName;
  const detected = url ? detectPlatform(url) : null;
  if (detected) return detected;
  return { ...BY_KEY.get("website")!, label: raw || "Website", labelAr: raw || "موقع إلكتروني" };
}

/**
 * تحويل ما يكتبه المدير (اسم مستخدم، @اسم، رقم، أو رابط كامل) إلى رابط كامل.
 */
export function buildSocialUrl(key: SocialPlatformKey, input: string): string {
  const p = BY_KEY.get(key)!;
  let v = (input ?? "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  // نطاق مكتوب بدون بروتوكول (instagram.com/name أو example.com)
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(v) && (key === "website" || p.hosts.some((h) => v.toLowerCase().replace(/^www\./, "").startsWith(h)))) {
    return `https://${v}`;
  }
  if (!p.prefix) return `https://${v}`;

  if (key === "whatsapp") {
    let digits = v.replace(/[^\d]/g, "");
    if (digits.startsWith("00")) digits = digits.slice(2);
    // رقم سعودي محلي 05XXXXXXXX ← 9665XXXXXXXX
    if (/^05\d{8}$/.test(digits)) digits = `966${digits.slice(1)}`;
    return `${p.prefix}${digits}`;
  }

  v = v.replace(/^@+/, "").replace(/\s+/g, "");
  return `${p.prefix}${v}`;
}

/** هل الرابط يتبع نطاق المنصة المختارة؟ */
export function urlMatchesPlatform(key: SocialPlatformKey, url: string): boolean {
  const p = BY_KEY.get(key)!;
  if (!p.hosts.length) return true;
  const host = hostOf(url);
  if (!host) return false;
  return p.hosts.some((h) => host === h || host.endsWith(`.${h}`));
}

/** عرض مختصر للرابط (اسم المستخدم أو النطاق) */
export function prettySocialHandle(key: SocialPlatformKey, url: string): string {
  const p = BY_KEY.get(key);
  if (p?.prefix && url.startsWith(p.prefix)) {
    const rest = url.slice(p.prefix.length).replace(/\/$/, "");
    if (key === "whatsapp") return `+${rest}`;
    return rest ? `@${rest.replace(/^@/, "")}` : url;
  }
  try {
    const u = new URL(url);
    return (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/$/, "");
  } catch {
    return url;
  }
}
