/**
 * Brand, semantic, and category chart colors from docs/DESIGN.md.
 */
export const BrandColors = {
  navy900: '#0B1F4B',
  gold500: '#F2B632',
  goldPressed: '#DDA222',
  goldInk: '#0B1F4B',
} as const;

export const CategoryColors = {
  food: '#F2B632',
  transport: '#5B7CFA',
  data: '#1E9E6A',
  misc: '#8D9AB8',
  customCycle: ['#F08A3C', '#2BB3B3', '#E0709A'] as const,
} as const;

export const LightPalette = {
  bg: '#F6F8FC',
  card: '#FFFFFF',
  text: '#0B1F4B',
  textMuted: '#6B7794',
  line: '#E3E8F2',
  soft: '#EEF2FA',
  primary: BrandColors.gold500,
  primaryPressed: BrandColors.goldPressed,
  onPrimary: BrandColors.navy900,
  success: '#1E9E6A',
  danger: '#D64545',
  dangerText: '#D64545',
  dangerBg: 'rgba(214, 69, 69, 0.12)',
  successBg: 'rgba(30, 158, 106, 0.12)',
  warningBg: 'rgba(242, 182, 50, 0.16)',
  overlay: 'rgba(11, 31, 75, 0.45)',
} as const;

export const DarkPalette = {
  bg: '#0A1226',
  card: '#121C38',
  text: '#EEF2FB',
  textMuted: '#8D9AB8',
  line: '#223055',
  soft: '#1A2547',
  primary: BrandColors.gold500,
  primaryPressed: BrandColors.goldPressed,
  onPrimary: BrandColors.navy900,
  success: '#1E9E6A',
  danger: '#D64545',
  dangerText: '#E86A6A',
  dangerBg: 'rgba(214, 69, 69, 0.18)',
  successBg: 'rgba(30, 158, 106, 0.18)',
  warningBg: 'rgba(242, 182, 50, 0.16)',
  overlay: 'rgba(4, 8, 20, 0.7)',
} as const;

export type ThemePalette = {
  bg: string;
  card: string;
  text: string;
  textMuted: string;
  line: string;
  soft: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  success: string;
  danger: string;
  dangerText: string;
  dangerBg: string;
  successBg: string;
  warningBg: string;
  overlay: string;
};
