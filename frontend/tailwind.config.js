/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
      },
      colors: {
        gray: {
          700: 'hsl(0 0% 17%)',
          800: 'hsl(0 0% 12%)',
          900: 'hsl(0 0% 6%)'
        },
        // Mode-aware colors
        chill: {
          primary: '#60A5FA',
          secondary: '#93C5FD',
          accent: '#DBEAFE'
        },
        chaos: {
          primary: '#F59E0B',
          secondary: '#FBBF24',
          accent: '#FEF3C7'
        },
        wholesome: {
          primary: '#34D399',
          secondary: '#6EE7B7',
          accent: '#D1FAE5'
        }
      }
    },
  },
  plugins: [],
}
