"use client";

import * as React from "react";
import { Check, Save } from "lucide-react";

import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import { updateProfile, updatePortrait } from "@/lib/actions/content";
import { actionErrorMessage, compressImageForUpload } from "@/lib/client-image";
import { cardImageUrl, portraitUrl as buildPortraitUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import { useUnsavedWarning } from "./useUnsavedWarning";
import { PROFILE_LIMITS } from "@/lib/limits";

const MAX_HERO = 6;

export interface HeroImageOption {
  storage_path: string;
  label: string;
}

interface SiteSettingsFormProps {
  profile: {
    full_name: string;
    professional_title: string;
    tagline: string | null;
    intro_home: string | null;
    bio: string | null;
    philosophy: string | null;
    services: string[];
    experience: string[];
    contact_email: string | null;
    contact_phone: string | null;
    whatsapp_url: string | null;
    hero_title: string | null;
    hero_subtitle: string | null;
    hero_images: string[];
    portrait_path: string | null;
  };
  /** صور المشاريع المتاحة لاختيار صور واجهة الصفحة الرئيسية */
  heroOptions?: HeroImageOption[];
}

export function SiteSettingsForm({ profile, heroOptions = [] }: SiteSettingsFormProps) {
  const [hero, setHero] = React.useState<string[]>(profile.hero_images);
  const [dirty, setDirty] = React.useState(false);
  useUnsavedWarning(dirty);
  const toggleHero = (path: string) => {
    setDirty(true);
    setHero((cur) =>
      cur.includes(path) ? cur.filter((p) => p !== path) : cur.length >= MAX_HERO ? cur : [...cur, path]
    );
  };
  const [loading, setLoading] = React.useState(false);
  const [portraitLoading, setPortraitLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [portraitUrl, setPortraitUrl] = React.useState(
    profile.portrait_path ? buildPortraitUrl(profile.portrait_path, 640) : null
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const form = e.currentTarget;
      form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      const res = await updateProfile(new FormData(form));
      if (res.ok) {
        setDirty(false);
        setSuccess("تم حفظ الإعدادات — التغييرات ظاهرة الآن في الموقع.");
        setTimeout(() => setSuccess(""), 4000);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setError(res.error);
        // التمرير إلى الحقل المسبّب للخطأ وتمييزه
        const field = res.field ? form.querySelector<HTMLElement>(`[name="${res.field}"]`) : null;
        if (field && field.getAttribute("type") !== "hidden") {
          field.setAttribute("aria-invalid", "true");
          field.scrollIntoView({ behavior: "smooth", block: "center" });
          field.focus({ preventScroll: true });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر حفظ الإعدادات. تحقّق من الحقول وحاول مرة أخرى."));
    } finally {
      setLoading(false);
    }
  };

  const handlePortrait = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setPortraitLoading(true);
    try {
      const fd = new FormData();
      fd.append("portrait", await compressImageForUpload(file, 2000));
      const res = await updatePortrait(fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setPortraitUrl(buildPortraitUrl(res.path, 640));
      setSuccess("تم تحديث الصورة الشخصية.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر رفع الصورة الشخصية. جرّب صورة أخرى أو أصغر حجمًا."));
    } finally {
      setPortraitLoading(false);
      e.target.value = "";
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onInput={(e) => {
        // رفع الصورة الشخصية يُحفظ فورًا ولا يُعدّ تغييرًا معلّقًا
        if ((e.target as HTMLInputElement).type !== "file") setDirty(true);
      }}
      className="space-y-10"
    >
      {error && (
        <div
          role="alert"
          className="sticky top-3 z-20 rounded-xl border border-red-500/40 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg dark:bg-red-950/95 dark:text-red-300"
        >
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {success}
        </div>
      )}

      {/* الهوية */}
      <section id="identity" className="scroll-mt-24">
        <h3 className="mb-5 text-lg font-medium tracking-wide">الهوية</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="full_name">الاسم</Label>
            <Input
              id="full_name"
              name="full_name"
              maxLength={100}
              defaultValue={profile.full_name}
              required
            />
          </div>
          <div>
            <Label htmlFor="professional_title">المسمى المهني</Label>
            <Input
              id="professional_title"
              name="professional_title"
              maxLength={150}
              defaultValue={profile.professional_title}
              placeholder="مثال: مصور فيديو"
              aria-describedby="professional_title-hint"
              required
            />
            <p id="professional_title-hint" className="mt-1.5 text-xs text-fg/45">
              يظهر فوق اسمك في الواجهة، وفي صفحة «عن المصور»، وعنوان الموقع في محركات البحث.
            </p>
          </div>
        </div>
        <div className="mt-6">
          <Label htmlFor="tagline">عبارة مختصرة (Tagline)</Label>
          <Input
            id="tagline"
            name="tagline"
            maxLength={300}
            defaultValue={profile.tagline ?? ""}
            placeholder="فلسفة مختصرة تظهر تحت اسمك"
          />
        </div>
      </section>

      {/* الصورة الشخصية */}
      <section id="portrait" className="scroll-mt-24">
        <h3 className="mb-5 text-lg font-medium tracking-wide">
          الصورة الشخصية
        </h3>
        <div className="flex items-center gap-6">
          {portraitUrl ? (
            <img
              src={portraitUrl}
              alt="صورة المصور الحالية"
              className="h-24 w-24 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-dashed border-fg/20 text-2xs text-fg/40">
              لا توجد صورة
            </div>
          )}
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              disabled={portraitLoading}
              onChange={handlePortrait}
              className="hidden"
            />
            <span className="inline-flex rounded-full border border-fg/15 px-5 py-2.5 text-sm text-fg/70 transition hover:border-accent/40 hover:text-accent">
              {portraitLoading ? "جارٍ الرفع..." : "تغيير الصورة"}
            </span>
          </label>
        </div>
      </section>

      {/* محتوى الصفحات */}
      <section id="pages" className="scroll-mt-24">
        <h3 className="mb-5 text-lg font-medium tracking-wide">محتوى الصفحات</h3>
        <div className="space-y-6">
          <div>
            <Label htmlFor="intro_home">نبذة الصفحة الرئيسية</Label>
            <Textarea
              id="intro_home"
              name="intro_home"
              maxLength={1000}
              rows={3}
              defaultValue={profile.intro_home ?? ""}
              placeholder="نبذة مختصرة تظهر في قسم «عن المصور» بالصفحة الرئيسية"
            />
          </div>
          <div>
            <Label htmlFor="bio">النص التعريفي (صفحة عن المصور)</Label>
            <Textarea
              id="bio"
              name="bio"
              maxLength={6000}
              rows={5}
              defaultValue={profile.bio ?? ""}
              placeholder="نبذة احترافية قابلة للتعديل تظهر في صفحة عن المصور"
            />
          </div>
          <div>
            <Label htmlFor="philosophy">الفلسفة والأسلوب</Label>
            <Textarea
              id="philosophy"
              name="philosophy"
              maxLength={6000}
              rows={5}
              defaultValue={profile.philosophy ?? ""}
              placeholder="تصف فلسفتك وأسلوبك في التصوير"
            />
          </div>

          <div>
            <Label htmlFor="services">أنواع التصوير (سطر لكل نوع)</Label>
            <Textarea
              id="services"
              name="services"
              rows={4}
              defaultValue={profile.services.join("\n")}
              placeholder={"تصوير المناسبات\nتصوير المؤتمرات والفعاليات\nتصوير الكواليس BTS"}
              aria-describedby="services-hint"
            />
            <p id="services-hint" className="mt-1.5 text-xs text-fg/45">
              اضغط Enter لبدء نوع جديد · حتى {PROFILE_LIMITS.services} سطرًا، وكل سطر حتى {PROFILE_LIMITS.serviceLine} حرف.
            </p>
          </div>
          <div>
            <Label htmlFor="experience">الخبرات والإنجازات (سطر لكل بند)</Label>
            <Textarea
              id="experience"
              name="experience"
              rows={4}
              defaultValue={profile.experience.join("\n")}
              aria-describedby="experience-hint"
              placeholder="اكتب هنا أي خبرات أو إنجازات مقدمة (فارغ افتراضيًا)"
            />
            <p id="experience-hint" className="mt-1.5 text-xs text-fg/45">
              حتى {PROFILE_LIMITS.experience} سطرًا، وكل سطر حتى {PROFILE_LIMITS.experienceLine} حرف.
            </p>
          </div>
        </div>
      </section>

      {/* بيانات التواصل */}
      <section id="contact" className="scroll-mt-24">
        <h3 className="mb-5 text-lg font-medium tracking-wide">
          بيانات التواصل والروابط
        </h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact_email">البريد الإلكتروني</Label>
            <Input
              id="contact_email"
              name="contact_email"
              maxLength={120}
              type="email"
              defaultValue={profile.contact_email ?? ""}
              placeholder="hello@example.com"
            />
          </div>
          <div>
            <Label htmlFor="contact_phone">رقم الهاتف</Label>
            <Input
              id="contact_phone"
              name="contact_phone"
              maxLength={30}
              defaultValue={profile.contact_phone ?? ""}
              placeholder="05xxxxxxxx"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="whatsapp_url">رقم واتساب</Label>
            <Input
              id="whatsapp_url"
              name="whatsapp_url"
              dir="ltr"
              inputMode="tel"
              defaultValue={profile.whatsapp_url ?? ""}
              placeholder="05XXXXXXXX"
            />
            <p className="mt-1.5 text-xs text-fg/45">
              اكتب الرقم فقط (05… أو ‎+966…) وسيتحوّل تلقائيًا إلى رابط محادثة wa.me.
            </p>
          </div>
        </div>
      </section>

      {/* إعدادات الصفحة الرئيسية */}
      <section id="hero" className="scroll-mt-24">
        <h3 className="mb-5 text-lg font-medium tracking-wide">
          إعدادات الصفحة الرئيسية
        </h3>
        <div className="space-y-6">
          <div>
            <Label htmlFor="hero_title">عنوان البطل (Hero)</Label>
            <Input
              id="hero_title"
              name="hero_title"
              maxLength={200}
              defaultValue={profile.hero_title ?? ""}
              placeholder="اسم المصور أو عبارة مؤثرة"
            />
          </div>
          <div>
            <Label htmlFor="hero_subtitle">وصف البطل (Hero)</Label>
            <Textarea
              id="hero_subtitle"
              name="hero_subtitle"
              maxLength={800}
              rows={3}
              defaultValue={profile.hero_subtitle ?? ""}
              placeholder="وصف إضافي يظهر في قسم البطل"
            />
          </div>
          <fieldset>
            <legend className="mb-1.5 block text-sm font-medium text-fg/80">
              صور الواجهة الرئيسية{" "}
              <span className="text-fg/45">({hero.length} من {MAX_HERO})</span>
            </legend>
            <p className="mb-3 text-xs text-fg/45">
              اضغط على الصور لاختيارها بالترتيب الذي تريده. تُعرض بالتناوب في أعلى الصفحة الرئيسية.
              اتركها بدون اختيار لواجهة كتابية أنيقة.
            </p>
            <input type="hidden" name="hero_images" value={hero.join("\n")} />
            {heroOptions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-fg/20 px-4 py-6 text-center text-sm text-fg/55">
                لا توجد صور بعد. ارفع صورًا داخل أي مشروع ثم عُد لاختيارها هنا.
              </p>
            ) : (
              <div className="grid max-h-[26rem] grid-cols-3 gap-2 overflow-y-auto rounded-xl border border-fg/10 p-2 sm:grid-cols-4">
                {heroOptions.map((opt) => {
                  const order = hero.indexOf(opt.storage_path);
                  const selected = order >= 0;
                  return (
                    <button
                      key={opt.storage_path}
                      type="button"
                      onClick={() => toggleHero(opt.storage_path)}
                      aria-pressed={selected}
                      title={opt.label}
                      disabled={!selected && hero.length >= MAX_HERO}
                      className={cn(
                        "relative overflow-hidden rounded-lg border-2 transition disabled:cursor-not-allowed disabled:opacity-40",
                        selected ? "border-accent" : "border-transparent hover:border-fg/30"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cardImageUrl(opt.storage_path, 300)}
                        alt={opt.label}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-full bg-accent px-1.5 text-2xs font-semibold text-on-accent">
                          <Check className="h-3 w-3" aria-hidden />
                          {order + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            {hero.length > 0 && (
              <button
                type="button"
                onClick={() => setHero([])}
                className="mt-2 text-xs text-fg/55 underline-offset-4 hover:text-fg hover:underline"
              >
                إلغاء اختيار كل الصور
              </button>
            )}
          </fieldset>
        </div>
      </section>

      {/* شريط حفظ ثابت أسفل الشاشة: الحفظ متاح من أي مكان في النموذج */}
      <div className="sticky bottom-3 z-20 mr-16 flex items-center justify-between gap-3 rounded-2xl border border-fg/12 bg-bg/95 px-4 py-3 shadow-lg backdrop-blur lg:mr-0">
        <p className="text-xs text-fg/60" aria-live="polite">
          {loading ? "جارٍ الحفظ…" : dirty ? "لديك تغييرات غير محفوظة" : "كل التغييرات محفوظة"}
        </p>
        <Button type="submit" variant="solid" size="md" disabled={loading}>
          <Save className="h-4 w-4" />
          {loading ? "جارٍ الحفظ…" : "حفظ"}
        </Button>
      </div>
    </form>
  );
}
