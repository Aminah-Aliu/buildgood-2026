/**
 * Semantic design tokens for Noor.
 *
 * Brand palette (in order of prevalence/priority):
 * 1. Deep Blue  #002395 — primary brand anchor, headers, active states, main CTAs
 * 2. Orange     #D96A1F — warm accent, streaks, Athan calls, highlights
 * 3. Green      #6A8C74 — completed Salat, mastered Names, calm growth
 * 4. Yellow     #FFDF52 — XP stars, celebratory moments, gold badges (paired with dark ink)
 *
 * Accessibility rule: Every text/icon token paired with a soft or dark surface
 * (*OnSoft tokens) meets WCAG AA contrast (>= 4.5:1 text, >= 3:1 icons).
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
    primaryOnSoft: '#002395', // 10.6:1 on primarySoft & white
    primaryForeground: '#FFFFFF',

    // Secondary accent: Warm Orange (#D96A1F)
    orange: '#D96A1F',
    orangeDark: '#A84E12',
    orangeSoft: '#FDF0E6',
    orangeOnSoft: '#AD4A0A', // 5.1:1 on orangeSoft & white
    orangeForeground: '#FFFFFF',

    // Growth / completion: Sage Green (#6A8C74)
    green: '#567860', // darkened slightly for 4.8:1 with white text
    greenDark: '#3E5B47',
    greenSoft: '#EAF2EC',
    greenOnSoft: '#35523E', // 7.4:1 on greenSoft & white
    greenForeground: '#FFFFFF',

    // Celebration / XP: Golden Yellow (#FFDF52)
    yellow: '#FFDF52',
    yellowDark: '#8A6F00', // 4.7:1 on yellowSoft
    yellowSoft: '#FFF8D6',
    yellowOnSoft: '#594600', // 8.4:1 on yellowSoft
    yellowForeground: '#0F1A3D', // 13.8:1 on yellow

    // Neutral surfaces
    secondary: '#EBF0FA',
    secondaryForeground: '#0F1A3D',

    muted: '#E8ECF6',
    mutedForeground: '#4A5573', // 6.8:1 on white/background

    accent: '#E8EEFF',
    accentForeground: '#002395',

    destructive: '#C93838',
    destructiveSoft: '#FCEAEA',
    destructiveForeground: '#FFFFFF',

    border: '#D6DDEC',
    input: '#D6DDEC',

    whiteOverlay10: 'rgba(255, 255, 255, 0.14)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.24)',
    whiteOverlay80: 'rgba(255, 255, 255, 0.88)',
    darkOverlay: 'rgba(15, 26, 61, 0.45)',
  },

  dark: {
    text: '#F5F7FC',
    tint: '#9BB8FF',

    background: '#081028',
    foreground: '#F5F7FC',

    card: '#111C3D',
    cardForeground: '#F5F7FC',

    primary: '#1E46C8', // 7.8:1 with white text
    primaryDark: '#002395',
    primarySoft: '#192B61',
    primaryOnSoft: '#A3C0FF', // 8.4:1 on primarySoft & card
    primaryForeground: '#FFFFFF',

    orange: '#D96A1F',
    orangeDark: '#A84E12',
    orangeSoft: '#3B2212',
    orangeOnSoft: '#FFB078', // 8.8:1 on orangeSoft & card
    orangeForeground: '#FFFFFF',

    green: '#567860',
    greenDark: '#3E5B47',
    greenSoft: '#183022',
    greenOnSoft: '#9ED1AD', // 8.5:1 on greenSoft & card
    greenForeground: '#FFFFFF',

    yellow: '#FFDF52',
    yellowDark: '#FFDF52', // 11.4:1 on yellowSoft
    yellowSoft: '#332B0F',
    yellowOnSoft: '#FFDF52', // 11.4:1 on yellowSoft
    yellowForeground: '#0F1A3D', // 13.8:1 on yellow

    secondary: '#18264F',
    secondaryForeground: '#F5F7FC',

    muted: '#1C2B54',
    mutedForeground: '#B0BCE0', // 8.1:1 on card

    accent: '#192B61',
    accentForeground: '#FFDF52',

    destructive: '#E05A5A',
    destructiveSoft: '#38191D',
    destructiveForeground: '#FFFFFF',

    border: '#273A70',
    input: '#273A70',

    whiteOverlay10: 'rgba(255, 255, 255, 0.12)',
    whiteOverlay20: 'rgba(255, 255, 255, 0.22)',
    whiteOverlay80: 'rgba(255, 255, 255, 0.88)',
    darkOverlay: 'rgba(0, 0, 0, 0.6)',
  },

  // Continuous sky palette for the Prayer Call Schedule backdrop
  sky: {
    dawnTop: '#2B488E',
    dawnGlow: '#D99448',
    midday: '#1B52BE',
    afternoon: '#3E6BB3',
    sunset: '#C45B17',
    twilight: '#0B226B',
    night: '#050B22',
    sunCore: '#FFDF52',
    sunHalo: 'rgba(255, 223, 82, 0.34)',
    cloudSoft: 'rgba(255, 255, 255, 0.20)',
    cloudBright: 'rgba(255, 255, 255, 0.34)',
    arcStroke: 'rgba(255, 223, 82, 0.50)',
    horizonShade: 'rgba(6, 13, 40, 0.30)',
    scrimTop: 'rgba(5, 11, 34, 0.44)',
    scrimMid: 'rgba(5, 11, 34, 0.28)',
    scrimBottom: 'rgba(5, 11, 34, 0.26)',
    inkPrimary: '#FFFFFF',
    inkSecondary: 'rgba(255, 255, 255, 0.92)',
    divider: 'rgba(255, 255, 255, 0.22)',
    btnFullBg: 'rgba(0, 24, 107, 0.88)',
    btnPartialBg: 'rgba(173, 74, 10, 0.92)',
    btnSilentBg: 'rgba(5, 11, 34, 0.72)',
    btnBorder: 'rgba(255, 255, 255, 0.45)',
    waterScrimLeft: 'rgba(5, 11, 34, 0.68)',
    waterScrimMid: 'rgba(5, 11, 34, 0.24)',
    waterScrimRight: 'rgba(5, 11, 34, 0.36)',
  },

  radius: 16,
};

export default colors;
