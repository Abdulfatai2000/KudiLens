import { BrandColors, CategoryColors, DarkPalette } from './colors';
import { Radius } from './radius';
import { DarkShadows } from './shadows';
import { Spacing } from './spacing';
import { Typography } from './typography';

export const darkTheme = {
  mode: 'dark' as const,
  isDark: true,
  brand: BrandColors,
  categoryColors: CategoryColors,
  colors: DarkPalette,
  typography: Typography,
  spacing: Spacing,
  radius: Radius,
  shadows: DarkShadows,
};
