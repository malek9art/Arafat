"use client";

import * as React from "react";

export type Locale = "ar" | "en";

type Dict = Record<string, string>;

/* ============================================================
   قاموس اللغات — العربية هي الأساس (RTL)، والإنجليزية اختيارية
   عند توفّر ترجمات لمحتوى المصور نفسه (البيانات من قاعدة البيانات).
   ============================================================ */
const ar: Dict = {
  // التنقّل
  "nav.home": "الرئيسية",
  "nav.work": "الأعمال",
  "nav.about": "عن المصور",
  "nav.contact": "تواصل",
  "nav.book": "حجز جلسة",
  "nav.bookShort": "حجز",
  "nav.menu": "فتح القائمة",
  "nav.closeMenu": "إغلاق القائمة",
  "nav.skip": "الذهاب إلى المحتوى",
  "nav.lang": "English",

  // البطل
  "hero.kicker": "مصور فوتوغرافي",
  "hero.statement":
    "أصوّر الفعاليات، الكواليس، الاحتفالات، والمؤتمرات بعين وثائقية سينمائية.",
  "hero.cta1": "استعرض الأعمال",
  "hero.cta2": "احجز جلسة تصوير",
  "hero.scroll": "تمرير",
  "hero.role": "فعاليات · كواليس · احتفالات · مؤتمرات",

  // الخدمات
  "services.kicker": "خدمات",
  "services.title": "مجالات التصوير",
  "services.intro":
    "أربعة مسارات توثيقية تغطي مناسباتك من لحظة التحضير حتى لحظة التسليم.",
  "services.imageNeeded": "صورة مطلوبة من أعمال المصور",
  "s.events.name": "تصوير الفعاليات",
  "s.events.desc":
    "حفلات إطلاق، أمسيات، ومناسبات حيّة — ألتقط طاقة اللحظة بلحظتها بأسلوب سردي.",
  "s.bts.name": "تصوير الكواليس",
  "s.bts.desc":
    "وثّق صنعتك وإبداعك من الداخل بعيون تروي القصة خلف كل مشهد.",
  "s.celebrations.name": "الاحتفالات",
  "s.celebrations.desc":
    "أعراس ومناسبات عائلية وخاصة تُحفظ بأجوائها وانفعالاتها الصادقة.",
  "s.conferences.name": "المؤتمرات",
  "s.conferences.desc":
    "تغطية احترافية للقاءات والجلسات والضيوف بإتقان وإخراج منظّم.",

  // معرض الأعمال
  "feat.kicker": "أعمال مختارة",
  "feat.title": "معرض الأعمال",
  "feat.intro": "مجموعة منتقاة من الصور. اضغط أي صورة لعرضها بجودة عالية.",
  "feat.all": "الكل",
  "feat.viewAll": "المعرض الكامل",
  "feat.empty": "لا توجد أعمال منشورة بعد.",

  // عن المصور
  "about.kicker": "عن المصور",
  "about.title": "قصة الضوء",
  "about.intro":
    "مصور فوتوغرافي يركّز على تحويل اللحظة العابرة إلى أثر بصري يبقى، عبر توثيق صادق يمزج بين الحسّ الجمالي والدقة التقنية.",
  "about.cta": "معرفة المزيد",
  "about.bioNeeded": "النبذة التعريفية الدقيقة: محتوى مطلوب من المصور (تُضاف من لوحة التحكم).",

  // خطوات الحجز
  "book.kicker": "كيف نعمل",
  "book.title": "خطوات الحجز",
  "book.1.name": "التواصل",
  "book.1.desc": "اكتب لي عبر النموذج أو واتساب، وشاركني فكرتك ونوع مناسبتك.",
  "book.2.name": "تفاصيل المناسبة",
  "book.2.desc": "نحدّد معًا التاريخ، الموقع، ومدة التغطية المناسبة لك.",
  "book.3.name": "التغطية",
  "book.3.desc": "أتولّى التصوير بأسلوب وثائقي يعكس أجواءك بلحظاتها الحقيقية.",
  "book.4.name": "التسليم",
  "book.4.desc": "تسلّم صورك مُحرّرة ومُرتّبة وجاهزة للنشر والطباعة.",

  // الشهادات
  "testi.kicker": "آراء العملاء",
  "testi.title": "ماذا يقول عملاؤنا",
  "testi.add": "أضف رأيك",
  "testi.empty": "لا توجد آراء منشورة بعد — شاركنا تجربتك وكن أول من يكتب رأيه.",
  "testi.emptySub": "تُنشر الآراء بعد مراجعتها من الإدارة.",
  "testi.ratingOf": "التقييم {n} من 5",
  "testi.formTitle": "شاركنا تجربتك",
  "testi.formSub": "رأيك يساعد الآخرين على اختيار المصور المناسب لمناسبتهم.",
  "testi.name": "الاسم",
  "testi.event": "نوع المناسبة",
  "testi.event.none": "اختر (اختياري)",
  "testi.event.other": "مناسبة أخرى",
  "testi.rating": "تقييمك",
  "testi.rate.1": "ضعيف",
  "testi.rate.2": "مقبول",
  "testi.rate.3": "جيد",
  "testi.rate.4": "جيد جدًا",
  "testi.rate.5": "ممتاز",
  "testi.message": "رأيك",
  "testi.messagePh": "كيف كانت تجربتك مع التصوير والتسليم؟",
  "testi.consent": "أوافق على نشر رأيي باسمي في الموقع بعد مراجعته.",
  "testi.submit": "إرسال الرأي",
  "testi.sending": "جارٍ الإرسال…",
  "testi.reviewNote": "لن يظهر رأيك إلا بعد موافقة الإدارة.",
  "testi.thanks": "شكرًا لك! سيظهر رأيك بعد المراجعة.",
  "testi.error": "حدث خطأ غير متوقع. حاول مرة أخرى.",
  "testi.close": "إغلاق",

  // دعوة التواصل
  "cta.kicker": "دعوة",
  "cta.title": "لديك مناسبة تستحق التوثيق؟",
  "cta.desc": "شاركني تفاصيل مشروعك، وسأعود إليك في أقرب وقت لتحويل رؤيتك إلى صورة.",

  // شريط الحجز على الجوال
  "mobile.book": "احجز الآن",

  // التذييل
  "footer.browse": "تصفح",
  "footer.social": "روابط التواصل",
  "footer.designed": "صُمّم للاحتفاء بفن الصورة.",
  "footer.rights": "جميع الحقوق محفوظة.",
  "footer.contactNeeded": "روابط التواصل والحسابات الاجتماعية: محتوى مطلوب من المصور.",

  // نموذج التواصل
  "form.name": "الاسم",
  "form.email": "البريد الإلكتروني (اختياري)",
  "form.phone": "رقم الجوال (واتساب)",
  "form.eventType": "نوع المناسبة",
  "form.date": "تاريخ المناسبة",
  "form.location": "الموقع",
  "form.message": "الرسالة",
  "form.eventTypePlaceholder": "اختر نوع المناسبة",
  "form.messagePlaceholder": "أخبرني عن تفاصيل جلسة التصوير التي ترغب بها...",
  "form.submit": "إرسال الرسالة",
  "form.sending": "جارٍ الإرسال...",
  "form.privacy": "بياناتك تبقى سرية وتُستخدم للتواصل فقط.",
  "form.successTitle": "تم إرسال رسالتك بنجاح.",
  "form.successBody": "شكرًا لتواصلك، وسأقوم بالرد عليك في أقرب وقت ممكن.",
  "form.errorGeneric": "حدث خطأ. جرّب مرة أخرى.",

  // أنواع المناسبات في النموذج
  "et.events": "تصوير فعاليات",
  "et.bts": "تصوير كواليس",
  "et.celebrations": "احتفالات وأعراس",
  "et.conferences": "مؤتمرات ولقاءات",
  "et.other": "أخرى",

  // النافذة المضيئة
  "lb.close": "إغلاق",
  "lb.dialog": "عرض الصورة",
  "lb.prev": "الصورة السابقة",
  "lb.next": "الصورة التالية",
  "lb.share": "مشاركة",
  "lb.copied": "تم النسخ",

  // التواصل
  "contact.email": "البريد الإلكتروني",
  "contact.phone": "رقم الهاتف",
  "contact.whatsapp": "واتساب",
  "contact.whatsappCta": "تواصل سريع عبر واتساب",
  "contact.whatsappCtaSub": "للاستفسار والحجز المباشر",
};

