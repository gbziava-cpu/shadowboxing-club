// One place for colors, spacing, radii and fonts used by the onboarding and auth screens.
// Brand: concrete grey, matte black, yellow as a sparing accent. The yellow and the
// Space Grotesk font are PROPOSALS until the official brand files are supplied.
import { colors as base } from '../constants/theme';

export const colors = {
  ...base,
  inputBg: '#141414',
  inputBorder: '#33332F',
  inputBorderFocus: '#8E8E8A',
  label: '#A3A39E',
  glow: '#FFD400',
  // Soft tinted backgrounds, one per onboarding slide.
  slideTints: ['#17150C', '#121314', '#141210'],
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radii = { pill: 999, card: 18, small: 10 };
export const tap = 44; // minimum tap target

export const fonts = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  bold: 'SpaceGrotesk_700Bold',
};

export const type = {
  headline: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 36, color: colors.text, textAlign: 'center' as const, letterSpacing: -0.5 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.muted },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.label, letterSpacing: 0.3 },
  button: { fontFamily: fonts.bold, fontSize: 16 },
};
