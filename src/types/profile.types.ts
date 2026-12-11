import type { ThemeMode } from './settings.types';

export interface UserProfile {
  id: string;
  firstName: string;
  dailyLimitKobo: number;
  theme: ThemeMode;
  reminderEnabled: boolean;
  reminderTime: string;
  biometricEnabled: boolean;
  hasPassword: boolean;
  securityQuestion: string | null;
  biometricPrompted: boolean;
  createdAt: string;
}
