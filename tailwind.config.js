tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        ink: { 950: '#07080c', 900: '#0b0d13', 800: '#11141c', 700: '#1a1e29' },
        accent: { DEFAULT: '#8b7cff', soft: '#b4aaff', cyan: '#22d3ee' }
      }
    }
  }
};
