# Redesign: Arafat Al-Muqri, photography portfolio

Stack kept: **Next.js 15 (App Router) + React 19 + Tailwind 3.4 + Supabase**. It already had a CMS, storage, RLS and an admin inbox, so there was no reason to change it. No 3D framework was added; depth comes from CSS and SVG only.

---

## 1. Audit: issues and opportunities

| Area | Finding | Action |
|---|---|---|
| Brand fit | The homepage hero (`WinterHero`) used a "winter night / snow" concept that had nothing to do with an events photographer. A second hero (`Hero.tsx`) was never used. | Both removed. New `PhotographyHero` uses selected work as the background. |
| Palette | Cold navy "winter" tokens. Light-mode amber accent on a light background was about 1.8:1 (fails AA). | New tokens: neutral ink + warm amber. Every text/background pair checked for AA (see §6). |
| IA gaps | No Services section, booking process, testimonials area, or persistent mobile CTA. | All added. |
| Booking form | Missing **date** and **location**. Phone was optional. The visitor's email field was **pre-filled with the photographer's own email** (bug). Server errors were thrown, which Next.js hides in production, so visitors saw a generic error. | Fields added, phone required, prefill bug fixed, friendly error messages, DB migration plus a backward-compatible fallback. |
| Seed data | Seed categories were off-brief (fashion, travel, food, architecture). Slugs were generated from Arabic names with `\w`, which produced **empty or duplicate slugs**. | Seed now creates `events`, `bts`, `celebrations`, `conferences` with explicit slugs. |
| Motion | Endless footer marquee, a spinning lens, a bouncing scroll cue and an auto-advancing slideshow: continuous motion against the brief and WCAG 2.2.2. | All removed. Only a short entrance fade and pointer parallax remain, both disabled under `prefers-reduced-motion`. |
| Lightbox | Arrow keys and swipe were not RTL-aware. No focus trap and no focus return. The dialog's accessible name was "Close". | Direction-aware keys and swipe, focus trap, initial focus and focus restore, live counter, proper label. |
| Accessibility | Text at 35–50% opacity was below 4.5:1. Inner pages had no `<h1>`. The mobile menu button was white-on-light in light mode. Wide letter-spacing broke Arabic letter joins. | Fixed (see §6). |
| SEO | No structured data, OG image, sitemap, robots, canonicals or per-page descriptions. | All added. |
| Images | Plain `<img>` with a single size. | `srcSet` + `sizes` through Supabase transforms (WebP/AVIF negotiated by the CDN), lazy-loading, and `fetchpriority=high` on the hero image. |
| Docs | README said the font was Thmanyah; the app uses IBM Plex Sans Arabic. | Corrected. |

## 2. Site map and user flow

```
/                    Home
├─ Hero              name · specialty statement · [View Portfolio] [Book a Shoot]
├─ #services         Events · BTS · Celebrations · Conferences (real image per category)
├─ #work             Filterable masonry → full-screen lightbox
├─ About teaser      intro / philosophy (from CMS) → /about
├─ Booking process   Contact → Event details → Coverage → Delivery
├─ Testimonials      approved client reviews + public "add your review" form (moderated)
└─ CTA               Book · WhatsApp · Phone
/portfolio           Full filterable gallery → /portfolio/[slug] (project detail + lightbox)
/about               Bio, philosophy, services, experience (all from CMS; nothing invented)
/contact             Direct contact + booking form (name, phone, email, type, date, location, message)
/admin/*             Existing CMS (projects, images, content, messages)
Footer (global)      nav · specialties · social / WhatsApp / email / phone (when provided)
Mobile booking bar   fixed "Book Now" on every public page except /contact
```

**Primary flow:** Hero → browse work (gallery/lightbox) → Services or Booking process builds confidence → **Book** (hero CTA, navbar, mobile bar, service cards, final CTA) → `/contact` form or WhatsApp → message lands in `/admin/messages` with date and location.

## 3. Implemented improvements (summary)

- Cinematic dark-default design system: ink + amber tokens, `on-accent` token for button text, static film grain, vignette, global `:focus-visible` ring.
- `PhotographyHero`: uses CMS `hero_images` as a full-bleed background with a top-weighted focal point and manual indicators. With no images, it shows an abstract CSS/SVG lens and floating glass frames with light pointer parallax. Static under reduced motion.
- Services with real visuals from matching categories, or a labeled "image needed" placeholder (no stock imagery).
- Filterable featured masonry that keeps original aspect ratios (no cropping in the grid). The lightbox uses `object-contain`.
- Arabic-first i18n with an EN toggle for interface text. Preference is saved and `lang`/`dir` are set before paint.
- Booking form (+ zod validation, honeypot, rate limit kept), migration `003`, admin view shows date and location.
- SEO: metadata per page, canonicals, OG/Twitter with a 1200×630 PNG, JSON-LD `Person` + `WebSite` (no invented `sameAs`), `sitemap.xml`, `robots.txt`, SVG favicon.
- `Reveal` content is visible without JavaScript (better SEO and robustness).

