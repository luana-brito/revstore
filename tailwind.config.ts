import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "hero-fire":
          "linear-gradient(135deg, #0D0D0D 0%, #2a1510 18%, #5c2418 35%, #8b2e1a 50%, #b8381a 65%, #c94512 78%, #E85D04 88%, #f08c3a 95%, #f5a742 100%)",
        "hero-fire-mobile":
          "linear-gradient(180deg, #0D0D0D 0%, #3d1a12 25%, #7a281a 45%, #b8381a 65%, #E85D04 85%, #f08c3a 100%)",
        "hero-light":
          "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 25%, #FDE68A 40%, #FCD34D 55%, #F59E0B 70%, #E85D04 85%, #D35400 100%)",
        "hero-light-mobile":
          "linear-gradient(180deg, #FFFBEB 0%, #FEF3C7 30%, #FDE68A 55%, #F59E0B 80%, #E85D04 100%)",
      },
      keyframes: {
        "ray-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "flash": {
          "0%, 100%": { opacity: "0" },
          "10%, 30%": { opacity: "0.7" },
          "20%": { opacity: "1" },
        },
      },
      animation: {
        "ray-spin": "ray-spin 30s linear infinite",
        "flash": "flash 0.4s ease-out",
      },
      colors: {
        rev: {
          orange: "#E85D04",
          "orange-dark": "#D35400",
          "orange-light": "#F39C12",
          black: "#0D0D0D",
          white: "#FAFAFA",
          gray: {
            50: "#F5F5F5",
            100: "#E5E5E5",
            200: "#CCCCCC",
            300: "#A3A3A3",
            400: "#737373",
            500: "#525252",
            600: "#404040",
            700: "#262626",
            800: "#171717",
            900: "#0D0D0D",
            950: "#050505",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "monospace"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
