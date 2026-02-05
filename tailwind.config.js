/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('nativewind/preset')],
  content: [
    './app/**/*.{js,ts,tsx}',
    './src/**/*.{js,ts,tsx}',
    './components/**/*.{js,ts,tsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        night: '#0b0b0f',
        surface: '#12121a',
        success: '#16c784',
        danger: '#ea3943',
        primary: '#7c5cff'
      }
    }
  },
  plugins: []
}
