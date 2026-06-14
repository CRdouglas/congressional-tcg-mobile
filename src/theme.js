// Design tokens ported from apps/congressional-tcg/src/assets/main.css
export const colors = {
  navy:        '#0B1522',
  navyData:    '#0D1B2E',
  navyCard:    '#0F2035',
  red:         '#B22234',
  gold:        '#BF9B30',
  cyanData:    '#06B6D4',
  purpleData:  '#8B5CF6',
  greenMetric: '#22C55E',
  grayChart:   '#64748B',
  whiteData:   '#E8EDF5',
  blueBright:  '#1E3A5F',

  // Chamber colors
  houseRed:    '#B22234',
  houseOrange: '#D97706',
  senateBlue:  '#1D4ED8',
  senateCyan:  '#06B6D4',

  // Rarity tier colors (border/glow)
  common:    '#4B5563',
  uncommon:  '#22C55E',
  rare:      '#3B82F6',
  epic:      '#8B5CF6',
  legendary: '#BF9B30',
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const typography = {
  heading1: { fontSize: 28, fontWeight: '900', color: colors.whiteData, letterSpacing: -0.5 },
  heading2: { fontSize: 22, fontWeight: '700', color: colors.whiteData },
  heading3: { fontSize: 16, fontWeight: '700', color: colors.whiteData },
  body:     { fontSize: 14, fontWeight: '400', color: colors.grayChart, lineHeight: 22 },
  caption:  { fontSize: 11, fontWeight: '700', color: colors.grayChart, letterSpacing: 1, textTransform: 'uppercase' },
  mono:     { fontSize: 11, fontFamily: 'monospace', color: colors.grayChart },
};

export const card = {
  background: 'rgba(30, 58, 95, 0.4)',
  border:     colors.blueBright,
  radius:     12,
  padding:    spacing.md,
};
