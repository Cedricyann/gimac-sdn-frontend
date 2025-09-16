/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", 
  ],
  darkMode: 'class', 
  theme: {
    extend: {
      // AJOUTER CETTE SECTION
      keyframes: {
        slideUp: {
          'from': { opacity: '0', transform: 'translateY(30px) scale(0.95)' },
          'to': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        logoFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        }
      },
      animation: {
        slideUp: 'slideUp 0.6s ease-out forwards',
        logoFloat: 'logoFloat 3s ease-in-out infinite',
        shake: 'shake 0.5s ease-in-out',
      }
      // FIN DE LA SECTION À AJOUTER
    },
  },
  plugins: [],
}