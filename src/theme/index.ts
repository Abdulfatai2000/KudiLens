import type { ThemePalette } from './colors';
import { darkTheme } from './dark';
import { lightTheme } from './light';
import { Radius } from './radius';
import type { ThemeShadows } from './shadows';
import { Spacing } from './spacing';
import { Typography } from './typography';
import { BrandColors, CategoryColors } from './colors';

export type AppTheme = {
  mode: 'light' | 'dark';
  isDark: boolean;
  brand: typeof BrandColors;
  categoryColors: typeof CategoryColors;
  colors: ThemePalette;
  typography: typeof Typography;
  spacing: typeof Spacing;
  radius: typeof Radius;
  shadows: ThemeShadows;
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
} satisfies Record<'light' | 'dark', AppTheme>;

export {
  BrandColors,
  CategoryColors,
  DarkPalette,
  LightPalette,
  type ThemePalette,
} from './colors';
export { darkTheme } from './dark';
export { lightTheme } from './light';
export { Radius } from './radius';
export { DarkShadows, LightShadows, type ThemeShadows } from './shadows';
export { Spacing } from './spacing';
export { FontWeights, Typography } from './typography';
