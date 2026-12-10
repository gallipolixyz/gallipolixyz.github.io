/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', './scripts/static-content.ts'],
  theme: {
    extend: {
      colors: {
        'custom-cyan': '#00FFFF',
        accent: 'rgb(var(--accent, 0 255 255) / <alpha-value>)',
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