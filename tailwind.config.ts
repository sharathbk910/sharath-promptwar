import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    // Explicit spacing scale — 4/8/12/16/24/32/48/64 base
    extend: {
      colors: {
        // Design system tokens
        ink:    "#14141F",
        canvas: "#FAF9F7",
        surface: "#FFFFFF",
        border:  "#E7E5E2",
        brand: {
          DEFAULT: "#5B4FE8",
          hover:   "#4A3FD1",
        },
        lost: {
          DEFAULT: "#E8873D",
          bg:      "#FEF3EC",
          border:  "#F5C5A3",
          text:    "#B5560F",
        },
        found: {
          DEFAULT: "#1FA98A",
          bg:      "#EAF9F5",
          border:  "#9DE4D3",
          text:    "#0D7A62",
        },
        muted: "#6B6875",
        // Keep these for skeleton/neutral usage
        neutral: {
          50:  "#F9F8F6",
          100: "#F0EEE9",
          200: "#E7E5E2",
          300: "#D1CEC8",
          400: "#B0ACAA",
          500: "#8A8890",
          600: "#6B6875",
          700: "#4A4855",
          800: "#2E2D38",
          900: "#1C1B25",
          950: "#14141F",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        sans:    ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono:    ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["11px", { lineHeight: "16px" }],
        xs:    ["12px", { lineHeight: "18px" }],
        sm:    ["14px", { lineHeight: "22px" }],
        base:  ["16px", { lineHeight: "26px" }],
        lg:    ["20px", { lineHeight: "30px" }],
        xl:    ["28px", { lineHeight: "36px" }],
        "2xl": ["40px", { lineHeight: "48px" }],
      },
      borderRadius: {
        sm:   "4px",
        DEFAULT: "8px",
        md:   "8px",
        lg:   "12px",
        xl:   "16px",
        "2xl": "20px",
        "3xl": "24px",
        full: "9999px",
      },
      boxShadow: {
        xs:  "0 1px 2px rgba(20,20,31,0.04)",
        sm:  "0 2px 4px rgba(20,20,31,0.06)",
        md:  "0 4px 12px rgba(20,20,31,0.08)",
        lg:  "0 8px 24px rgba(20,20,31,0.10)",
        xl:  "0 16px 40px rgba(20,20,31,0.12)",
        card: "0 1px 2px rgba(20,20,31,0.04), 0 4px 12px rgba(20,20,31,0.06)",
        "card-hover": "0 2px 4px rgba(20,20,31,0.06), 0 8px 24px rgba(20,20,31,0.10)",
        brand: "0 4px 14px rgba(91,79,232,0.20)",
        "brand-hover": "0 6px 20px rgba(91,79,232,0.30)",
      },
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "arc-draw": {
          "0%":   { strokeDashoffset: "276.46" },
          "100%": { strokeDashoffset: "var(--arc-offset)" },
        },
      },
      animation: {
        "fade-up":  "fade-up 0.25s ease-out both",
        "arc-draw": "arc-draw 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards",
      },
    },
  },
  plugins: [],
};

export default config;
