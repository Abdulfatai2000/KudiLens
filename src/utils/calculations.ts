import { DAILY_WARNING_THRESHOLD } from '@/constants/app';
import type { BudgetStatusLevel } from '@/types';

/**
 * Calculate raw spending percentage against a positive limit.
 */
export function calculateBudgetPercentage(spentKobo: number, limitKobo: number): number {
  if (limitKobo <= 0 || spentKobo <= 0) {
    return 0;
  }
  return Math.round((spentKobo / limitKobo) * 100);
}

/**
 * Clamp a percentage to 0–100 for visual progress bar fill.
 */
export function clampPercentage(percentage: number): number {
  if (!Number.isFinite(percentage) || percentage <= 0) {
    return 0;
  }
  return Math.min(100, percentage);
}

/**
 * Calculate amount spent beyond the limit (0 if within limit).
 */
export function calculateOverAmountKobo(spentKobo: number, limitKobo: number): number {
  if (limitKobo <= 0 || spentKobo <= limitKobo) {
    return 0;
  }
  return spentKobo - limitKobo;
}

/**
 * Determine budget status level per BR-02: warning at >= 90%, exceeded at >= 100%.
 */
export function getBudgetStatusLevel(spentKobo: number, limitKobo: number): BudgetStatusLevel {
  if (limitKobo <= 0 || spentKobo <= 0) {
    return 'normal';
  }
  const ratio = spentKobo / limitKobo;
  if (ratio >= 1) {
    return 'exceeded';
  }
  if (ratio >= DAILY_WARNING_THRESHOLD) {
    return 'warning';
  }
  return 'normal';
}
