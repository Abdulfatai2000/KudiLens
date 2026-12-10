import { CURRENCY_SYMBOL, KOBO_PER_NAIRA } from '@/constants/app';

/**
 * Convert integer kobo to a Naira number.
 */
export function koboToNaira(kobo: number): number {
  return kobo / KOBO_PER_NAIRA;
}

/**
 * Convert a Naira number or numeric string (up to 2 decimal places) to integer kobo.
 */
export function nairaToKobo(naira: number): number {
  if (!Number.isFinite(naira)) {
    return 0;
  }
  return Math.round(naira * KOBO_PER_NAIRA);
}

/**
 * Format integer kobo as Naira with thousands separators (e.g. ₦62,300 or ₦1,500.50).
 */
export function formatNaira(
  amountKobo: number,
  options: { showDecimalsWhenWhole?: boolean } = {}
): string {
  const safeKobo = Number.isFinite(amountKobo) ? Math.round(amountKobo) : 0;
  const isNegative = safeKobo < 0;
  const absKobo = Math.abs(safeKobo);
  const wholeNaira = Math.floor(absKobo / KOBO_PER_NAIRA);
  const remainderKobo = absKobo % KOBO_PER_NAIRA;

  const formattedWhole = wholeNaira.toLocaleString('en-NG');
  const shouldShowDecimals = options.showDecimalsWhenWhole || remainderKobo > 0;
  const decimalPart = shouldShowDecimals
    ? `.${String(remainderKobo).padStart(2, '0')}`
    : '';

  return `${isNegative ? '−' : ''}${CURRENCY_SYMBOL}${formattedWhole}${decimalPart}`;
}

/**
 * Format an expense amount with a leading minus sign (e.g. −₦2,500).
 */
export function formatSignedExpense(amountKobo: number): string {
  const absKobo = Math.abs(Math.round(Number.isFinite(amountKobo) ? amountKobo : 0));
  return `−${formatNaira(absKobo)}`;
}

/**
 * Parse a raw user amount string (with commas/₦) into integer kobo.
 * Enforces up to 2 decimal places per BR-05.
 */
export function parseNairaInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) {
    return 0;
  }
  const [wholePart = '0', decimalPart = ''] = cleaned.split('.');
  const limitedDecimal = decimalPart.slice(0, 2);
  const normalized = limitedDecimal.length > 0 ? `${wholePart}.${limitedDecimal}` : wholePart;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? nairaToKobo(parsed) : 0;
}

/**
 * Format a numeric keypad input string (e.g. "1500.5") into "₦1,500.5" while typing.
 */
export function formatKeypadDisplay(rawInput: string): string {
  if (!rawInput) {
    return `${CURRENCY_SYMBOL}0`;
  }
  const [wholeRaw = '0', decimalRaw] = rawInput.split('.');
  const wholeNum = Number.parseInt(wholeRaw || '0', 10);
  const formattedWhole = Number.isFinite(wholeNum) ? wholeNum.toLocaleString('en-NG') : '0';
  if (decimalRaw !== undefined) {
    return `${CURRENCY_SYMBOL}${formattedWhole}.${decimalRaw.slice(0, 2)}`;
  }
  return `${CURRENCY_SYMBOL}${formattedWhole}`;
}
