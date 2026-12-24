/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      screens: {
        // Phones held sideways
        short: { raw: "(orientation: landscape) and (max-height: 500px)" },
      },
      colors: {
        ink: "#0b0c0d",
        paper: "#e9ebec",
        silver: "#a9adb1",
        violet: "#8b6cff",
        mint: "#35e0a6",
        amber: "#ffc04a",
        coral: "#ff7d61",
      },
      fontSize: {
        hero: ["clamp(3rem, min(12.5vw, 24svh), 12rem)", { lineHeight: "0.92", letterSpacing: "-0.045em" }],
        title: ["clamp(2.1rem, min(5.4vw, 11svh), 4.75rem)", { lineHeight: "1.02", letterSpacing: "-0.03em" }],
      },
      spacing: {
        section: "clamp(5rem, 11vw, 10rem)",
      },
    },
  },
  plugins: [],
};
