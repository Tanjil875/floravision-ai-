/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#173C2C",
        botanical: "#2F704C",
        sage: "#DCE9D8",
        cream: "#F7F6EF",
        paper: "#FCFBF6",
        ink: "#1D3025",
        moss: "#5F7F69",
        fern: "#3C6B4E",
        bark: "#8A6A4F",
        clay: "#A9553A",
        gold: "#B99546",
        dark: {
          DEFAULT: "#1D3025",
          5: "rgba(29,48,37,0.05)",
          10: "rgba(29,48,37,0.1)",
          15: "rgba(29,48,37,0.15)",
          20: "rgba(29,48,37,0.2)",
          30: "rgba(29,48,37,0.3)",
          40: "rgba(29,48,37,0.4)",
          50: "rgba(29,48,37,0.5)",
          60: "rgba(29,48,37,0.6)",
          70: "rgba(29,48,37,0.7)",
          80: "rgba(29,48,37,0.8)",
          90: "rgba(29,48,37,0.9)",
        },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', "Fraunces", "Georgia", "serif"],
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23,60,44,.05), 0 12px 28px -18px rgba(23,60,44,.28)",
        lift: "0 2px 6px rgba(23,60,44,.06), 0 28px 60px -30px rgba(23,60,44,.42)",
        inset: "inset 0 1px 0 rgba(255,255,255,.6)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      transitionTimingFunction: {
        botanical: "cubic-bezier(.22,.61,.36,1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        scan: {
          "0%": { top: "-4%", opacity: "0" },
          "12%": { opacity: "1" },
          "88%": { opacity: "1" },
          "100%": { top: "102%", opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1.5deg)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "scale(.96) translateY(8px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up .7s cubic-bezier(.22,.61,.36,1) both",
        "fade-in": "fade-in .4s ease both",
        scan: "scan 2.2s cubic-bezier(.4,0,.6,1) infinite",
        float: "float 7s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
        "pop-in": "pop-in .3s cubic-bezier(.22,.61,.36,1) both",
        "slide-up": "slide-up .45s cubic-bezier(.22,.61,.36,1) both",
      },
    },
  },
  plugins: [],
};
