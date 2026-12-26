// Change the gym name and colors here; the whole app follows.
// Brand: raw concrete grey, matte black, yellow as a sparing accent.
// The exact yellow is a PROPOSAL until the official brand files are supplied.
export const GYM_NAME = 'Shadowboxing Club';
export const CURRENCY = '$';

export const colors = {
  bg: '#0D0D0D',        // matte black
  card: '#1A1A1A',
  concrete: '#8E8E8A',  // raw concrete grey
  border: '#2C2C2A',
  text: '#F2F2F0',
  muted: '#9C9C97',
  accent: '#FFD400',    // yellow (proposal)
  onAccent: '#0D0D0D',  // text on yellow
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const money = (n: number) => `${CURRENCY}${n.toFixed(2)}`;
