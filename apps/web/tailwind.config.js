/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        clay: {
          700: '#4a2e1f',
          800: '#33211a',
          900: '#17100b',
          950: '#0d0806',
        },
        ember: {
          400: '#f0825e',
          500: '#e0704a',
          600: '#c1553b',
        },
      },
      fontFamily: {
        sans: [
          '"Segoe UI"',
          'Tahoma',
          '"Noto Kufi Arabic"',
          '"Noto Naskh Arabic"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
