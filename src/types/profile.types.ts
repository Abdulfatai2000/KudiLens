import type { ThemeMode } from './settings.types';

export interface UserProfile {
  id: string;
  firstName: string;
  dailyLimitKobo: number;
  theme: ThemeMode;
  reminderEnabled: boolean;
  reminderTime: string;
  biometricEnabled: boolean;
  createdAt: string;
}
