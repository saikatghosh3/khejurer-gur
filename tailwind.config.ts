import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "701px",
      lg: "901px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      colors: {
        green: { DEFAULT: "#174c27", 600: "#236536", 700: "#153d24" },
        forest: "#174c27",
        leaf: "#2f8b35",
        orange: "#b85a24",
        jaggery: "#a94b18",
        cream: { DEFAULT: "#fff9ed", bg: "#fffdf8" },
        ink: "#22251d",
        muted: "#77796e",
        line: "#e9e2d5",
        sand: "#f7f4e9",
        hero: "#f3f1df",
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', "Arial", "sans-serif"],
        display: ['"Playfair Display"', "serif"],
      },
      keyframes: {
        productIn: {
          from: { opacity: "0", transform: "translateY(12px) scale(.97)" },
          to: { opacity: "1", transform: "none" },
        },
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideIn: {
          from: { transform: "translateX(30px)", opacity: ".5" },
          to: { transform: "none", opacity: "1" },
        },
      },
      animation: {
        "product-in": "productIn .5s ease",
        "fade-in": "fadeIn .2s",
        "slide-in": "slideIn .3s ease",
      },
    },
  },
  plugins: [],
};

export default config;
