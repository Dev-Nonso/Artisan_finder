/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#e6f7f0",
          100: "#c3ebd9",
          500: "#008751",
          600: "#007043",
          700: "#005834",
        },
        gold: {
          400: "#ffdb4d",
          500: "#e6b800",
          600: "#cc9900",
        },
        darkBg: "#0f172a",
        cardBg: "#1e293b",
      },
    },
  },
  plugins: [],
};