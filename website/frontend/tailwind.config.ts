import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "media",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          violet:       "#7c3aed",
          "violet-l":   "#a78bfa",
          cyan:         "#0891b2",
          "cyan-l":     "#06b6d4",
          emerald:      "#059669",
          "emerald-l":  "#34d399",
          amber:        "#d97706",
          rose:         "#e11d48",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      backdropBlur: {
        xs: "4px",
      },
      boxShadow: {
        card:    "0 4px 24px -4px rgba(124,58,237,0.12), 0 0 0 1px rgba(124,58,237,0.08)",
        "card-h":"0 8px 32px -4px rgba(124,58,237,0.20), 0 0 0 1px rgba(124,58,237,0.15)",
        glow:    "0 0 32px rgba(124,58,237,0.25)",
        "glow-c":"0 0 32px rgba(8,145,178,0.25)",
        "glow-e":"0 0 32px rgba(5,150,105,0.25)",
      },
      animation: {
        float:       "float 6s ease-in-out infinite",
        "pulse-slow":"pulse 4s cubic-bezier(0.4,0,0.6,1) infinite",
        shimmer:     "shimmer 2s linear infinite",
      },
      keyframes: {
        float:   { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};

export default config;
