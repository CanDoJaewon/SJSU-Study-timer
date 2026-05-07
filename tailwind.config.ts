import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050A14',
          900: '#0A0F1E',
          800: '#0D1529',
          700: '#111D36',
          600: '#162241',
        },
        gold: {
          300: '#F5C76A',
          400: '#EDB84A',
          500: '#E8A020',
          600: '#D4880A',
          700: '#B87200',
        },
        sjsu: {
          blue: '#004B8D',
          'blue-light': '#0066BB',
          gold: '#E8A020',
        },
        glass: {
          white: 'rgba(255,255,255,0.05)',
          'white-10': 'rgba(255,255,255,0.10)',
          'white-15': 'rgba(255,255,255,0.15)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-hero': 'linear-gradient(135deg, #050A14 0%, #0A0F1E 40%, #0D1A35 100%)',
        'gradient-gold': 'linear-gradient(135deg, #E8A020 0%, #D4880A 100%)',
        'gradient-blue': 'linear-gradient(135deg, #004B8D 0%, #0066BB 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
        'glass-sm': '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
        'gold': '0 0 30px rgba(232,160,32,0.3), 0 0 60px rgba(232,160,32,0.1)',
        'gold-sm': '0 0 15px rgba(232,160,32,0.2)',
        'blue': '0 0 30px rgba(0,75,141,0.4)',
        'glow': '0 0 40px rgba(232,160,32,0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

export default config
