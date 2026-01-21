/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", // <-- penting untuk Expo Router
    "./components/**/*.{js,jsx,ts,tsx}",
    "./App.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        "primary-green": "#00BF63",
        secondary: "#8D8D8D",
        "green-dark": "#048949",
      },
    },
  },
  plugins: [],
};
