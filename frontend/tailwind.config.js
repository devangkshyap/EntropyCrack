module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-green': '#10B981',
        'neon-blue': '#85a9bd',
        'neon-orange': '#d7a66d',
        'dark-bg': '#070B0D',
        'dark-card': '#0D1418',
        'dark-border': 'rgba(255, 255, 255, 0.075)',
        'dark-hover': '#111D20',
      },
      backgroundImage: {
        'gradient-neon': 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
        'gradient-dark': 'linear-gradient(135deg, #111D20 0%, #0D1418 100%)',
      },
      boxShadow: {
        'neon-glow': '0 8px 24px rgba(0, 0, 0, 0.18)',
        'neon-glow-blue': '0 8px 24px rgba(0, 0, 0, 0.18)',
        'glass': 'inset 0 1px 0 rgba(255,255,255,0.035), 0 12px 32px rgba(0, 0, 0, 0.22)',
      },
      backdropFilter: {
        'glass': 'backdrop-filter: blur(4px)',
      },
      animation: {
        'pulse-neon': 'pulse-neon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slide-in 0.3s ease-out',
      },
      keyframes: {
        'pulse-neon': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px rgba(0, 255, 65, 0.3)' },
          '50%': { opacity: '0.8', boxShadow: '0 0 10px rgba(0, 255, 65, 0.2)' },
        },
        'slide-in': {
          'from': { transform: 'translateX(-20px)', opacity: '0' },
          'to': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
