/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3EC',
        cream: '#FCFAF6',
        sand: '#EDE4D6',
        beige: '#DED2BF',
        clay: '#C4B29A',
        walnut: '#6A4A34',
        oak: '#B18A5C',
        brass: '#A17F45',
        charcoal: '#26221E',
        ink: '#151310',
        stone: '#8B8478',
        line: '#E2D9CB',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', '"Vazirmatn"', 'system-ui', 'sans-serif'],
        fa: ['Vazirmatn', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.28em',
      },
      boxShadow: {
        soft: '0 18px 50px -28px rgba(38,34,30,0.35)',
        card: '0 1px 0 rgba(38,34,30,0.04), 0 24px 60px -40px rgba(38,34,30,0.45)',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
