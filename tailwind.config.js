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
        // حتى يعمل النمط text-fg/80 و border-fg/10 و bg-bg/50 بسلاسة في الوضعين الفاتح والداكن.
        fg: "rgb(var(--fg-rgb) / <alpha-value>)",
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        // درجات الأسود الفحمي والأبيض الدافئ والرمادي المحايد
        ink: {
          DEFAULT: "#0f0f0f",
          950: "#0a0a0a",
          900: "#141414",
          800: "#1c1c1c",
          700: "#262626",
          600: "#3a3a3a",
          500: "#525252",
        },
        warm: {
          DEFAULT: "#faf7f2",
          100: "#f4f0e9",
          200: "#e8e2d8",
        },
        stone: {
          400: "#a8a29e",
          500: "#78716c",
          600: "#57534e",
        },
        // لون التمييز الهادئ: برونزي دافئ
        accent: {
          DEFAULT: "#b08d57",
          light: "#c9a574",
          dark: "#8f6f45",
        },
      },
      fontFamily: {
        sans: [
          "Thmanyah",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        serif: [
          "Thmanyah",
          "ui-serif",
          "Georgia",
          "Cambria",
          "Times New Roman",
          "serif",
        ],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      letterSpacing: {
        tightest: "0.3em",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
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
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "fade-in": "fade-in 0.9s ease-out both",
        "slow-zoom": "slow-zoom 12s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
