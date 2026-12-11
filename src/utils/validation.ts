import { MAX_NOTE_LENGTH, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/constants/app';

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

export function validatePassword(password: string): string | null {
  if (!password) {
    return 'Please create a password.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function validateSecurityQuestion(question: string): string | null {
  const trimmed = question.trim();
  if (!trimmed) {
    return 'Please choose or enter a favourite security question.';
  }
  if (trimmed.length < 5) {
    return 'Security question must be at least 5 characters.';
  }
  if (trimmed.length > 120) {
    return 'Security question must be 120 characters or fewer.';
  }
  return null;
}

export function validateSecurityAnswer(answer: string): string | null {
  const trimmed = answer.trim();
  if (!trimmed) {
    return 'Please enter an answer to your security question.';
  }
  if (trimmed.length < 2) {
    return 'Answer must be at least 2 characters.';
  }
  if (trimmed.length > 80) {
    return 'Answer must be 80 characters or fewer.';
  }
  return null;
}
