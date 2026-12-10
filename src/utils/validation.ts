import { MAX_NOTE_LENGTH } from '@/constants/app';

export function validateFirstName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Please enter your first name.';
  }
  if (trimmed.length > 40) {
    return 'First name must be 40 characters or fewer.';
  }
  return null;
}

export function validatePositiveKobo(amountKobo: number, label = 'Amount'): string | null {
  if (!Number.isFinite(amountKobo) || amountKobo <= 0) {
    return `${label} must be greater than ₦0.`;
  }
  return null;
}

export function validateNote(note: string): string | null {
  if (note.length > MAX_NOTE_LENGTH) {
    return `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`;
  }
  return null;
}
