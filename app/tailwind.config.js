const colors = require('tailwindcss/colors')

const themePrimary = {
  '50': '#e1eae3',
  '100': '#b4cab9',
  '200': '#82a78a',
  '300': '#50845b',
  '400': '#2b6938',
  '500': '#054f15',
  '600': '#044812',
  '700': '#043f0f',
  '800': '#03360c',
  '900': '#012606',
}

module.exports = {
  purge: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // or 'media' or 'class'
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Poppins', '"Open Sans"'],
        'serif':['New Times Roman', '"Open serif"']
      },
      colors: {
        primary: themePrimary,
        secondary: colors.white,
        background: '#eff2ed',
        surface: '#b8cfb5',
        card: '#CCD5AE',
        warn: '#f7961e',
        error: '#d87e47',
        onPrimary: colors.white,
        onSecondary: colors.black,
        onSurface: themePrimary["900"],
      },
    },
  },
  variants: {
    extend: {},
  },
  
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('@tailwindcss/line-clamp'),
    // require('tw-elements/dist/plugin')
    ],
}
