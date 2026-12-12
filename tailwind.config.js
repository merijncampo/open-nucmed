/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        scrim: 'rgb(var(--scrim) / <alpha-value>)',
        ink: {
          // Blue-grey, the design's slate axis, and the *only* colour that changes
          // between themes: every step is a CSS custom property, so `bg-white`
          // could stay white while `bg-ink-950` became the page in dark mode.
          // The extra 150/250/350/360 steps are kept because components and the
          // contrast script reference them; they sit on the same axis.
          //
          // Light values are the design's; dark values are in `global.css` under
          // `:root[data-theme='dark']`. `<alpha-value>` keeps `/60` opacity working.
          50: 'rgb(var(--ink-50) / <alpha-value>)',
          100: 'rgb(var(--ink-100) / <alpha-value>)',
          150: 'rgb(var(--ink-150) / <alpha-value>)',
          200: 'rgb(var(--ink-200) / <alpha-value>)',
          250: 'rgb(var(--ink-250) / <alpha-value>)',
          300: 'rgb(var(--ink-300) / <alpha-value>)', // 4.76:1 on white — the muted step the audit expects
          350: 'rgb(var(--ink-350) / <alpha-value>)',
          360: 'rgb(var(--ink-350) / <alpha-value>)',
          400: 'rgb(var(--ink-400) / <alpha-value>)',
          500: 'rgb(var(--ink-500) / <alpha-value>)',
          600: 'rgb(var(--ink-600) / <alpha-value>)',
          700: 'rgb(var(--ink-700) / <alpha-value>)',
          800: 'rgb(var(--ink-800) / <alpha-value>)',
          900: 'rgb(var(--ink-900) / <alpha-value>)', // the design's heading colour
          950: 'rgb(var(--ink-950) / <alpha-value>)',
        },
        // `bg-white` is the *card* surface, not the colour white. It therefore
        // follows the theme: white in light mode, elevated slate in dark mode.
        // The two places that genuinely mean paper-white (text on the dark plate,
        // the announcement bar) use `bg-paper` / `text-paper`.
        white: 'rgb(var(--surface) / <alpha-value>)',
        paper: 'rgb(var(--paper) / <alpha-value>)',
        // Text, hairline and the raised surface *on* that plate. The plate does
        // not invert, so `text-white` (which is the card colour) cannot be used
        // for its type: that class would turn slate-grey in dark mode.
        'plate-text': 'rgb(var(--plate-ink) / <alpha-value>)',
        'plate-line': 'rgb(var(--plate-line) / <alpha-value>)',
        'plate-muted': 'rgb(148 163 184 / <alpha-value>)',
        'plate-raised': 'rgb(var(--plate-raised) / <alpha-value>)',
        // The dark plate (announcement bar, footer, hero scan, the dark sections).
        // It is *not* the inverse of `ink-950`: in dark mode `ink-950` is near-white
        // text, so anything that paints a dark surface points here instead.
        plate: 'rgb(var(--plate) / <alpha-value>)',
        jade: {
          // The azure from the design (was the house green). The token is called
          // `jade` because 50 files use it and a rename buys nothing but risk;
          // what matters is that there is exactly one accent, and this is it.
          //
          // 300/600/700/800 are vars: the 600 and 700 are action colours, and on a
          // dark ground the design's #3b82f6 only reaches 3.7:1. The dark theme
          // swaps in lighter steps (see `global.css`) so a link stays AA.
          50: 'rgb(var(--accent-50) / <alpha-value>)',
          100: 'rgb(var(--accent-100) / <alpha-value>)',
          200: 'rgb(var(--accent-200) / <alpha-value>)',
          300: 'rgb(var(--accent-300) / <alpha-value>)',
          400: '#84b2fb',
          500: '#6faef7', // the design's #6FAEF7
          600: 'rgb(var(--accent-600) / <alpha-value>)',
          700: 'rgb(var(--accent-700) / <alpha-value>)',
          800: 'rgb(var(--accent-800) / <alpha-value>)',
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
          // Vars rather than literals: this pair is what a dark theme repaints.
          paper: 'rgb(var(--paper) / <alpha-value>)',
          wash: 'rgb(var(--wash) / <alpha-value>)',
          mist: 'rgb(var(--mist) / <alpha-value>)',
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
        // Every step is multiplied by `--type-scale`, which the reader sets in
        // Instellingen (100 / 108 / 116 %). Scaling the type instead of the root
        // font size keeps the layout grid and the spacing on the design's values,
        // and means the hero cannot overflow a 320 px screen because someone asked
        // for larger text.
        '3xs': ['calc(0.6875rem * var(--type-scale, 1))', { lineHeight: '1rem' }],
        '2xs': ['calc(0.75rem * var(--type-scale, 1))', { lineHeight: '1.05rem' }],
        xs: ['calc(0.8125rem * var(--type-scale, 1))', { lineHeight: '1.2rem' }],
        sm: ['calc(0.875rem * var(--type-scale, 1))', { lineHeight: '1.4rem' }],
        base: ['calc(0.9375rem * var(--type-scale, 1))', { lineHeight: '1.6rem' }],
        // Display steps for the hero. The design goes to 8rem; the largest step
        // here is 7rem and only used at >=1280px, where it still fits the 82rem wrap.
        '7xl': [
          'calc(5.5rem * var(--type-scale, 1))',
          { lineHeight: '0.92', letterSpacing: '-0.045em' },
        ],
        '8xl': [
          'calc(7rem * var(--type-scale, 1))',
          { lineHeight: '0.9', letterSpacing: '-0.05em' },
        ],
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
        // `soft` is the old 24 px-blur card shadow, kept only for the two places
        // that still want a *raised* object rather than a plate: the active row in
        // the command palette and the 404 disc. Everything that is a card on the
        // page uses `plate` — see `docs/ontwerp.md` §3.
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
