"use client";

import * as React from "react";
import { Save } from "lucide-react";

import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import { updateProfile, updatePortrait } from "@/lib/actions/content";
import { actionErrorMessage, compressImageForUpload } from "@/lib/client-image";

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
}

export function SiteSettingsForm({ profile }: SiteSettingsFormProps) {
  const [loading, setLoading] = React.useState(false);
  const [portraitLoading, setPortraitLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [portraitUrl, setPortraitUrl] = React.useState(
    profile.portrait_path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/images/${profile.portrait_path}`
      : null
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await updateProfile(new FormData(e.currentTarget));
      setSuccess("تم حفظ الإعدادات بنجاح.");
      setTimeout(() => setSuccess(""), 3000);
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
      const path = await updatePortrait(fd);
      setPortraitUrl(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/images/${path}`
      );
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
    <form onSubmit={handleSubmit} className="space-y-10">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {success}
        </div>
      )}

      {/* الهوية */}
      <section>
        <h3 className="mb-5 text-lg font-medium tracking-wide">الهوية</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="full_name">الاسم</Label>
            <Input
              id="full_name"
              name="full_name"
              defaultValue={profile.full_name}
              required
            />
          </div>
          <div>
            <Label htmlFor="professional_title">المسمى المهني</Label>
            <Input
              id="professional_title"
              name="professional_title"
              defaultValue={profile.professional_title}
              required
            />
          </div>
        </div>
        <div className="mt-6">
          <Label htmlFor="tagline">عبارة مختصرة (Tagline)</Label>
          <Input
            id="tagline"
            name="tagline"
            defaultValue={profile.tagline ?? ""}
            placeholder="فلسفة مختصرة تظهر تحت اسمك"
          />
        </div>
      </section>

      {/* الصورة الشخصية */}
      <section>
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
      <section>
        <h3 className="mb-5 text-lg font-medium tracking-wide">محتوى الصفحات</h3>
        <div className="space-y-6">
          <div>
            <Label htmlFor="intro_home">نبذة الصفحة الرئيسية</Label>
            <Textarea
              id="intro_home"
              name="intro_home"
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
              placeholder={"جلسات تصوير شخصية\nتصوير أزياء\nتصوير سفر"}
            />
          </div>
          <div>
            <Label htmlFor="experience">الخبرات والإنجازات (سطر لكل بند)</Label>
            <Textarea
              id="experience"
              name="experience"
              rows={4}
              defaultValue={profile.experience.join("\n")}
              placeholder="اكتب هنا أي خبرات أو إنجازات مقدمة (فارغ افتراضيًا)"
            />
          </div>
        </div>
      </section>

      {/* بيانات التواصل */}
      <section>
        <h3 className="mb-5 text-lg font-medium tracking-wide">
          بيانات التواصل والروابط
        </h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact_email">البريد الإلكتروني</Label>
            <Input
              id="contact_email"
              name="contact_email"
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
              defaultValue={profile.contact_phone ?? ""}
              placeholder="05xxxxxxxx"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="whatsapp_url">رابط واتساب</Label>
            <Input
              id="whatsapp_url"
              name="whatsapp_url"
              defaultValue={profile.whatsapp_url ?? ""}
              placeholder="https://wa.me/9665xxxxxxx"
            />
          </div>
        </div>
      </section>

      {/* إعدادات الصفحة الرئيسية */}
      <section>
        <h3 className="mb-5 text-lg font-medium tracking-wide">
          إعدادات الصفحة الرئيسية
        </h3>
        <div className="space-y-6">
          <div>
            <Label htmlFor="hero_title">عنوان البطل (Hero)</Label>
            <Input
              id="hero_title"
              name="hero_title"
              defaultValue={profile.hero_title ?? ""}
              placeholder="اسم المصور أو عبارة مؤثرة"
            />
          </div>
          <div>
            <Label htmlFor="hero_subtitle">وصف البطل (Hero)</Label>
            <Textarea
              id="hero_subtitle"
              name="hero_subtitle"
              rows={3}
              defaultValue={profile.hero_subtitle ?? ""}
              placeholder="وصف إضافي يظهر في قسم البطل"
            />
          </div>
          <div>
            <Label htmlFor="hero_images">صور البطل (مسارات التخزين، سطر لكل صورة)</Label>
            <Textarea
              id="hero_images"
              name="hero_images"
              rows={3}
              defaultValue={profile.hero_images.join("\n")}
              placeholder="مسارات صور Storage (مثل project-id/xxx.jpg) — يمكن إضافتها من إدارة الصور"
            />
            <p className="mt-1.5 text-xs text-fg/45">
              اترك فارغًا لبطل كتابي أنيق عند عدم رفع صور.
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <Button type="submit" variant="solid" size="lg" disabled={loading}>
          {loading ? (
            "جارٍ الحفظ..."
          ) : (
            <>
              <Save className="h-4 w-4" />
              حفظ الإعدادات
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
