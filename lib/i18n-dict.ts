/**
 * نصوص واجهة الموقع الافتراضية (العربية أساسية، والإنجليزية ترجمة).
 * يمكن تعديل أي نص منها من لوحة التحكم ← «نصوص الموقع»؛ يُحفظ التعديل في
 * profiles.site_texts ويطغى على القيمة الافتراضية هنا.
 * ملف بيانات فقط (بدون "use client") ليُستخدم في الخادم والمتصفح.
 */
export type Locale = "ar" | "en";
export type Dict = Record<string, string>;

/** التعديلات المحفوظة من لوحة التحكم: { ar: {key: text}, en: {key: text} } */
export type SiteTexts = Partial<Record<Locale, Dict>>;

export const ar: Dict = {
  // التنقّل
  "nav.home": "الرئيسية",
  "nav.work": "الأعمال",
  "nav.about": "عن المصور",
  "nav.contact": "تواصل",
  "nav.book": "احجز التصوير",
  "nav.bookShort": "حجز",
  "nav.menu": "فتح القائمة",
  "nav.closeMenu": "إغلاق القائمة",
  "nav.skip": "الذهاب إلى المحتوى",
  "nav.lang": "English",

  // البطل
  "hero.kicker": "مصور فيديو",
  "hero.statement":
    "أوثّق الفعاليات، الكواليس، الاحتفالات، والمؤتمرات بالفيديو بعين سينمائية.",
  "hero.cta1": "استعرض الأعمال",
  "hero.cta2": "احجز موعد التصوير",
  "hero.scroll": "تمرير",
  "hero.role": "فعاليات · كواليس · احتفالات · مؤتمرات",

  // الخدمات
  "services.kicker": "خدمات",
  "services.title": "خدمات التصوير والإنتاج",
  "services.intro":
    "أربعة مسارات توثيقية تغطي مناسباتك من لحظة التحضير حتى لحظة التسليم.",
  "services.imageNeeded": "لقطة مطلوبة من أعمال المصور",
  "s.events.name": "تصوير الفعاليات",
  "s.events.desc":
    "حفلات إطلاق، أمسيات، ومناسبات حيّة — أوثّق طاقة الحدث بفيديو سردي يُعيد عيش اللحظة.",
  "s.bts.name": "تصوير الكواليس",
  "s.bts.desc":
    "فيديوهات من خلف الكواليس تروي الجهد والتحضير والقصة خلف كل مشهد.",
  "s.celebrations.name": "الاحتفالات",
  "s.celebrations.desc":
    "أعراس ومناسبات عائلية وخاصة في فيلم يحفظ أجواءها وانفعالاتها الصادقة.",
  "s.conferences.name": "المؤتمرات",
  "s.conferences.desc":
    "تغطية فيديو احترافية للجلسات والمتحدثين والضيوف، مع مونتاج منظّم جاهز للنشر.",

  // معرض الأعمال
  "feat.kicker": "أعمال مختارة",
  "feat.title": "معرض الأعمال",
  "feat.intro": "لقطات منتقاة من أعمالي. اضغط أي لقطة لعرضها بجودة عالية.",
  "feat.all": "الكل",
  "feat.viewAll": "المعرض الكامل",
  "feat.empty": "لا توجد أعمال منشورة بعد.",

  // عن المصور
  "about.kicker": "عن المصور",
  "about.title": "الحكاية خلف العدسة",
  "about.intro":
    "مصور فيديو يحوّل اللحظة العابرة إلى مشهد يُروى، عبر توثيق صادق يجمع بين الحسّ السينمائي وحرفية المونتاج.",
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
  "book.3.desc": "أتولّى التصوير بأسلوب سينمائي وثائقي يعكس أجواءك بلحظاتها الحقيقية.",
  "book.4.name": "التسليم",
  "book.4.desc": "تستلم الفيديو مُمنتجًا ومُلوّنًا وجاهزًا للنشر على منصّاتك.",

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
  "testi.messagePh": "كيف كانت تجربتك مع التصوير والمونتاج والتسليم؟",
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
  "cta.desc": "شاركني تفاصيل مشروعك، وسأعود إليك في أقرب وقت لتحويل رؤيتك إلى فيلم يُروى.",

  // شريط الحجز على الجوال
  "mobile.book": "احجز الآن",

  // التذييل
  "footer.browse": "تصفح",
  "footer.social": "روابط التواصل",
  "footer.designed": "صُمّم للاحتفاء بفن الصورة المتحركة.",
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
  "form.messagePlaceholder": "أخبرني عن مناسبتك ونوع الفيديو الذي ترغب به...",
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

  // صفحة الأعمال
  "portfolio.kicker": "المعرض",
  "portfolio.title": "أعمالي",
  "portfolio.intro":
    "لقطات ومشاهد منتقاة من أعمالي في الفعاليات والكواليس والاحتفالات والمؤتمرات. اضغط على أي لقطة لعرضها بملء الشاشة.",
  "portfolio.projectCta": "تواصل معي لتصوير مشروعك القادم.",
  "project.ctaKicker": "هل أعجبتك هذه الأعمال؟",
  "project.ctaTitle": "أحوّل فكرتك إلى فيلم",

  // صفحة عن المصور
  "aboutPage.kicker": "عن المصور",
  "aboutPage.philosophyKicker": "الفلسفة",
  "aboutPage.philosophyTitle": "الأسلوب الفني",
  "aboutPage.servicesKicker": "مجالات",
  "aboutPage.servicesTitle": "أنواع التصوير",
  "aboutPage.expKicker": "مسيرة",
  "aboutPage.expTitle": "الخبرات والإنجازات",
  "aboutPage.linksKicker": "تواصل",
  "aboutPage.linksTitle": "الروابط المهنية",
  "aboutPage.ctaTitle": "لديك مشروع تصوير؟",
  "aboutPage.ctaDesc": "أخبرني عن فكرتك، وسأعمل على تحويلها إلى فيديو استثنائي.",
  "aboutPage.ctaButton": "ابدأ مشروعك",

  // صفحة التواصل
  "contactPage.kicker": "تواصل",
  "contactPage.title": "لنبدأ مشروع التصوير",
  "contactPage.intro":
    "أخبرني عن مناسبتك، نوع التغطية، والموعد الذي تفضّله، وسأرد عليك في أقرب وقت.",
  "contactPage.details": "بيانات التواصل",
  "contactPage.whatsappValue": "تواصل مباشر",

  // التذييل (يُستخدم عند عدم وجود «عبارة مختصرة» في محتوى الموقع)
  "footer.tagline": "مصور فيديو يحوّل اللحظة إلى مشهد يُروى ويبقى أثرًا طويلًا.",
};

