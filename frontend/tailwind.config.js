/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17212b',
        paper: '#f6f7f9',
        coral: '#ed725c',
        muted: '#718096',
      },
      boxShadow: {
        soft: '0 18px 55px rgba(22, 34, 48, 0.08)',
      },
    },
  },
  plugins: [],
};
