export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  reminderEnabled: boolean;
  reminderTime: string;
  biometricEnabled: boolean;
}
