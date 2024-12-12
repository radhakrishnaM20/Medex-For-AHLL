const colors = require('tailwindcss/colors')

const themePrimary = {
  '50': '#e1eae3',
  '150': '#d5dfd5',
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
const grayBackground = {
  '50': '#f9fafb',
  '100': '#f3f4f6',
  '200': '#e5e7eb',
  '300': '#d1d5db',
  '400': '#9ca3af',
  '500': '#6b7280',
  '600': '#4b5563',
  '700': '#374151',
  '800': '#1f2937',
  '900': '#111827',
}


module.exports = {
  purge: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // or 'media' or 'class'
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Poppins', '"Open Sans"'],
        'serif':['New Times Roman', '"Open serif"'],
        'times': ['Times New Roman', 'serif'],
        'georgia': ['Georgia', 'serif'],
        'monaco': ['Monaco', 'monospace'],
        'courier': ['Courier New', 'monospace'],
        'sansVerdana': ['Verdana', 'sans-serif'],
      },
      colors: {
        ...colors,
        primary: themePrimary,
        secondary: grayBackground,
        customColor: '#0e7490',
        //secondary: colors.white,
        background: '#eff2ed',
        surface: '#b8cfb5',
        card: '#CCD5AE',
        openStatus: '#dcfce7',
        pendingStatus: '#fef9c3',
        closedStatus: '#dbeafe',
        cancelledStatus: '#fee2e2',
        valueTransferStatus: '#f3e8ff',
        warn: '#f7961e',
        error: '#d87e47',
        onPrimary: colors.white,
        onSecondary: colors.black,
        onSurface: themePrimary["900"],
      },
      screens: {
        'print': { 'raw': 'print' },
    }
    },
  },
  variants: {
    extend: {},
  },
  important: true,
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('@tailwindcss/line-clamp'),
    require('tailwind-scrollbar-hide'),
    // require('tw-elements/dist/plugin')
    ],
}