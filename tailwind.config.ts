import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F7F8FC",
        ink: "#11121A",
        indigo: {
          DEFAULT: "#3B2FD4",
          dark: "#241B8C",
          light: "#EEF0FF",
        },
        signal: {
          DEFAULT: "#FF6A2B",
          dark: "#D6501A",
          light: "#FFE7D9",
        },
        mint: {
          DEFAULT: "#17A673",
          light: "#E3F7EE",
        },
        slate: {
          950: "#0B0C14",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, transparent, #F7F8FC), linear-gradient(to right, #E4E6F5 1px, transparent 1px), linear-gradient(to bottom, #E4E6F5 1px, transparent 1px)",
      },
      keyframes: {
        "draw-path": {
          from: { strokeDashoffset: "1" },
          to: { strokeDashoffset: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
