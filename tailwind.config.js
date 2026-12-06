/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f5f7f7',
          100: '#e6ebeb',
          150: '#dbe3e3',
          200: '#ccd6d6',
          250: '#bfcbcb',
          300: '#63777a', // was #8fa3a4 (2.6:1) — now 4.94:1 on white, keeps the 'muted' feel
          350: '#5c7679', // = old ink-400; the old ink-400 is kept as ink-360 below for reference
          400: '#516a6c',
          360: '#5c7679',
          500: '#4f6a6d',
          600: '#3b5356',
          700: '#2b3f42',
          800: '#1d2c2f',
          900: '#101b1e',
          950: '#081113',
        },
        jade: {
          50: '#eefbf4',
          100: '#d5f5e5',
          200: '#ade9cf',
          300: '#77d7b3',
          400: '#40bd94',
          500: '#1ba17c',
          600: '#0f8165',
          700: '#0d6753',
          800: '#0d5244',
          900: '#0b443a',
        },
        cobalt: {
          50: '#eef4ff',
          100: '#dae7ff',
          200: '#bdd4ff',
          300: '#90b7ff',
          400: '#5c8fff',
          500: '#3667f6',
          600: '#2149eb',
          700: '#1a37d8',
          800: '#1c31ae',
          900: '#1d2f89',
        },
        ember: {
          50: '#fff5ed',
          100: '#ffe8d5',
          200: '#fecdaa',
          300: '#fda974',
          400: '#fb7c3c',
          500: '#f85d14',
          600: '#e9420a',
          700: '#c12f0b',
          800: '#992811',
          900: '#7b2411',
        },
        sand: {
          50: '#fcfaf7',
          100: '#f8f4ec',
          200: '#f0e8d9',
          300: '#e4d6bd',
          400: '#d3bc97',
          500: '#c1a074',
          600: '#a98a5c',
          700: '#8c6e4b',
          800: '#735a42',
          900: '#604c39',
        },
        global: {
          paper: '#fbfaf7',
          wash: '#f3f1ea',
          mist: '#e8eceb',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      // Type scale. Only fully-legible steps are tokenised: 11px, 12px and 13px.
      // (Sub-10px numerals in the scintigram SVG — axis ticks, scale bars — are
      // illustrative graphics rather than body copy and stay as arbitrary values.)
      fontSize: {
        '3xs': ['0.6875rem', { lineHeight: '1rem' }],
        '2xs': ['0.75rem', { lineHeight: '1.05rem' }],
        xs: ['0.8125rem', { lineHeight: '1.2rem' }],
        sm: ['0.875rem', { lineHeight: '1.4rem' }],
        base: ['0.9375rem', { lineHeight: '1.6rem' }],
      },
      letterSpacing: {
        tightest: '-0.045em',
        tighter: '-0.03em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 27, 30, 0.04), 0 8px 24px -12px rgba(16, 27, 30, 0.12)',
        lift: '0 2px 4px rgba(16, 27, 30, 0.04), 0 24px 48px -24px rgba(16, 27, 30, 0.22)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
        glow: '0 0 0 1px rgba(27,161,124,0.25), 0 18px 40px -18px rgba(27,161,124,0.45)',
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(0.32, 0.72, 0, 1)',
        gentle: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'orbit': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.6' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
        'drift': {
          '0%, 100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-10px,0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.32, 0.72, 0, 1) both',
        'fade-in': 'fade-in 0.4s ease both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.32, 0.72, 0, 1) both',
        'orbit': 'orbit 26s linear infinite',
        'pulse-ring': 'pulse-ring 2.6s ease-out infinite',
        'shimmer': 'shimmer 1.8s infinite',
        'drift': 'drift 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