export const en: Dict = {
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

  "hero.kicker": "Videographer",
  "hero.statement":
    "Event, behind-the-scenes, celebration and conference films with a cinematic documentary eye.",
  "hero.cta1": "View Portfolio",
  "hero.cta2": "Book a Shoot",
  "hero.scroll": "Scroll",
  "hero.role": "Events · BTS · Celebrations · Conferences",

  "services.kicker": "Services",
  "services.title": "Video Production Services",
  "services.intro":
    "Four documentary streams that cover your occasion from preparation to delivery.",
  "services.imageNeeded": "Still needed from the videographer's work",
  "s.events.name": "Event Videography",
  "s.events.desc":
    "Launches, evenings and live occasions — narrative films that let you relive the energy.",
  "s.bts.name": "Behind the Scenes",
  "s.bts.desc":
    "Behind-the-scenes films that tell the effort, the preparation and the story behind every scene.",
  "s.celebrations.name": "Celebrations",
  "s.celebrations.desc":
    "Weddings, family and private occasions in a film that keeps their atmosphere and honest emotion.",
  "s.conferences.name": "Conferences",
  "s.conferences.desc":
    "Professional video coverage of sessions, speakers and guests, edited and ready to publish.",

  "feat.kicker": "Selected Work",
  "feat.title": "Featured Gallery",
  "feat.intro": "Selected stills from my work. Tap any frame to view it in full quality.",
  "feat.all": "All",
  "feat.viewAll": "View full portfolio",
  "feat.empty": "No published work yet.",

  "about.kicker": "About",
  "about.title": "The Story Behind the Lens",
  "about.intro":
    "A videographer who turns fleeting moments into stories worth retelling, through honest documentation that blends cinematic sense with skilled editing.",
  "about.cta": "Learn more",
  "about.bioNeeded": "Accurate biography: content needed from the videographer (added via the dashboard).",

  "book.kicker": "How it works",
  "book.title": "The Booking Process",
  "book.1.name": "Contact",
  "book.1.desc": "Reach me via the form or WhatsApp and share your idea and occasion type.",
  "book.2.name": "Event Details",
  "book.2.desc": "Together we set the date, location and the coverage duration that suits you.",
  "book.3.name": "Coverage",
  "book.3.desc": "I handle the shoot in a cinematic documentary style that reflects your real atmosphere.",
  "book.4.name": "Delivery",
  "book.4.desc": "Receive your edited, colour-graded video ready to publish on your channels.",

  "testi.kicker": "Client Voices",
  "testi.title": "What Clients Say",
  "testi.add": "Add your review",
  "testi.empty": "No reviews published yet — share your experience and be the first.",
  "testi.emptySub": "Reviews are published after the studio approves them.",
  "testi.ratingOf": "Rated {n} out of 5",
  "testi.formTitle": "Share your experience",
  "testi.formSub": "Your review helps others choose the right videographer for their occasion.",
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
  "testi.messagePh": "How was your experience with the shoot, editing and delivery?",
  "testi.consent": "I agree to my review being published under my name after moderation.",
  "testi.submit": "Send review",
  "testi.sending": "Sending…",
  "testi.reviewNote": "Your review appears only after approval.",
  "testi.thanks": "Thank you! Your review will appear after moderation.",
  "testi.error": "Something went wrong. Please try again.",
  "testi.close": "Close",

  "cta.kicker": "Get in touch",
  "cta.title": "Have an occasion worth documenting?",
  "cta.desc": "Share your project details and I'll get back to you shortly to turn your vision into a film.",

  "mobile.book": "Book Now",

  "footer.browse": "Browse",
  "footer.social": "Connect",
  "footer.designed": "Designed to celebrate the art of the moving image.",
  "footer.rights": "All rights reserved.",
  "footer.contactNeeded": "Contact details & social links: content needed from the videographer.",

  "form.name": "Name",
  "form.email": "Email (optional)",
  "form.phone": "Mobile (WhatsApp)",
  "form.eventType": "Event type",
  "form.date": "Event date",
  "form.location": "Location",
  "form.message": "Message",
  "form.eventTypePlaceholder": "Select event type",
  "form.messagePlaceholder": "Tell me about your occasion and the video you have in mind...",
  "form.submit": "Send message",
  "form.sending": "Sending...",
  "form.privacy": "Your data stays private and is used for contact only.",
  "form.successTitle": "Your message was sent successfully.",
  "form.successBody": "Thank you for reaching out — I'll reply as soon as possible.",
  "form.errorGeneric": "Something went wrong. Please try again.",

  "et.events": "Event videography",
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

  "portfolio.kicker": "Gallery",
  "portfolio.title": "My Work",
  "portfolio.intro":
    "Selected stills and scenes from events, behind-the-scenes, celebrations and conferences. Tap any frame to view it full screen.",
  "portfolio.projectCta": "Get in touch to film your next project.",
  "project.ctaKicker": "Like this work?",
  "project.ctaTitle": "Let's turn your idea into a film",

  "aboutPage.kicker": "About",
  "aboutPage.philosophyKicker": "Philosophy",
  "aboutPage.philosophyTitle": "Artistic Approach",
  "aboutPage.servicesKicker": "Fields",
  "aboutPage.servicesTitle": "What I Film",
  "aboutPage.expKicker": "Journey",
  "aboutPage.expTitle": "Experience & Achievements",
  "aboutPage.linksKicker": "Connect",
  "aboutPage.linksTitle": "Professional Links",
  "aboutPage.ctaTitle": "Have a project to film?",
  "aboutPage.ctaDesc": "Tell me about your idea and I'll turn it into an exceptional film.",
  "aboutPage.ctaButton": "Start your project",

  "contactPage.kicker": "Contact",
  "contactPage.title": "Let's start your shoot",
  "contactPage.intro":
    "Tell me about your occasion, the coverage you need and your preferred date, and I'll reply shortly.",
  "contactPage.details": "Contact details",
  "contactPage.whatsappValue": "Direct chat",

  "footer.tagline": "A videographer turning moments into stories that last.",
};

export const dicts: Record<Locale, Dict> = { ar, en };
