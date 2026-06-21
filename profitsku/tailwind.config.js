/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F1729',
          light: '#1B2640',
          lighter: '#283452',
        },
        paper: {
          DEFAULT: '#FAF8F3',
          dim: '#F0ECE2',
          line: '#E2DCC9',
        },
        profit: {
          DEFAULT: '#1A7A5E',
          dim: '#E4F1EC',
          dark: '#125743',
        },
        loss: {
          DEFAULT: '#B91C1C',
          dim: '#FBEAEA',
          dark: '#7F1414',
        },
        warn: {
          DEFAULT: '#A8730A',
          dim: '#FBF1DD',
          dark: '#7A5407',
        },
        slate: {
          ink: '#5A6275',
        },
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        stamp: '0 1px 0 rgba(15,23,41,0.04), 0 1px 3px rgba(15,23,41,0.08)',
      },
    },
  },
  plugins: [],
}
