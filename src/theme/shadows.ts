import type { ViewStyle } from 'react-native';

/**
 * Elevation tokens from docs/DESIGN.md Section 5.
 * Light mode uses subtle navy-tinted shadows; dark mode relies on borders and surface contrast.
 */
export const LightShadows: Record<'card' | 'sheet' | 'fab', ViewStyle> = {
  card: {
    shadowColor: '#0B1F4B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  sheet: {
    shadowColor: '#0B1F4B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  fab: {
    shadowColor: '#0B1F4B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 5,
  },
};

export const DarkShadows: Record<'card' | 'sheet' | 'fab', ViewStyle> = {
  card: {
    shadowOpacity: 0,
    elevation: 0,
  },
  sheet: {
    shadowOpacity: 0,
    elevation: 0,
  },
  fab: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
};

export type ThemeShadows = typeof LightShadows;
