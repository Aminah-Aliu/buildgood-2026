/**
 * Semantic design tokens for Noor.
 *
 * Brand palette (in order of prevalence/priority):
 * 1. Deep Blue  #002395 — primary brand anchor, headers, active states, main CTAs
 * 2. Orange     #D96A1F — warm accent, streaks, Athan calls, highlights
 * 3. Green      #6A8C74 — completed Salat, mastered Names, calm growth
 * 4. Yellow     #FFDF52 — XP stars, celebratory moments, gold badges (paired with dark ink)
 */

const colors = {
  light: {
    // Legacy aliases
    text: '#0F1A3D',
    tint: '#002395',

    // Core surfaces
    background: '#F5F7FC',
    foreground: '#0F1A3D',

    // Cards / elevated surfaces
    card: '#FFFFFF',
    cardForeground: '#0F1A3D',

    // Primary: Deep Blue (#002395)
    primary: '#002395',
    primaryDark: '#00186B',
    primarySoft: '#E8EEFF',
    primaryForeground: '#FFFFFF',

    // Secondary accent: Warm Orange (#D96A1F)
    orange: '#D96A1F',
    orangeDark: '#A84E12',
    orangeSoft: '#FDF0E6',
    orangeForeground: '#FFFFFF',

    // Growth / completion: Sage Green (#6A8C74)
    green: '#6A8C74',
    greenDark: '#4D6B56',
    greenSoft: '#ECF3EE',
    greenForeground: '#FFFFFF',

    // Celebration / XP: Golden Yellow (#FFDF52)
    yellow: '#FFDF52',
    yellowDark: '#C9A818',
    yellowSoft: '#FFF9DB',
    yellowForeground: '#0F1A3D',

    // Neutral surfaces
    secondary: '#EBF0FA',
    secondaryForeground: '#0F1A3D',

    muted: '#E8ECF6',
    mutedForeground: '#5B6785',

    accent: '#E8EEFF',
    accentForeground: '#002395',

    destructive: '#D64545',
    destructiveSoft: '#FCEAEA',
    destructiveForeground: '#FFFFFF',

    border: '#DDE3F0',
    input: '#DDE3F0',

    // Node depth / subtle overlays
    whiteOverlay10: 'rgba(255, 255, 255, 0.12)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.22)',
    whiteOverlay80: 'rgba(255, 255, 255, 0.82)',
    darkOverlay: 'rgba(15, 26, 61, 0.45)',
  },

  dark: {
    text: '#F5F7FC',
    tint: '#4D73FF',

    background: '#081028',
    foreground: '#F5F7FC',

    card: '#111C3D',
    cardForeground: '#F5F7FC',

    primary: '#1E46C8',
    primaryDark: '#002395',
    primarySoft: '#17295E',
    primaryForeground: '#FFFFFF',

    orange: '#E57A30',
    orangeDark: '#B55818',
    orangeSoft: '#352014',
    orangeForeground: '#FFFFFF',

    green: '#7EA389',
    greenDark: '#55755F',
    greenSoft: '#192E23',
    greenForeground: '#FFFFFF',

    yellow: '#FFDF52',
    yellowDark: '#C9A818',
    yellowSoft: '#332C12',
    yellowForeground: '#0F1A3D',

    secondary: '#18264F',
    secondaryForeground: '#F5F7FC',

    muted: '#1A274D',
    mutedForeground: '#9BA8CC',

    accent: '#17295E',
    accentForeground: '#FFDF52',

    destructive: '#E05A5A',
    destructiveSoft: '#38191D',
    destructiveForeground: '#FFFFFF',

    border: '#223263',
    input: '#223263',

    whiteOverlay10: 'rgba(255, 255, 255, 0.10)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.20)',
    whiteOverlay80: 'rgba(255, 255, 255, 0.85)',
    darkOverlay: 'rgba(0, 0, 0, 0.6)',
  },

  radius: 16,
};

export default colors;
