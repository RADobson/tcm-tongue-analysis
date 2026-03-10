import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        tcm: {
          bg: "#0a0a0a",
          surface: "#141414",
          border: "#262626",
          accent: "#D4A574",
          "accent-light": "#E8C9A0",
          "accent-dark": "#B8895A",
          muted: "#737373",
          text: "#E5E5E5",
          "text-dim": "#A3A3A3",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
