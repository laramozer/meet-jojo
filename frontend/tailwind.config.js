/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        meet: {
          dark: '#202124',
          darker: '#1a1a1c',
          surface: '#2d2e31',
          border: '#3c4043',
          green: '#1a73e8',
          red: '#ea4335',
          text: '#e8eaed',
          muted: '#9aa0a6',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
