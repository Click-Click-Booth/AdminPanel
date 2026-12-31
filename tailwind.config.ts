import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        brand: {
          50: "#FFF0F5",
          100: "#FFE4EF",
          200: "#FECDD3",
          300: "#FDA4AF",
          400: "#FB7185",
          500: "#FF1E82", // Electric Luxury Pink
          600: "#E11471",
          700: "#BE125E",
          800: "#9F1250",
          900: "#500728",
          950: "#2B0214",
        },
        obsidian: {
          DEFAULT: "#0B0B0F",
          950: "#08080B",
          900: "#0F0F14",
          800: "#171720",
          700: "#242432",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
      },
      fontFamily: {
        sans: [
          "'Plus Jakarta Sans'",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        body: [
          "'Plus Jakarta Sans'",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: [
          "'Plus Jakarta Sans'",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      letterSpacing: {
        tighter: "-0.04em",
        tight: "-0.02em",
      },
      boxShadow: {
        "pink-glow": "0 0 35px -5px rgba(255, 30, 130, 0.45)",
        "pink-glow-lg": "0 0 65px -10px rgba(255, 30, 130, 0.55)",
        "glass-pink": "0 16px 40px -10px rgba(255, 30, 130, 0.18), inset 0 1px 2px rgba(255, 255, 255, 0.85)",
        "glass-dark": "0 20px 50px -10px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 30, 130, 0.35)",
      },
      backgroundImage: {
        "pink-gradient": "linear-gradient(135deg, #FF1E82 0%, #FF5EA6 50%, #E11471 100%)",
        "pink-glass": "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 240, 245, 0.55) 100%)",
        "pink-glass-dark": "linear-gradient(135deg, rgba(20, 12, 17, 0.85) 0%, rgba(35, 14, 25, 0.75) 100%)",
        "pink-radial": "radial-gradient(circle at center, rgba(255, 30, 130, 0.25) 0%, transparent 70%)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        marquee: "marquee 35s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
