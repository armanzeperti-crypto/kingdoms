/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      colors: {
        obsidian: {
          950: '#07090E',
          900: '#0B0E14',
          850: '#101520',
          800: '#161D2C',
          700: '#212B40',
        },
        gold: {
          300: '#F5DF98',
          400: '#E5C158',
          500: '#D4AF37',
          600: '#A68324',
          700: '#785D17',
        },
        lapis: {
          400: '#38BDF8',
          500: '#1B8A9C',
          600: '#125F70',
        },
        crimson: {
          400: '#F87171',
          500: '#DC2626',
          600: '#991B1B',
        },
        ivory: '#F8F5EE',
        parchment: '#BEB39C',
      },
      boxShadow: {
        gold: '0 0 20px rgba(212, 175, 55, 0.22)',
        'gold-sm': '0 0 10px rgba(212, 175, 55, 0.16)',
        panel: '0 12px 32px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};
