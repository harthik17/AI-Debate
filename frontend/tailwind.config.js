/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6F86A6',
          50: '#F4F7FA',
          100: '#E8EEF5',
          200: '#D4DFEC',
          300: '#B6C7DC',
          400: '#8FA4C0',
          500: '#6F86A6',
          600: '#D0DDEA',
          700: '#536A89',
          800: '#42556F',
          900: '#36455B',
        },
        indigo: {
          DEFAULT: '#7B7E9E',
          300: '#C5C7D8',
          400: '#6E7294',
          500: '#7B7E9E',
          600: '#D4D6E5',
        },
        success: '#557E72',
        warning: '#9A7948',
        error: '#9E616B',
        dark: {
          DEFAULT: '#F4F6F9',
          50: '#F8F9FB',
          100: '#ECEFF4',
          200: '#E5EAF0',
        },
        ink: {
          DEFAULT: '#3A4250',
          secondary: '#5C6677',
          muted: '#737E90',
          soft: '#949EAE',
        },
        pastel: {
          lavender: '#ECEBF3',
          blush: '#F3ECEE',
          sky: '#E7EEF6',
          mint: '#E8F0ED',
          peach: '#F4EFE9',
          butter: '#F4F0E6',
          lilac: '#E4E6EE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(145deg, #F6F7FA 0%, #EFF2F7 52%, #F1F4F3 100%)',
        'card-gradient': 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(246,248,251,0.78) 100%)',
        'glow-blue': 'radial-gradient(circle at center, rgba(182,199,220,0.32) 0%, transparent 70%)',
        'glow-indigo': 'radial-gradient(circle at center, rgba(197,199,216,0.32) 0%, transparent 70%)',
      },
      boxShadow: {
        'glow-blue': '0 1px 2px rgba(58,66,80,0.04), 0 10px 26px rgba(100,118,142,0.10)',
        'glow-indigo': '0 2px 6px rgba(58,66,80,0.05), 0 14px 32px rgba(100,118,142,0.13)',
        'glow-sm': '0 2px 8px rgba(100,118,142,0.08)',
        'glass': '0 1px 2px rgba(58,66,80,0.03), 0 12px 32px rgba(100,118,142,0.09)',
        'card': '0 1px 3px rgba(58,66,80,0.04), 0 8px 24px rgba(100,118,142,0.07)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 7s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
        'gradient': 'gradient 10s ease infinite',
        'shimmer': 'shimmer 2.4s linear infinite',
        'beam': 'beam 4s ease-in-out infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
