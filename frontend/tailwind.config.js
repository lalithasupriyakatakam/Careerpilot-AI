/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe7ff",
          300: "#a7c2ff",
          500: "#4f6df5",
          600: "#3b53dc",
          700: "#2f41ad",
          900: "#1c2768",
        },
      },
    },
  },
  plugins: [],
};
