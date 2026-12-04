"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Check,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  Loader2,
} from "lucide-react";

import { Button, Label } from "@/components/ui/primitives";
import { SocialIcon } from "@/components/site/SocialIcon";
import {
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
  moveSocialLink,
} from "@/lib/actions/content";
import {
  SOCIAL_PLATFORMS,
  buildSocialUrl,
  platformMeta,
  prettySocialHandle,
  type SocialPlatformKey,
} from "@/lib/social";
import type { SocialLink } from "@/lib/types";
import { cn } from "@/lib/utils";

type Result = { ok: true } | { ok: false; error: string };

/* ------------------------------------------------------------------
 * اختيار المنصة (شبكة أيقونات بنمط أزرار راديو)
 * ------------------------------------------------------------------ */
function PlatformPicker({
  value,
  onChange,
  taken,
  name,
}: {
  value: SocialPlatformKey | null;
  onChange: (k: SocialPlatformKey) => void;
  taken: Set<string>;
  name: string;
}) {
  return (
    <fieldset>
      <legend className="label-base">اختر المنصة</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
        {SOCIAL_PLATFORMS.map((p) => {
          const isTaken = !p.multiple && taken.has(p.key) && value !== p.key;
          const selected = value === p.key;
          return (
            <label
              key={p.key}
              className={cn(
                "relative flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs transition focus-within:ring-2 focus-within:ring-accent",
                selected
                  ? "border-accent bg-accent/10 text-fg"
                  : "border-fg/12 text-fg/70 hover:border-fg/30 hover:text-fg",
                isTaken && "cursor-not-allowed opacity-40 hover:border-fg/12"
              )}
              title={isTaken ? `${p.labelAr} مضاف مسبقًا` : p.labelAr}
            >
              <input
                type="radio"
                name={name}
                value={p.key}
                checked={selected}
                disabled={isTaken}
                onChange={() => onChange(p.key)}
                className="sr-only"
              />
              <SocialIcon platform={p.key} className={cn("h-5 w-5", selected && "text-accent")} />
              <span className="leading-tight">{p.labelAr}</span>
              {isTaken && (
                <Check className="absolute end-1.5 top-1.5 h-3 w-3 text-emerald-500" aria-label="مضاف" />
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------
 * حقل الحساب مع البادئة ومعاينة الرابط النهائي
 * ------------------------------------------------------------------ */
function HandleField({
  platform,
  value,
  onChange,
  id,
}: {
  platform: SocialPlatformKey | null;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  const meta = platform ? SOCIAL_PLATFORMS.find((p) => p.key === platform)! : null;
  const preview = platform && value.trim() ? buildSocialUrl(platform, value) : "";
  const label =
    platform === "whatsapp"
      ? "رقم واتساب"
      : platform === "website"
        ? "رابط الموقع"
        : "اسم المستخدم أو الرابط";

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div
        dir="ltr"
        className={cn(
          "flex items-stretch overflow-hidden rounded-lg border border-fg/15 transition focus-within:border-accent/60 focus-within:ring-1 focus-within:ring-accent/30",
          !platform && "opacity-50"
        )}
      >
        {meta?.prefix && (
          <span className="hidden select-none items-center whitespace-nowrap border-r border-fg/10 bg-fg/[0.04] px-3 text-xs text-fg/50 sm:flex">
            {meta.prefix.replace(/^https:\/\//, "")}
          </span>
        )}
        <input
          id={id}
          name="url"
          required
          disabled={!platform}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode={platform === "whatsapp" ? "tel" : platform === "website" ? "url" : "text"}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          placeholder={meta ? meta.placeholder : "اختر المنصة أولًا"}
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-left text-sm text-fg outline-none placeholder:text-fg/40"
          aria-describedby={`${id}-hint`}
        />
      </div>
      <p id={`${id}-hint`} className="mt-1.5 min-h-[1.25rem] break-all text-xs text-fg/50" dir="auto">
        {preview ? (
          <>
            الرابط النهائي: <span dir="ltr" className="text-fg/75">{preview}</span>
          </>
        ) : platform === "whatsapp" ? (
          "اكتب الرقم مع رمز الدولة، أو بصيغة 05XXXXXXXX وسيُحوَّل تلقائيًا."
        ) : platform && platform !== "website" ? (
          "يكفي اسم المستخدم — أو الصق الرابط الكامل."
        ) : null}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------
 * المدير الرئيسي
 * ------------------------------------------------------------------ */
export function SocialLinksManager({ links }: { links: SocialLink[] }) {
  const router = useRouter();
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const [platform, setPlatform] = React.useState<SocialPlatformKey | null>(null);
  const [handle, setHandle] = React.useState("");

  const taken = React.useMemo(
    () => new Set(links.map((l) => platformMeta(l.platform, l.url).key)),
    [links]
  );

  const run = async (key: string, fn: () => Promise<Result>, success?: string) => {
    setBusy(key);
    setError("");
    setNotice("");
    try {
      const res = await fn();
      if (!res.ok) {
        setError(res.error);
        return false;
      }
      if (success) setNotice(success);
      router.refresh();
      return true;
    } catch {
      setError("حدث خطأ غير متوقع. حاول مرة أخرى.");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!platform) {
      setError("اختر المنصة أولًا.");
      return;
    }
    const fd = new FormData();
    fd.set("platform", platform);
    fd.set("url", handle);
    const ok = await run("create", () => createSocialLink(fd), "تمت إضافة الرابط.");
    if (ok) {
      setPlatform(null);
      setHandle("");
    }
  };

  return (
    <div className="space-y-6">
      <div aria-live="polite">
        {error && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
        {notice && !error && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
            {notice}
          </div>
        )}
      </div>

      {/* إضافة رابط */}
      <form onSubmit={handleCreate} className="space-y-5 rounded-2xl border border-fg/10 bg-bg/40 p-5">
        <h4 className="text-sm font-medium tracking-wide">إضافة حساب تواصل</h4>
        <PlatformPicker
          name="new-platform"
          value={platform}
          onChange={(k) => {
            setPlatform(k);
            setError("");
          }}
          taken={taken}
        />
        <HandleField id="sl-new" platform={platform} value={handle} onChange={setHandle} />
        <div className="flex justify-end">
          <Button type="submit" variant="gold" size="sm" disabled={!platform || !handle.trim() || busy === "create"}>
            {busy === "create" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            إضافة الحساب
          </Button>
        </div>
      </form>

      {/* القائمة */}
      {links.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-fg/15 p-8 text-center text-sm text-fg/50">
          لا توجد حسابات تواصل بعد. ستظهر الحسابات المضافة في تذييل الموقع وصفحة التواصل.
        </p>
      ) : (
        <ul className="space-y-3" aria-label="حسابات التواصل المضافة">
          {links.map((link, index) => {
            const meta = platformMeta(link.platform, link.url);
            return (
              <li key={link.id} className="rounded-2xl border border-fg/10 bg-bg/40 p-4 sm:p-5">
                {editingId === link.id ? (
                  <EditLinkForm
                    link={link}
                    taken={taken}
                    busy={busy === `edit-${link.id}`}
                    onCancel={() => setEditingId(null)}
                    onSave={async (fd) => {
                      const ok = await run(`edit-${link.id}`, () => updateSocialLink(link.id, fd), "تم تحديث الرابط.");
                      if (ok) setEditingId(null);
                    }}
                  />
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fg/12 text-accent">
                      <SocialIcon platform={meta.key} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{meta.labelAr}</p>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="inline-flex max-w-full items-center gap-1 truncate text-xs text-fg/50 transition hover:text-accent"
                      >
                        <span className="truncate">{prettySocialHandle(meta.key, link.url)}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
                      </a>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <IconButton
                        label="تحريك للأعلى"
                        disabled={index === 0 || busy !== null}
                        onClick={() => run(`move-${link.id}`, () => moveSocialLink(link.id, "up"))}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </IconButton>
                      <IconButton
                        label="تحريك للأسفل"
                        disabled={index === links.length - 1 || busy !== null}
                        onClick={() => run(`move-${link.id}`, () => moveSocialLink(link.id, "down"))}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </IconButton>
                      <IconButton label={`تعديل ${meta.labelAr}`} onClick={() => setEditingId(link.id)}>
                        <Pencil className="h-4 w-4" />
                      </IconButton>
                      <IconButton
                        label={`حذف ${meta.labelAr}`}
                        danger
                        disabled={busy !== null}
                        onClick={() => {
                          if (!window.confirm(`حذف حساب «${meta.labelAr}»؟`)) return;
                          run(`del-${link.id}`, () => deleteSocialLink(link.id), "تم حذف الرابط.");
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function EditLinkForm({
  link,
  taken,
  busy,
  onCancel,
  onSave,
}: {
  link: SocialLink;
  taken: Set<string>;
  busy: boolean;
  onCancel: () => void;
  onSave: (fd: FormData) => void;
}) {
  const initial = platformMeta(link.platform, link.url).key;
  const [platform, setPlatform] = React.useState<SocialPlatformKey | null>(initial);
  const [handle, setHandle] = React.useState(link.url);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!platform) return;
        const fd = new FormData();
        fd.set("platform", platform);
        fd.set("url", handle);
        onSave(fd);
      }}
      className="space-y-4"
    >
      <PlatformPicker name={`edit-${link.id}`} value={platform} onChange={setPlatform} taken={taken} />
      <HandleField id={`sl-${link.id}`} platform={platform} value={handle} onChange={setHandle} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
          إلغاء
        </Button>
        <Button type="submit" variant="solid" size="sm" disabled={busy || !handle.trim()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          حفظ
        </Button>
      </div>
    </form>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg text-fg/55 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-30",
        danger ? "hover:bg-red-500/10 hover:text-red-600" : "hover:bg-fg/5 hover:text-accent"
      )}
    >
      {children}
    </button>
  );
}
