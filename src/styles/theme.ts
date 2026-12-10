import { DefaultTheme } from 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    // Core
    background: string;
    backgroundAlt: string;
    surface: string;
    surfaceHover: string;

    // Text
    text: string;
    textSecondary: string;
    textMuted: string;

    // Borders
    border: string;
    borderSubtle: string;
    borderRadius: string;

    // Accents
    accent: string;
    accentHover: string;
    accentMuted: string;
    accentGlow: string;
    accentGold: string;

    // Status
    live: string;
    liveGlow: string;
    success: string;
    warning: string;
    danger: string;

    // Effects
    shadow: string;
    shadowStrong: string;
    overlay: string;
    glow: string;

    // Named Colors
    signalWhite: string;
    steelGray: string;
    infraRed: string;

    // Zenith brand
    magenta: string;
    magentaDeep: string;
    magentaSoft: string;
    sunGold: string;
    sunOrange: string;
    cosmicViolet: string;
    fontDisplay: string;
    fontHeading: string;
    fontBody: string;
  }
}

// Zenith Wellness Studio — hot magenta on candlelit black, with the
// gold/orange sun from their logo as a secondary accent.
export const darkTheme: DefaultTheme = {
  background: '#0E0B10',
  backgroundAlt: '#161216',
  surface: '#1B161C',
  surfaceHover: '#241D25',

  text: '#FBF6FA',
  textSecondary: '#CDBFCB',
  textMuted: '#9A8B98',

  border: '#3A2D39',
  borderSubtle: '#261E26',
  borderRadius: '14px',

  accent: '#FF3DE2',
  accentHover: '#FF83E8',
  accentMuted: 'rgba(255, 61, 226, 0.14)',
  accentGlow: 'rgba(255, 61, 226, 0.45)',
  accentGold: '#F6B73C',

  live: '#FF3DE2',
  liveGlow: 'rgba(255, 61, 226, 0.3)',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',

  shadow: 'rgba(0, 0, 0, 0.5)',
  shadowStrong: 'rgba(0, 0, 0, 0.8)',
  overlay: 'rgba(14, 11, 16, 0.92)',
  glow: '0 0 32px rgba(255, 61, 226, 0.35)',

  signalWhite: '#FBF6FA',
  steelGray: '#3A2D39',
  infraRed: '#E14B4B',

  magenta: '#FF3DE2',
  magentaDeep: '#D124B7',
  magentaSoft: '#FF9FEC',
  sunGold: '#F6B73C',
  sunOrange: '#E8622A',
  cosmicViolet: '#6B3FD6',
  fontDisplay: "'Abril Fatface', Georgia, serif",
  fontHeading: "'Vollkorn', Georgia, serif",
  fontBody: "'Noto Sans', 'Droid Sans', Arial, sans-serif",
};

export const lightTheme: DefaultTheme = darkTheme;
