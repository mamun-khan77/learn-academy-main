/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '420px',
      },
      colors: {
        // ----------------------------------------------------
        // Fixed 3-Color Strict Palette
        // Primary: Deep Teal (#073B3A)
        // Secondary: White (#FFFFFF)
        // Accent: Emerald Green (#10B981)
        // ----------------------------------------------------
        primary: {
          DEFAULT: '#073B3A', // Primary Deep Teal
          50: '#F0F7F6',
          100: '#E0EFEB',
          200: '#C2DFD8',
          300: '#94C6BB',
          400: '#4D9989',
          500: '#073B3A',
          600: '#073B3A',
          700: '#073B3A',
          800: '#052F2E',
          900: '#032120',
          950: '#021615',
        },
        secondary: {
          DEFAULT: '#FFFFFF', // Secondary White
          50: '#FFFFFF',
          100: '#FFFFFF',
          200: '#FFFFFF',
          300: '#FFFFFF',
          400: '#FFFFFF',
          500: '#FFFFFF',
          600: '#FFFFFF',
          700: '#FFFFFF',
          800: '#FAFAFA',
          900: '#F5F5F5',
        },
        accent: {
          DEFAULT: '#10B981', // Accent Emerald Green
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        emerald: {
          DEFAULT: '#10B981',
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
        },
        success: {
          50: '#ECFDF5',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
        },
        danger: {
          50: '#FEF2F2',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
        },
        ink: {
          DEFAULT: '#073B3A', // Primary Text is Deep Teal
          muted: '#3D5E5C',   // Muted Deep Teal
          light: '#6B8987',
          inverted: '#FFFFFF',
        },
        canvas: {
          DEFAULT: '#FFFFFF', // Background Light is White
          dark: '#073B3A',    // Dark Background is Deep Teal
        },
        surface: {
          DEFAULT: '#FFFFFF', // Surface Light is White
          dark: '#052F2E',    // Dark Surface is Deep Teal Surface
          elevated: '#084846',
        },
        line: {
          DEFAULT: '#E2E8F0',
          dark: '#0B4F4E',
        },
      },
      fontFamily: {
        sans: ['Inter', '"Noto Sans Bengali"', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(7, 59, 58, 0.05), 0 4px 16px rgba(7, 59, 58, 0.06)',
        'card-dark': '0 2px 8px rgba(0, 0, 0, 0.3)',
        lift: '0 8px 24px rgba(7, 59, 58, 0.12)',
        'lift-dark': '0 8px 24px rgba(0, 0, 0, 0.4)',
        glow: '0 0 16px rgba(16, 185, 129, 0.3)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-up': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-left': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out forwards',
        'fade-in': 'fade-in 0.3s ease-out forwards',
        'scale-up': 'scale-up 0.25s ease-out forwards',
        'slide-left': 'slide-left 0.25s ease-out forwards',
      },
    },
  },
  plugins: [],
};
