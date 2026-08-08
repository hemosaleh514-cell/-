/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fdf2f3",
          100: "#fce4e6",
          200: "#f9ccd0",
          300: "#f4a3ab",
          400: "#ed7280",
          500: "#e0485a",
          600: "#800020",
          700: "#6b001b",
          800: "#5a0016",
          900: "#4b0012",
        },
        maroon: {
          DEFAULT: "#800020",
          light: "#a0002a",
          dark: "#600018",
        },
      },
    },
  },
  plugins: [],
};
