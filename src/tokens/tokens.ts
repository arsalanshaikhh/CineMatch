// JS mirror of CSS design tokens — used for react-spring animation values
// Keep in sync with src/styles/tokens.css

export const tokens = {
  color: {
    brand:        '#e5385a',
    brandBright:  '#ff4d6d',
    brandGlow:    'rgba(229, 56, 90, 0.35)',
    brandSubtle:  'rgba(229, 56, 90, 0.12)',
    success:      '#27c97e',
    error:        '#e5385a',
    accent:       '#f5a623',
    canvasBase:   '#080810',
    canvasFloat:  '#242438',
  },
  duration: {
    instant:  80,
    fast:     150,
    normal:   250,
    moderate: 350,
    slow:     500,
    lazy:     800,
    dramatic: 1200,
  },
  spring: {
    swipe:  { tension: 300, friction: 28 },
    bounce: { tension: 200, friction: 18 },
    stiff:  { tension: 400, friction: 40 },
    reveal: { tension: 150, friction: 22 },
    gentle: { tension: 120, friction: 30 },
  },
} as const

export type SpringPreset = keyof typeof tokens.spring
