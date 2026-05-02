/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#1a1a2e',
        panel: '#162447',
        panelAlt: '#1f4068',
        accent: '#e94560',
        line: '#2a2a4a',
        wall: '#0f3460',
      },
      boxShadow: {
        glow: '0 0 20px rgba(233, 69, 96, 0.25)',
      },
    },
  },
  plugins: [],
};
