/**
 * سكربت إعداد Supabase:
 * 1. التحقق من أن الجداول مُطبَّقة (وإرشاد المستخدم لتطبيق الملف يدويًا إن لم تكن).
 * 2. إنشاء الحساب الإداري الأول (من متغيرات البيئة).
 * 3. إدراج ملف المصور وإعدادات الموقع الأولية.
 * 4. بذرة التصنيفات الأساسية.
 * 5. إنشاء bucket "images" إن لم يكن موجودًا.
 *
 * الاستخدام:
 *   cp .env.example .env.local   (ثم ملء المفاتيح)
 *   npm run db:setup
 *
 * لا يوجد حساب إداري افتراضي بكلمة مرور ثابتة — يتم إنشاء الحساب
 * مرة واحدة فقط من هذا السكربت بالبريد وكلمة المرور المحددة في .env.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/** تحميل متغيرات البيئة من .env.local إذا وُجد (بدون مكتبات خارجية) */
function loadEnvFile() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const match = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!match) continue;
    const key = match[1];
    let value = match[2].replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}
loadEnvFile();

const URL = process.env.SUPABASE_URL ?? "";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const ADMIN_EMAIL = process.env.SUPABASE_ADMIN_EMAIL ?? "";
const ADMIN_PASSWORD = process.env.SUPABASE_ADMIN_PASSWORD ?? "";

function assertEnv() {
  const missing = [];
  if (!URL) missing.push("SUPABASE_URL");
  if (!SERVICE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!ADMIN_EMAIL) missing.push("SUPABASE_ADMIN_EMAIL");
  if (!ADMIN_PASSWORD) missing.push("SUPABASE_ADMIN_PASSWORD");
  if (missing.length > 0) {
    console.error(
      `المتغيرات المفقودة في بيئة التشغيل: ${missing.join(", ")}\nأكمل ملف .env.local ثم أعد تشغيل: npm run db:setup`
    );
    process.exit(1);
  }
}

async function api(path: string, init?: RequestInit) {
  const res = await fetch(`${URL}${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  return res;
}

async function main() {
  assertEnv();

  // 1) التحقق من تطبيق schema
  const probe = await api("/rest/v1/profiles?select=id&limit=1");
  if (!probe.ok) {
    console.error(
      `لم يتم تطبيق schema الجداول. يرجى تطبيق ملف الإعداد يدويًا:\n\n` +
        `  1. اذهب إلى https://app.supabase.com → مشروعك → SQL Editor\n` +
        `  2. الصق محتوى supabase/migrations/001_init.sql ونفذه\n` +
        `  3. أنشئ bucket "images" عبر لوحة التحكم (عام للقراءة)\n` +
        `  4. ثم أعد تشغيل: npm run db:setup`
    );
    process.exit(1);
  }
  console.log("✓ الجداول مُطبقة (schema موجودة)");

  // 2) إنشاء الحساب الإداري
  console.log("إنشاء الحساب الإداري...");
  const createRes = await fetch(`${URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: "عرفات المقرعي" },
    }),
  });

  if (createRes.ok) {
    console.log(`✓ تم إنشاء الحساب الإداري: ${ADMIN_EMAIL}`);
  } else {
    const text = await createRes.text();
    if (/already|exists|duplicate/i.test(text)) {
      console.log(`(الحساب موجود بالفعل، المتابعة...)`);
    } else {
      console.error(`فشل إنشاء الحساب: ${text}`);
      process.exit(1);
    }
  }

  // 3) البحث عن المستخدم
  const listRes = await api(
    `/auth/v1/admin/users?email=${encodeURIComponent(ADMIN_EMAIL)}`
  );
  const users = ((await listRes.json()) as { id: string; email: string }[]) ?? [];
  const user = users.find((u) => u.email === ADMIN_EMAIL);
  if (!user) {
    console.error("لم يتم العثور على المستخدم بعد إنشاء الحساب.");
    process.exit(1);
  }

  // 4) إدراج ملف المصور (إذا لم يكن موجودًا)
  const profileRes = await api("/rest/v1/profiles", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      id: user.id,
      full_name: "عرفات المقرعي",
      professional_title: "مصور فوتوغرافي",
      tagline: "ألتقط الضوء واللحظة في صور تبقى أثرًا طويلًا.",
      intro_home:
        "أعمل في عالم التصوير الفوتوغرافي بوصفه فنًا يروي القصص عبر الضوء، مع التركيز على البساطة والتفاصيل التي تترك أثرًا.",
      bio:
        "مصور فوتوغرافي أهتم بقصص الناس والتفاصيل الصغيرة، وأعمل على تحويل اللحظات العادية إلى صور استثنائية عبر فهم الضوء والتكوين.",
      philosophy:
        "الصورة الجيدة ليست تلك التي تلتقط الجمال فحسب، بل التي تحفظ شعورًا. أؤمن بالبساطة، والصدق، والتفاصيل الصغيرة التي تجعل الصورة حية.",
      services: [
        "جلسات تصوير شخصية",
        "تصوير أزياء",
        "تصوير حفلات وأفراح",
        "تصوير منتجات وشركات",
        "تصوير طعام",
        "تصوير سفر",
      ],
      role: "admin",
    }),
  });
  if (!profileRes.ok) {
    const text = await profileRes.text();
    console.error(`فشل إنشاء ملف المصور: ${text}`);
    process.exit(1);
  }
  console.log("✓ تم إنشاء ملف المصور والإعدادات الأولية");

  // 5) بذرة التصنيفات الأساسية
  const categories = [
    "تصوير شخصي",
    "تصوير أزياء",
    "تصوير حفلات",
    "تصوير سفر",
    "تصوير معمار",
    "تصوير طعام",
  ];
  let seeded = 0;
  for (let i = 0; i < categories.length; i++) {
    const name = categories[i];
    const slug = name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
    const res = await api("/rest/v1/categories", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name, slug, sort_order: i }),
    });
    if (res.ok) seeded++;
  }
  console.log(`✓ تم بذرة ${seeded} تصنيفًا أوليًا`);

  // 6) bucket الصور
  const bucketsRes = await api("/storage/v1/buckets");
  const buckets = ((await bucketsRes.json()) as { name: string }[]) ?? [];
  if (!buckets.some((b) => b.name === "images")) {
    const createBucket = await api("/storage/v1/buckets", {
      method: "POST",
      body: JSON.stringify({
        name: "images",
        public: true,
        file_size_limit: 12 * 1024 * 1024,
        allowed_mime_types: [
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/avif",
        ],
      }),
    });
    if (createBucket.ok) {
      console.log("✓ تم إنشاء bucket الصور (images، عام للقراءة)");
    } else {
      console.log(
        "ملاحظة: فشل إنشاء bucket آليًا. أنشئ bucket باسم images يدويًا " +
          "(عام للقراءة، الكتابة للإدارة)."
      );
    }
  } else {
    console.log("✓ bucket الصور موجود مسبقًا");
  }

  console.log("\n════════════════════════════════════════");
  console.log("الإعداد تم بنجاح!");
  console.log(`الحساب الإداري: ${ADMIN_EMAIL}`);
  console.log("الدخول إلى لوحة التحكم: /admin/login");
  console.log("════════════════════════════════════════");
}

main().catch((err) => {
  console.error("خطأ في السكربت:", err);
  process.exit(1);
});
