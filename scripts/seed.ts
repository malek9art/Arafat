/**
 * سكربت بذرة إضافية (اختياري):
 * يضيف/يحدّث بيانات الموقع الأساسية (ملف المصور، التصنيفات، روابط اجتماعية
 * فارغة). لا ينشئ حسابًا إداريًا — استخدم npm run db:setup لذلك.
 *
 * الاستخدام:
 *   npm run db:seed
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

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

async function api(path: string, init?: RequestInit) {
  return fetch(`${URL}${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

async function main() {
  if (!URL || !SERVICE_KEY) {
    console.error("المتغيرات SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY مطلوبة.");
    process.exit(1);
  }

  // تأكيد وجود الجداول
  const probe = await api("/rest/v1/profiles?select=id&limit=1");
  if (!probe.ok) {
    console.error("الجداول غير موجودة. طبّق supabase/migrations/001_init.sql أولًا.");
    process.exit(1);
  }

  // التصنيفات
  // التصنيفات تطابق تخصصات المصور الأربعة؛ المعرّفات (slug) لاتينية صريحة
  // لأن توليدها من الاسم العربي كان يُنتج قيمًا فارغة ومتكررة.
  const categories = [
    { name: "فعاليات", slug: "events" },
    { name: "كواليس", slug: "bts" },
    { name: "احتفالات", slug: "celebrations" },
    { name: "مؤتمرات", slug: "conferences" },
  ];
  let count = 0;
  for (let i = 0; i < categories.length; i++) {
    const { name, slug } = categories[i];
    const res = await api("/rest/v1/categories", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ name, slug, sort_order: i }),
    });
    if (res.ok) count++;
  }
  console.log(`✓ بذرة التصنيفات: ${count}`);

  // ملء بيانات المصور إذا كان الملف فارغًا
  const { data: profiles } = await api("/rest/v1/profiles?select=*&limit=1").then(
    (r) => r.json()
  );
  if (!profiles || profiles.length === 0) {
    const res = await api("/rest/v1/profiles", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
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
      }),
    });
    if (res.ok) console.log("✓ تم إنشاء ملف المصور");
    else console.log("⚠ تحديث ملف المصور غير مطلوب أو فشل (قد يكون موجودًا).");
  } else {
    console.log("✓ ملف المصور موجود مسبقًا");
  }

  console.log("تمت البذرة بنجاح.");
}

main().catch((err) => {
  console.error("خطأ في السكربت:", err);
  process.exit(1);
});
