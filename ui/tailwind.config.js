/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        tranquil: {
          50: '#f0f9f8',
          100: '#d9f2ef',
          200: '#b8e6e0',
          300: '#8fd6cc',
          400: '#66c3b4',
          500: '#41ae9a',
          600: '#2f907f',
          700: '#287567',
          800: '#235e54',
          900: '#1f4e46',
        },
        slate: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50:  '#f8fafc',
        },
      },
    },
  },
  plugins: [],
}

