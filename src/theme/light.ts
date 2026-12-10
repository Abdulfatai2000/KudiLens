import { BrandColors, CategoryColors, LightPalette } from './colors';
import { Radius } from './radius';
import { LightShadows } from './shadows';
import { Spacing } from './spacing';
import { Typography } from './typography';

export const lightTheme = {
  mode: 'light' as const,
  isDark: false,
  brand: BrandColors,
  categoryColors: CategoryColors,
  colors: LightPalette,
  typography: Typography,
  spacing: Spacing,
  radius: Radius,
  shadows: LightShadows,
};
