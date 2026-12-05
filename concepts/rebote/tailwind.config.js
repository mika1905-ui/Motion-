/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#0B1222', 900: '#0F172A', 800: '#17213A', 700: '#22304F', 600: '#33456B' },
        lime: { 200: '#D9F99D', 400: '#A3E635', 500: '#84CC16' },
        turf: { 500: '#2563EB', 600: '#1D4ED8', 700: '#1E40AF' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(163,230,53,.35), 0 18px 50px -12px rgba(163,230,53,.35)',
      },
    },
  },
  plugins: [],
}
