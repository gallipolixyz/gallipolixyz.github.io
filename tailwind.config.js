/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', './scripts/static-content.ts'],
  theme: {
    extend: {
      colors: {
        accent: 'rgb(var(--accent, var(--brand-rgb)) / <alpha-value>)',
        brand: 'rgb(var(--brand-rgb) / <alpha-value>)',
        canvas: 'rgb(var(--canvas-rgb) / <alpha-value>)',
        panel: '#1B1E1C',
        ink: '#ECEEEA',
        muted: '#B2B8B1',
        line: '#383D39',
        action: '#A3C1A5',
        control: '#757D77',
      },
      typography: {
        DEFAULT: {
          css: {
            pre: {
              backgroundColor: 'transparent',
            },
          },
        },
      },
    },
  },
  plugins: [typography],
};