const en: Dict = {
  "nav.home": "Home",
  "nav.work": "Work",
  "nav.about": "About",
  "nav.contact": "Contact",
  "nav.book": "Book a Shoot",
  "nav.bookShort": "Book",
  "nav.menu": "Open menu",
  "nav.closeMenu": "Close menu",
  "nav.skip": "Skip to content",
  "nav.lang": "العربية",

  "hero.kicker": "Photographer",
  "hero.statement":
    "Event, behind-the-scenes, celebration and conference photography with a cinematic documentary eye.",
  "hero.cta1": "View Portfolio",
  "hero.cta2": "Book a Shoot",
  "hero.scroll": "Scroll",
  "hero.role": "Events · BTS · Celebrations · Conferences",

  "services.kicker": "Services",
  "services.title": "Photography Services",
  "services.intro":
    "Four documentary streams that cover your occasion from preparation to delivery.",
  "services.imageNeeded": "Image needed from the photographer's work",
  "s.events.name": "Event Photography",
  "s.events.desc":
    "Launches, evenings and live occasions — I capture the energy moment by moment, narratively.",
  "s.bts.name": "Behind the Scenes",
  "s.bts.desc":
    "Document your craft and creativity from the inside out, telling the story behind every scene.",
  "s.celebrations.name": "Celebrations",
  "s.celebrations.desc":
    "Weddings, family and private occasions kept in their own atmosphere and honest emotion.",
  "s.conferences.name": "Conferences",
  "s.conferences.desc":
    "Professional coverage of talks, sessions and guests with precision and tidy direction.",

  "feat.kicker": "Selected Work",
  "feat.title": "Featured Gallery",
  "feat.intro": "A curated set of images. Tap any photo to view it in full quality.",
  "feat.all": "All",
  "feat.viewAll": "View full portfolio",
  "feat.empty": "No published work yet.",

  "about.kicker": "About",
  "about.title": "The Story of Light",
  "about.intro":
    "A photographer focused on turning fleeting moments into lasting visual impressions, through honest documentation that blends aesthetic sense with technical precision.",
  "about.cta": "Learn more",
  "about.bioNeeded": "Accurate biography: content needed from the photographer (added via the dashboard).",

  "book.kicker": "How it works",
  "book.title": "The Booking Process",
  "book.1.name": "Contact",
  "book.1.desc": "Reach me via the form or WhatsApp and share your idea and occasion type.",
  "book.2.name": "Event Details",
  "book.2.desc": "Together we set the date, location and the coverage duration that suits you.",
  "book.3.name": "Coverage",
  "book.3.desc": "I handle the shoot in a documentary style that reflects your real atmosphere.",
  "book.4.name": "Delivery",
  "book.4.desc": "Receive your edited, organised photos ready to publish and print.",

  "testi.kicker": "Client Voices",
  "testi.title": "What Clients Say",
  "testi.add": "Add your review",
  "testi.empty": "No reviews published yet — share your experience and be the first.",
  "testi.emptySub": "Reviews are published after the studio approves them.",
  "testi.ratingOf": "Rated {n} out of 5",
  "testi.formTitle": "Share your experience",
  "testi.formSub": "Your review helps others choose the right photographer for their occasion.",
  "testi.name": "Name",
  "testi.event": "Occasion type",
  "testi.event.none": "Choose (optional)",
  "testi.event.other": "Other occasion",
  "testi.rating": "Your rating",
  "testi.rate.1": "Poor",
  "testi.rate.2": "Fair",
  "testi.rate.3": "Good",
  "testi.rate.4": "Very good",
  "testi.rate.5": "Excellent",
  "testi.message": "Your review",
  "testi.messagePh": "How was your experience with the shoot and delivery?",
  "testi.consent": "I agree to my review being published under my name after moderation.",
  "testi.submit": "Send review",
  "testi.sending": "Sending…",
  "testi.reviewNote": "Your review appears only after approval.",
  "testi.thanks": "Thank you! Your review will appear after moderation.",
  "testi.error": "Something went wrong. Please try again.",
  "testi.close": "Close",

  "cta.kicker": "Get in touch",
  "cta.title": "Have an occasion worth documenting?",
  "cta.desc": "Share your project details and I'll get back to you shortly to turn your vision into an image.",

  "mobile.book": "Book Now",

  "footer.browse": "Browse",
  "footer.social": "Connect",
  "footer.designed": "Designed to celebrate the art of photography.",
  "footer.rights": "All rights reserved.",
  "footer.contactNeeded": "Contact details & social links: content needed from the photographer.",

  "form.name": "Name",
  "form.email": "Email (optional)",
  "form.phone": "Mobile (WhatsApp)",
  "form.eventType": "Event type",
  "form.date": "Event date",
  "form.location": "Location",
  "form.message": "Message",
  "form.eventTypePlaceholder": "Select event type",
  "form.messagePlaceholder": "Tell me about the shoot you have in mind...",
  "form.submit": "Send message",
  "form.sending": "Sending...",
  "form.privacy": "Your data stays private and is used for contact only.",
  "form.successTitle": "Your message was sent successfully.",
  "form.successBody": "Thank you for reaching out — I'll reply as soon as possible.",
  "form.errorGeneric": "Something went wrong. Please try again.",

  "et.events": "Event photography",
  "et.bts": "Behind the scenes",
  "et.celebrations": "Celebrations & weddings",
  "et.conferences": "Conferences & talks",
  "et.other": "Other",

  "lb.close": "Close",
  "lb.dialog": "Image viewer",
  "lb.prev": "Previous",
  "lb.next": "Next",
  "lb.share": "Share",
  "lb.copied": "Copied",

  "contact.email": "Email",
  "contact.phone": "Phone",
  "contact.whatsapp": "WhatsApp",
  "contact.whatsappCta": "Quick contact via WhatsApp",
  "contact.whatsappCtaSub": "For enquiries and direct booking",
};

