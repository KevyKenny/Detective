export const colors = {
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#21262D',
  primary: '#C9A227',
  primaryDark: '#A6851F',
  accent: '#8B0000',
  text: '#E6EDF3',
  textMuted: '#8B949E',
  border: '#30363D',
  success: '#3FB950',
  error: '#F85149',
  warning: '#D29922',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 22, fontWeight: '600' as const, color: colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 16, fontWeight: '400' as const, color: colors.text },
  caption: { fontSize: 13, fontWeight: '400' as const, color: colors.textMuted },
  label: { fontSize: 14, fontWeight: '500' as const, color: colors.textMuted },
};
