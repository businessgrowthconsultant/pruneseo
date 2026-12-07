import type { Config } from "tailwindcss";

/*
 * PruneSEO theme — Maya Web Studio look (reference design Md picked).
 * Pale blue page, warm cream bands, navy text, bright blue pill buttons,
 * sunny yellow accents, Caveat script words. No purple anywhere.
 *
 * Token names are historic (pine = brand blue, clay = sunny yellow);
 * the VALUES below are what the eye sees.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F2F8FF", // pale blue page background
        cream: "#FFF9EC", // warm cream for alternating bands
        sand: "#DCE6F2", // hairline borders
        ink: "#0E2A47", // navy text
        pine: "#2563EB", // bright blue — primary buttons, links
        "pine-deep": "#0E2A47", // navy — footer, dark panels
        moss: "#4A6584", // slate blue-grey for secondary text
        clay: "#FFC531", // sunny yellow — accents, highlights
        "clay-deep": "#1D4ED8", // deeper blue for small text links
        straw: "#FFC531", // sunny yellow highlight
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        script: ["var(--font-script)", "\"Segoe Script\"", "\"Bradley Hand\"", "cursive"],
      },
      animation: {
        "fade-up": "fadeUp .6s ease both",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pulseSlow: { "0%,100%": { opacity: ".5" }, "50%": { opacity: "1" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
    },
  },
  plugins: [],
};

export default config;
