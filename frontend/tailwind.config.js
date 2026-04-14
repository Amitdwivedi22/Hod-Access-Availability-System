/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbff",
          100: "#d8f5ff",
          500: "#0ea5e9",
          700: "#0369a1",
          950: "#082f49"
        }
      }
    },
  },
  plugins: [],
};
