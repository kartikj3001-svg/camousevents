/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F5EF',
        charcoal: '#202124',
        vermilion: '#FF5533',
        lime: '#C8E86B',
        'soft-blue': '#D9E8FF',
        border: '#E9E5DC',
        'muted-grey': '#747474',
        surface: '#FAFAF7',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      transitionTimingFunction: {
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'circ-out': 'cubic-bezier(0, 0.55, 0.45, 1)',
      },
      transitionDuration: {
        250: '250ms',
        350: '350ms',
        450: '450ms',
      },
      animation: {
        'fade-up':     'fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':     'fadeIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards',
        'slide-down':  'slideDown 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
        'scale-in':    'scaleIn 0.25s cubic-bezier(0.16,1,0.3,1) forwards',
        'stagger-1':   'fadeUp 0.5s 0.05s cubic-bezier(0.16,1,0.3,1) both',
        'stagger-2':   'fadeUp 0.5s 0.1s  cubic-bezier(0.16,1,0.3,1) both',
        'stagger-3':   'fadeUp 0.5s 0.15s cubic-bezier(0.16,1,0.3,1) both',
        'stagger-4':   'fadeUp 0.5s 0.2s  cubic-bezier(0.16,1,0.3,1) both',
        'stagger-5':   'fadeUp 0.5s 0.25s cubic-bezier(0.16,1,0.3,1) both',
        'stagger-6':   'fadeUp 0.5s 0.3s  cubic-bezier(0.16,1,0.3,1) both',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      boxShadow: {
        'card':  '0 1px 3px 0 rgba(32,33,36,0.06), 0 1px 2px -1px rgba(32,33,36,0.04)',
        'card-hover': '0 8px 24px -4px rgba(32,33,36,0.12), 0 2px 8px -2px rgba(32,33,36,0.06)',
        'modal': '0 24px 64px -12px rgba(32,33,36,0.24)',
        'nav':   '0 1px 0 0 #E9E5DC',
      },
    },
  },
  plugins: [],
}
