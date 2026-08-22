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
        paper: "#fffdf6",
        ink: "#000000",
        coal: {
          DEFAULT: "#171e19",
          soft: "#272727",
        },
        smoke: "#f2f1ec",
        brand: {
          DEFAULT: "#ffe17c",
          deep: "#ffbc2e",
        },
        sage: {
          DEFAULT: "#b7c6c2",
          light: "#d9e1dd",
        },
        mute: "#525a54",
        danger: "#e5484d",
        warning: "#ffbc2e",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "brut-xs": "2px 2px 0px 0px #000000",
        brutal: "4px 4px 0px 0px #000000",
        "brutal-lg": "8px 8px 0px 0px #000000",
        "brutal-xl": "12px 12px 0px 0px #000000",
      },
      borderRadius: {
        brut: "12px",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
