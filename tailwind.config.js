/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cafe: {
          50: '#fdfbf7',
          100: '#f7ebe1',
          200: '#eadacc',
          300: '#d7bc9e',
          400: '#c29a70',
          500: '#a86238',
          600: '#8b4b28',
          700: '#6f3a1e',
          800: '#482715',
          900: '#1a0b00',
        }
      }
    },
  },
  plugins: [],
}

