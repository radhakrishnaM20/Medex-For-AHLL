
const colors = require('tailwindcss/colors')

module.exports = {
  purge: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // or 'media' or 'class'
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Poppins', '"Open Sans"'],
      },
      colors: {
        sky: colors.sky,
        teal: colors.teal,
        cyan: colors.sky,
        rose: colors.rose,
        indigo: colors.sky,
        primary: colors.sky,
        background: '#fafbfc',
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
