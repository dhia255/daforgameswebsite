import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0A0B14',
        surface: '#12141F',
        elevated: '#1B1E2E',
        border: '#262A3D',
        signal: {
          DEFAULT: '#4F7CFF',
          dim: '#3A5CC7',
          glow: '#7DA0FF',
        },
        arcane: {
          DEFAULT: '#9B5CFF',
          dim: '#7A3FE0',
          glow: '#BE8CFF',
        },
        ink: {
          DEFAULT: '#F1F2F8',
          muted: '#8B90AC',
          faint: '#565A72',
        },
        success: '#3ECF8E',
        danger: '#FF5C7C',
        warning: '#FFB84F',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      backgroundImage: {
        'signal-arcane': 'linear-gradient(90deg, #4F7CFF 0%, #9B5CFF 100%)',
        'signal-arcane-vert': 'linear-gradient(180deg, #4F7CFF 0%, #9B5CFF 100%)',
        'grid-fade': 'radial-gradient(ellipse at top, rgba(79,124,255,0.14) 0%, rgba(10,11,20,0) 60%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(79,124,255,0.25), 0 8px 30px -8px rgba(79,124,255,0.35)',
        'glow-arcane': '0 0 0 1px rgba(155,92,255,0.25), 0 8px 30px -8px rgba(155,92,255,0.4)',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        scanline: 'scanline 6s linear infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;
