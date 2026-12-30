import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef8f4",
          100: "#d9f0e8",
          200: "#b7e3d5",
          300: "#86cebb",
          400: "#4eaf99",
          500: "#2b917c",
          600: "#176b54",
          700: "#0f5743",
          800: "#10483d",
          900: "#0f3c33",
          950: "#08211c",
        },
        accent: {
          50: "#fdf6f0",
          100: "#fbe9db",
          200: "#f6d1b7",
          300: "#efb08b",
          400: "#e58a5f",
          500: "#c8643b",
          600: "#a94f2b",
          700: "#8a4528",
        },
      },
      fontFamily: {
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
