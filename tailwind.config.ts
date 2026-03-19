// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{vue,js,ts}',
    './server/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        traffic: {
          low:    '#22c55e',
          medium: '#f59e0b',
          high:   '#ef4444',
        }
      }
    },
  },
  plugins: [],
}