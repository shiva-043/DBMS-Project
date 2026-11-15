/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        rail: {
          red: "#C8102E",
          darkred: "#A50F27",
          lightred: "#FDF2F4",
          charcoal: "#202124",
          navy: "#142D4E",
          dark: "#0B192C",
          blue: "#1E3E62",
          light: "#E0E8F0",
          accent: "#C8102E",
          orange: "#E25822",
          surface: "#F5F6F7",
          border: "#E2E8F0",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
