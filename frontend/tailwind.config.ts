// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          // Literary-inspired color palette
          parchment: {
            50: '#fefcf3',
            100: '#fdf8e4',
            200: '#fbefc4',
            300: '#f7e099',
            400: '#f1ca6c',
            500: '#eab549',
            600: '#d99d37',
            700: '#b5812f',
            800: '#92662e',
            900: '#775429',
          },
          ink: {
            50: '#f8fafc',
            100: '#f1f5f9',
            200: '#e2e8f0',
            300: '#cbd5e1',
            400: '#94a3b8',
            500: '#64748b',
            600: '#475569',
            700: '#334155',
            800: '#1e293b',
            900: '#0f172a',
          },
          burgundy: {
            50: '#fdf2f8',
            100: '#fce7f3',
            200: '#fbcfe8',
            300: '#f9a8d4',
            400: '#f472b6',
            500: '#8b1538',
            600: '#7f1d1d',
            700: '#701a1a',
            800: '#5f1f1f',
            900: '#4c1d1d',
          },
          gold: {
            50: '#fffbeb',
            100: '#fef3c7',
            200: '#fde68a',
            300: '#fcd34d',
            400: '#fbbf24',
            500: '#f59e0b',
            600: '#d97706',
            700: '#b45309',
            800: '#92400e',
            900: '#78350f',
          }
        },
        fontFamily: {
          'serif': ['Crimson Text', 'Times New Roman', 'serif'],
          'sans': ['Inter', 'Helvetica', 'Arial', 'sans-serif'],
          'heading': ['Playfair Display', 'Georgia', 'serif'],
        },
        animation: {
          'fade-in': 'fadeIn 0.5s ease-in-out',
          'slide-up': 'slideUp 0.3s ease-out',
          'bounce-gentle': 'bounceGentle 0.6s ease-in-out',
          'shimmer': 'shimmer 2s linear infinite',
        },
        keyframes: {
          fadeIn: {
            '0%': { opacity: '0' },
            '100%': { opacity: '1' },
          },
          slideUp: {
            '0%': { transform: 'translateY(10px)', opacity: '0' },
            '100%': { transform: 'translateY(0)', opacity: '1' },
          },
          bounceGentle: {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-4px)' },
          },
          shimmer: {
            '0%': { transform: 'translateX(-100%)' },
            '100%': { transform: 'translateX(100%)' },
          },
        },
        boxShadow: {
          'book': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(139, 21, 56, 0.1)',
          'page': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(139, 21, 56, 0.06)',
        },
      },
    },
    plugins: [],
  }