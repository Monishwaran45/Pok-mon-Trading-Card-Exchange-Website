/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pokemon: {
          red: '#EE1515',
          blue: '#3B4CCA',
          yellow: '#FFDE00',
          electric: '#F7D02C',
          fire: '#F08030',
          water: '#6890F0',
          grass: '#78C850',
          psychic: '#F85888',
          dark: '#705848',
          steel: '#B8B8D0',
        },
      },
      fontFamily: {
        pokemon: ['Flexo', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