const dicts: Record<Locale, Dict> = { ar, en };

const LOCALE_KEY = "locale";

interface I18nValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = React.createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<Locale>("ar");

  React.useEffect(() => {
    const stored = (localStorage.getItem(LOCALE_KEY) as Locale) || "ar";
    if (stored === "en" || stored === "ar") setLocaleState(stored);
  }, []);

  React.useEffect(() => {
    const dir = locale === "en" ? "ltr" : "rtl";
    document.documentElement.lang = locale === "en" ? "en" : "ar";
    document.documentElement.dir = dir;
  }, [locale]);

  const setLocale = React.useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(LOCALE_KEY, l);
    } catch {
      /* تجاهل */
    }
  }, []);

  const t = React.useCallback(
    (key: string) => dicts[locale][key] ?? dicts.ar[key] ?? key,
    [locale]
  );

  const value: I18nValue = {
    locale,
    dir: locale === "en" ? "ltr" : "rtl",
    setLocale,
    t,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = React.useContext(I18nContext);
  if (!ctx) {
    // أمان: قيمة افتراضية عربية عند استخدام خارج المزوّد
    return {
      locale: "ar",
      dir: "rtl",
      setLocale: () => {},
      t: (key: string) => ar[key] ?? key,
    };
  }
  return ctx;
}
