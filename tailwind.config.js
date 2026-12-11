/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        kostify: {
          primary: '#105b42',
          light: '#167a59',
          dark: '#093728',
          accent: '#e5a93b',
          surface: '#f7f9f8',
        },
      },
      boxShadow: {
        glass: '0 12px 36px -6px rgba(9, 55, 40, 0.14), 0 4px 12px -2px rgba(9, 55, 40, 0.06)',
        pill: '0 16px 40px -8px rgba(9, 55, 40, 0.22)',
      },
    },
  },
  plugins: [],
};