## 4. Changed files

**New:** `components/site/{PhotographyHero,Services,FeaturedGallery,BookingProcess,Testimonials,MobileBookingBar,JsonLd,LanguageToggle,i18n,T}.tsx`, `app/{sitemap,robots}.ts`, `app/icon.svg`, `public/og-default.{svg,png}`, `supabase/migrations/003_booking_fields.sql`, `docs/REDESIGN.md`
**Modified:** `app/{layout,page,globals.css}`, `app/{about,contact,portfolio}/page.tsx`, `app/portfolio/[slug]/page.tsx`, `components/site/{Navbar,Footer,Lightbox,MasonryGallery,FeaturedProject,ProjectCard,ContactForm}.tsx`, `components/ui/{primitives,Reveal}.tsx`, `components/admin/MessageDetail.tsx`, `lib/{images,validation,types}.ts`, `lib/actions/messages.ts`, `scripts/seed.ts`, `tailwind.config.js`, `README.md`
**Deleted:** `components/site/WinterHero.tsx`, `components/site/Hero.tsx`

## 5. Client content still needed

| Item | Where it appears | Current state |
|---|---|---|
| **Logo / wordmark** | Navbar, footer, favicon, OG image | Text wordmark + generic lens icon (placeholder) |
| **Strongest images** (3–5 hero shots + about 12 per category) with alt text and captions | Hero, Services, gallery | Upload in `/admin`; assign categories `events / bts / celebrations / conferences` |
| **Portrait confirmation** | About | `public/images/portrait.jpg`: please confirm it shows Arafat and that you hold the rights |
| **Accurate biography + approach** | About, home teaser | Labeled placeholder until added in `/admin/content` |
| **Coverage locations / cities** | About, structured data (`areaServed`) | Not provided, so not shown |
| **Contact + social links** (WhatsApp, phone, email, Instagram, etc.) | Footer, contact page, JSON-LD `sameAs` | Footer shows a "content needed" label until provided |
| **Testimonials** (quote, name, permission) | Testimonials section | Visitors submit; shown only after admin approval (/admin/testimonials) |
| **English translations of CMS content** (bio, project titles) | EN mode | Interface text is translated; CMS content stays Arabic |
| **Production domain** | Canonicals, OG, sitemap | Set `NEXT_PUBLIC_SITE_URL` in Vercel |

## 6. Final checks

**Build:** `next build` passes with type checking and lint, and no errors. Home first-load JS is about 121 kB, with no 3D library.

**Accessibility (WCAG 2.2 AA)**
- Contrast (calculated): dark mode body text 7.4:1, secondary 6.4:1, accent 10.4:1, button text 10.4:1. Light mode body 5.5:1, secondary 4.7:1, accent 5.1:1, button text 5.7:1.
- Automated HTML scan of `/`, `/portfolio`, `/about`, `/contact`: one `<h1>` per page, 0 images without `alt`, 0 unnamed buttons or links, 0 unlabeled fields, 0 duplicate IDs.
- Keyboard: skip link, visible focus ring, `aria-current` in nav, `aria-pressed` on filters, lightbox with Esc, RTL-aware arrows, focus trap and restore. The hidden mobile bar is `inert`.
- Forms: labels, `autocomplete`, `inputmode`, `dir="ltr"` for phone and email, `role=status`/`alert` messages.
- Motion: no continuous animation. All motion is off under `prefers-reduced-motion`.

**Responsive:** Mobile-first. Masonry is 1/2/3 columns. The mobile booking bar respects the iOS safe area. Touch targets are at least 44px on menu and lightbox controls. Arabic letter-spacing is neutralised.

**Performance:** Responsive `srcSet` (Supabase transforms, WebP/AVIF), lazy off-screen images, `fetchpriority=high` on the hero image, intrinsic sizes to limit layout shift, CSS/SVG depth only.

**Not verified here (no browser in the sandbox):** Lighthouse scores, real-device testing, screen-reader testing, and the live Supabase form submission. Run these on the Vercel preview before launch, and apply migration `003` in Supabase. The form still works without it: date and location are added to the message text.
