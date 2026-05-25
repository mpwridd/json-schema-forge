import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forge: {
          bg: "#0a0f1a",
          card: "#111827",
          border: "#1e293b",
          accent: "#06b6d4",
          glow: "#22d3ee",
          ember: "#f97316",
          steel: "#64748b",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        glow: "glow 2s ease-in-out infinite alternate",
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(6,182,212,0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(6,182,212,0.6)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
