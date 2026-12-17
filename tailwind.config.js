/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#F4F4EF',
        surface: '#FFFFFF',
        elevated: '#F4F4EF',
        border: '#DCDCD3',
        primary: {
          DEFAULT: '#F6D34B',
          hover: '#EBC52F',
        },
        'deep-accent': '#B98D00',
        highlight: '#FFF1B8',
        content: {
          DEFAULT: '#121211',
          muted: '#54544E',
        },
        success: '#1E7A4C',
        warning: '#E3B341',
        danger: '#B3261E',
        info: '#56A6D9',
        // aliases suaves para migración
        accent: {
          DEFAULT: '#F6D34B',
          soft: '#FFF1B8',
          dark: '#B98D00',
        },
        ink: {
          950: '#121211',
          900: '#121211',
          800: '#121211',
          700: '#54544E',
        },
      },
      fontFamily: {
        sans: ['"General Sans"', 'system-ui', 'sans-serif'],
        display: ['"Clash Grotesk"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: 'none',
      },
      fontWeight: {
        medium: '600',
        bold: '600',
      },
    },
  },
  plugins: [],
}
