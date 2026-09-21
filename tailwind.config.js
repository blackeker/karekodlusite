/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cafe: {
          50: '#171717',
          100: '#262626',
          200: '#404040',
          300: '#525252',
          400: '#d4af37',
          500: '#c59b27',
          600: '#b08518',
          700: '#8a650f',
          800: '#121212',
          900: '#0a0a0a',
        },
        gold: {
          300: '#f6e05e',
          400: '#ecc94b',
          500: '#d4af37',
          600: '#c59b27',
          700: '#9b7618',
        }
      }
    },
  },
  plugins: [],
}

