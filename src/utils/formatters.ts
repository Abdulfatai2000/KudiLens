import type Ionicons from '@expo/vector-icons/Ionicons';
import type React from 'react';

import type { BillFrequency } from '@/types';

export type AppIconName = React.ComponentProps<typeof Ionicons>['name'];

export function formatPercentage(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return `${safe}%`;
}

export function formatFrequencyLabel(frequency: BillFrequency): string {
  return frequency === 'weekly' ? 'Weekly' : 'Monthly';
}

export function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'K';
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

const CATEGORY_ICON_NAMES: Record<string, AppIconName> = {
  utensils: 'restaurant-outline',
  bus: 'bus-outline',
  wifi: 'wifi-outline',
  receipt: 'receipt-outline',
  shopping: 'bag-handle-outline',
  home: 'home-outline',
  heart: 'heart-outline',
  gift: 'gift-outline',
  bolt: 'flash-outline',
  calendar: 'calendar-outline',
  tag: 'pricetag-outline',
};

/**
 * Maps semantic category icon keys to centered Ionicons vector names.
 */
export function getCategoryIconName(icon?: string): AppIconName {
  if (!icon) {
    return 'pricetag-outline';
  }
  return CATEGORY_ICON_NAMES[icon] ?? 'pricetag-outline';
}

const CATEGORY_GLYPHS: Record<string, string> = {
  utensils: '🍽️',
  bus: '🚌',
  wifi: '📶',
  receipt: '🧾',
  shopping: '🛍️',
  home: '🏠',
  heart: '❤️',
  gift: '🎁',
  bolt: '⚡',
  tag: '🏷️',
};

export function getCategoryGlyph(icon?: string): string {
  if (!icon) {
    return '🏷️';
  }
  return CATEGORY_GLYPHS[icon] ?? icon;
}
