/** @type {import('tailwindcss').Config} */
export default {
  content: ['../shared/*.vue', './index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#8A1C24',
          dark: '#6A1219',
          deep: '#4A0C11',
          mid: '#B23A41',
          soft: '#FBF5F3',
          mist: '#F6EBE8',
          line: '#EAD7D3'
        },
        ink: {
          DEFAULT: '#2A2320',
          soft: '#6B5B55',
          faint: '#9C8E88'
        },
        gold: {
          DEFAULT: '#B08A5A',
          light: '#D7BE97'
        }
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif']
      }
    }
  },
  plugins: []
}
