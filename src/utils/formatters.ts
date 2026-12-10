import type { BillFrequency } from '@/types';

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

