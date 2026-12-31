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
          navy: '#0F2537',
          'navy-dark': '#091724',
          'navy-light': '#1B3B56',
          blue: '#1E4E8C',
          'blue-light': '#3B82F6',
          emerald: '#0D9488',
          'emerald-light': '#14B8A6',
          gold: '#D6AD60',
          'gold-light': '#F3C978',
          'gold-dark': '#B48327',
          slate: '#1E293B',
          'slate-light': '#475569',
          'slate-muted': '#64748B',
          bg: '#F8FAFC',
          cream: '#FDFBF7',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 24px -4px rgba(15, 37, 55, 0.08), 0 1px 3px rgba(15, 37, 55, 0.04)',
        'card-hover': '0 20px 40px -8px rgba(15, 37, 55, 0.16), 0 4px 12px rgba(15, 37, 55, 0.06)',
        'soft-elevated': '0 10px 30px -5px rgba(15, 37, 55, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        'gold-glow': '0 0 28px rgba(214, 173, 96, 0.42)',
      }
    },
  },
  plugins: [],
}
