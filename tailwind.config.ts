import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#12142B", soft: "#3E4260", mute: "#6B6F8A" },
        beam: { 50: "#EEF0FE", 100: "#DEE1FC", 200: "#BFC4F7", DEFAULT: "#3B41C9", 700: "#2A2F9E", 900: "#1B1F6B" },
        verify: { 50: "#E6F6F4", DEFAULT: "#0E9384", 700: "#0A6E63" },
        caution: { 50: "#FDF3E2", DEFAULT: "#B26A00", 700: "#8A5200" },
        risk: { 50: "#FDECE8", DEFAULT: "#D14127", 700: "#A32F19" },
        sand: { DEFAULT: "#F6F5F2", deep: "#EDEBE5" },
        line: { DEFAULT: "#E3E1DA", strong: "#CFCCC3" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "Georgia", "serif"],
        sans: ['"Be Vietnam Pro"', "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: { xl: "16px", "2xl": "20px", "3xl": "26px" },
      boxShadow: {
        card: "0 1px 2px rgba(18,20,43,.04), 0 8px 24px -16px rgba(18,20,43,.18)",
        lift: "0 2px 6px rgba(18,20,43,.06), 0 18px 40px -20px rgba(18,20,43,.28)",
      },
      maxWidth: { app: "480px" },
    },
  },
  plugins: [],
};
export default config;
