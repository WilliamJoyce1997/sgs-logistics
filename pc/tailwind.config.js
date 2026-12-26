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
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', 'SimSun', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif']
      },
      maxWidth: {
        site: '1440px'
      },
      borderRadius: {
        card: '6px'
      },
      boxShadow: {
        card: '0 10px 30px -14px rgba(74,12,17,.18)',
        lift: '0 22px 48px -22px rgba(74,12,17,.40)',
        inset: 'inset 0 1px 0 rgba(255,255,255,.5)'
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        float: 'float 6s ease-in-out infinite'
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        }
      }
    }
  },
  plugins: []
}
