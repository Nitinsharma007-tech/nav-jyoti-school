/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        school: {
          navy: '#102A43',
          'navy-dark': '#0B1D30',
          'navy-light': '#1C3D5A',
          blue: '#245B9B',
          'blue-light': '#3B82F6',
          gold: '#D6AD60',
          'gold-light': '#F3C978',
          'gold-dark': '#B8860B',
          slate: '#243447',
          'slate-light': '#486581',
          'slate-muted': '#627D98',
          bg: '#F8FAFC',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(16, 42, 67, 0.08)',
        'card-hover': '0 12px 30px -4px rgba(16, 42, 67, 0.15)',
        'gold-glow': '0 0 25px rgba(214, 173, 96, 0.35)',
      }
    },
  },
  plugins: [],
}
