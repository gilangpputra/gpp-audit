/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#15803d',
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        secondary: {
          DEFAULT: '#d4af37',
          50:  '#fefce8',
          100: '#fef9c3',
          400: '#d4af37',
          500: '#b8960c',
          700: '#854d0e',
        },
        tertiary: {
          DEFAULT: '#fdfbf7',
        },
        sand: {
          50:  '#fdfbf7',
          100: '#f8f1e4',
          200: '#f0e2c8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        arabic: ['Amiri', 'serif'],
      }
    },
  },
  plugins: [],
}
