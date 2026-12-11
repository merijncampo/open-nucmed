/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          // Blue-grey, the design's slate axis. The extra 150/250/350/360 steps are
          // kept because components and the contrast script reference them; they now
          // sit on the same axis as the rest of the scale.
          50: '#f7f9fb',
          100: '#eef2f6',
          150: '#e2e8f0',
          200: '#d5dee8',
          250: '#c2cedb',
          300: '#64748b', // 4.76:1 on white — kept as the muted step the audit expects
          350: '#5b6b80',
          360: '#5b6b80',
          400: '#4f5f73',
          500: '#475569',
          600: '#3b4a5c',
          700: '#2c3a4b',
          800: '#1e293b',
          900: '#111827', // the design's heading colour
          950: '#0b1220',
        },
        jade: {
          // The azure from the design (was the house green). The token is called
          // `jade` because 50 files use it and a rename buys nothing but risk;
          // what matters is that there is exactly one accent, and this is it.
          50: '#f2f7ff',
          100: '#e3edff',
          200: '#c9dcff',
          300: '#8db6f5',
          400: '#84b2fb',
          500: '#6faef7', // the design's #6FAEF7
          600: '#3b82f6',
          700: '#2563eb',
          800: '#1d4ed8',
          900: '#1e40af',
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
          // The design's ground: white, with a faint blue-grey wash for sections.
          // (Was a warm paper tone; the cool axis is what makes the azure sing.)
          paper: '#ffffff',
          wash: '#f7f9fc',
          mist: '#eef2f7',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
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
        // Display steps for the hero. The design goes to 8rem; the largest step here
        // is 7rem and only used at >=1280px, where it still fits the 82rem wrap.
        '7xl': ['5.5rem', { lineHeight: '0.92', letterSpacing: '-0.045em' }],
        '8xl': ['7rem', { lineHeight: '0.9', letterSpacing: '-0.05em' }],
      },
      letterSpacing: {
        tightest: '-0.045em',
        tighter: '-0.03em',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
        '6xl': '3rem',
        hero: '2rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 27, 30, 0.04), 0 8px 24px -12px rgba(16, 27, 30, 0.12)',
        lift: '0 2px 4px rgba(16, 27, 30, 0.04), 0 24px 48px -24px rgba(16, 27, 30, 0.22)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
        glow: '0 0 0 1px rgba(111,174,247,0.35), 0 18px 40px -18px rgba(59,130,246,0.35)',
        // The design's plate: a hairline border plus a very shallow drop shadow.
        plate: '0 1px 2px rgba(17,24,39,0.04), 0 2px 10px -6px rgba(17,24,39,0.08)',
        'plate-hover': '0 2px 4px rgba(17,24,39,0.05), 0 16px 32px -18px rgba(17,24,39,0.16)',
        // Neumorphic pair: light from the top-left, as the design's buttons do.
        neumo: '6px 6px 12px rgba(209,217,230,0.9), -6px -6px 12px #ffffff',
        'neumo-hover': '8px 8px 16px rgba(209,217,230,0.95), -8px -8px 16px #ffffff',
        'neumo-inset': 'inset 4px 4px 8px rgba(209,217,230,0.9), inset -4px -4px 8px #ffffff',
      },
      transitionTimingFunction: {
        swift: 'cubic-bezier(0.32, 0.72, 0, 1)',
        gentle: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
        // The design's entrance curve: fast out, long settle.
        rise: 'cubic-bezier(0.16, 1, 0.3, 1)',
        // A slight overshoot for things that appear (chips, dots, count badges).
        pop: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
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
        orbit: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: '0.6' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-10px,0)' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'dot-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(0.82)', opacity: '0.72' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.32, 0.72, 0, 1) both',
        'fade-in': 'fade-in 0.4s ease both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.32, 0.72, 0, 1) both',
        orbit: 'orbit 26s linear infinite',
        'pulse-ring': 'pulse-ring 2.6s ease-out infinite',
        shimmer: 'shimmer 1.8s infinite',
        drift: 'drift 9s ease-in-out infinite',
        'rise-in': 'rise-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        'dot-pulse': 'dot-pulse 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
