/** OpsPulse MIS design tokens: executive analytics — navy, slate and restrained cyan. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#070e1a', 900: '#0b1526', 850: '#0e1a2e', 800: '#122139', 700: '#1c2b42', 600: '#2a3d5a', 500: '#3e5677', 400: '#7389a6', 300: '#9fb2ca', 200: '#c6d2e3', 100: '#e6edf6' },
        signal: { DEFAULT: '#22d3ee', soft: '#67e8f9', deep: '#0e7490' },
        good: '#5eead4', warn: '#f2b84b', bad: '#f87171'
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'] },
      boxShadow: { panel: '0 1px 0 rgba(255,255,255,.03) inset, 0 12px 32px -18px rgba(0,0,0,.7)' }
    }
  },
  plugins: []
};
