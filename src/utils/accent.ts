import type { CSSProperties } from 'react';

// RGB channels of Tailwind's 400 shades, read by the `accent` color in tailwind.config.js.
export const accents = {
  cyan: '0 255 255',
  sky: '56 189 248',
  blue: '96 165 250',
  violet: '167 139 250',
  fuchsia: '232 121 249',
  rose: '251 113 133',
  red: '248 113 113',
  orange: '251 146 60',
  amber: '251 191 36',
  emerald: '52 211 153',
  white: '228 228 231',
} as const;

export type Accent = keyof typeof accents;

export const accentStyle = (accent: Accent) => ({ '--accent': accents[accent] }) as CSSProperties;

// For values framer-motion animates, which cannot interpolate through a CSS variable.
export const accentRgba = (accent: Accent, alpha: number) =>
  `rgba(${accents[accent].replace(/ /g, ', ')}, ${alpha})`;
