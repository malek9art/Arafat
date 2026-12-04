/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // قيم CSS variables كمتغيرات ألوان حقيقية تدعم معدّلات التعتيم (<alpha-value>)
        // لضمان عمل text-fg/80 و border-accent/20 و bg-bg/50 بسلاسة في الوضعين.
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        fg: "rgb(var(--fg-rgb) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb) / <alpha-value>)",
        // لون التمييز البرونزي الفاخر (يتبّع الوضع الفاتح/الداكن عبر CSS variables)
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          light: "rgb(var(--accent-light-rgb) / <alpha-value>)",
          dark: "rgb(var(--accent-dark-rgb) / <alpha-value>)",
        },
        // لون النص فوق خلفية التمييز (أبيض في الفاتح / حبر في الداكن) لضمان التباين
        "on-accent": "rgb(var(--on-accent-rgb) / <alpha-value>)",
        // خلفيات داكنة صلبة تُستخدم فوق الصور وللأقسام الكاملة (درجات أزرق الليل)
        // درجات الحبر السينمائي المحايد (خلفيات صلبة فوق الصور والأقسام الكاملة)
        ink: {
          DEFAULT: "#0b0c10",
          950: "#060709",
          900: "#0d0e12",
          800: "#15171c",
          700: "#1e2027",
          600: "#2a2d36",
          500: "#3a3e4a",
        },
        // توهّجات أعمدة الضوء (تيل / أرجواني) لتنسيق مفهوم الليل الشتوي
        glow: {
          teal: "rgb(var(--glow-teal-rgb) / <alpha-value>)",
          magenta: "rgb(var(--glow-magenta-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: [
          "IBM Plex Sans Arabic",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        display: [
          "IBM Plex Sans Arabic",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        serif: [
          "IBM Plex Sans Arabic",
          "ui-serif",
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
      },
      // نظام أحجام طباعية تحريري واضح
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        xs: ["0.75rem", { lineHeight: "1.25rem" }],
        sm: ["0.875rem", { lineHeight: "1.5rem" }],
        base: ["1rem", { lineHeight: "1.85rem" }],
        lg: ["1.125rem", { lineHeight: "2rem" }],
        xl: ["1.375rem", { lineHeight: "2.2rem" }],
        "2xl": ["1.75rem", { lineHeight: "2.6rem" }],
        "3xl": ["2.25rem", { lineHeight: "2.9rem" }],
        "4xl": ["3rem", { lineHeight: "3.4rem" }],
        "5xl": ["4rem", { lineHeight: "4.2rem" }],
        "6xl": ["5.5rem", { lineHeight: "5.4rem" }],
      },
      fontWeight: {
        light: "300",
        normal: "400",
        medium: "500",
        semibold: "600",
        bold: "700",
      },
      letterSpacing: {
        tightest: "-0.04em",
        tighter: "-0.02em",
        tight: "-0.01em",
        normal: "0em",
        wide: "0.08em",
        wider: "0.16em",
        widest: "0.3em",
        "widest-2": "0.4em",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
        "34": "8.5rem",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slow-zoom": {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.12)" },
        },
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-right": {
          "0%": { opacity: "0", transform: "translateX(100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "gradient-x": {
          "0%, 100%": { "background-position": "0% 50%" },
          "50%": { "background-position": "100% 50%" },
        },
        shimmer: {
          "0%": { "background-position": "-200% 0" },
          "100%": { "background-position": "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        /* ── أنميشنات سينمائية تحريري (هيرو جديد) ── */
        "line-reveal": {
          "0%": { opacity: "0", transform: "translateY(115%)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "spotlight-breathe": {
          "0%, 100%": { opacity: "0.85", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
        "float-in": {
          "0%": { opacity: "0", transform: "translateY(40px) scale(0.92)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "draw-line": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "shimmer-sweep": {
          "0%": { transform: "translateX(-130%)" },
          "100%": { transform: "translateX(130%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.9s ease-out both",
        "slow-zoom": "slow-zoom 16s ease-out forwards",
        "slide-down": "slide-down 0.4s ease-out both",
        "slide-right": "slide-right 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 6s ease-in-out infinite",
        marquee: "marquee 32s linear infinite",
        "gradient-x": "gradient-x 8s ease infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        "line-reveal": "line-reveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) both",
        "spotlight-breathe": "spotlight-breathe 7s ease-in-out infinite",
        "float-in": "float-in 1.1s cubic-bezier(0.22, 1, 0.36, 1) both",
        "draw-line": "draw-line 1.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "shimmer-sweep": "shimmer-sweep 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
