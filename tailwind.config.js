/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        discord: {
          primary: '#5865F2',
          secondary: '#4752C4',
          dark: '#2C2F33',
          darker: '#23272A',
          gray: '#99AAB5',
          light: '#F6F6F6',
        }
      }
    },
  },
  plugins: [],
}