import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "orbit-purple": "#505086",
        "solar-gold": "#FFBA00",
        "nebula-laven": "#6B6BA8",
        "stellar-gray": "#F3F4F6",
        "space-black": "#1F2937",
        "growth-green": "#22C55E",
      },
      fontFamily: {
        arabic: ["var(--font-ibm-plex-arabic)", "var(--font-tajawal)", "sans-serif"],
        heading: ["var(--font-tajawal)", "sans-serif"],
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #505086 0%, #6B6BA8 100%)",
        "gold-gradient": "linear-gradient(135deg, #FFBA00 0%, #FF9500 100%)",
      },
      borderRadius: {
        card: "12px",
        "card-lg": "16px",
      },
    },
  },
  plugins: [],
};

export default config;
