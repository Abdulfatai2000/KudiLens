import type { TextStyle } from 'react-native';

/**
 * Typography scale from docs/DESIGN.md Section 4.
 * Uses tabular numbers on numeric roles so Naira columns align cleanly.
 */
export const FontWeights = {
  medium: '500',
  bold: '700',
  extraBold: '800',
} as const;

export const Typography: Record<
  'displayAmount' | 'screenTitle' | 'sectionTitle' | 'body' | 'caption' | 'overline' | 'keypad',
  TextStyle
> = {
  displayAmount: {
    fontSize: 40,
    fontWeight: FontWeights.extraBold,
    lineHeight: 44,
    fontVariant: ['tabular-nums'],
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: FontWeights.bold,
    lineHeight: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: FontWeights.bold,
    lineHeight: 21,
  },
  body: {
    fontSize: 14,
    fontWeight: FontWeights.medium,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: FontWeights.medium,
    lineHeight: 17,
  },
  overline: {
    fontSize: 11,
    fontWeight: FontWeights.bold,
    lineHeight: 14,
    letterSpacing: 0.44,
    textTransform: 'uppercase',
  },
  keypad: {
    fontSize: 20,
    fontWeight: FontWeights.bold,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
};
