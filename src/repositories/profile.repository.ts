import { DEFAULT_REMINDER_TIME } from '@/constants/app';
import { getDatabase } from '@/database';
import type { ThemeMode, UserProfile } from '@/types';

interface ProfileRow {
  id: string;
  first_name: string;
  daily_limit_kobo: number;
  theme: ThemeMode;
  reminder_enabled: number;
  reminder_time: string;
  biometric_enabled: number;
  created_at: string;
}

const DEFAULT_PROFILE_ID = 'default_profile';

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    firstName: row.first_name,
    dailyLimitKobo: row.daily_limit_kobo,
    theme: row.theme,
    reminderEnabled: row.reminder_enabled === 1,
    reminderTime: row.reminder_time,
    biometricEnabled: row.biometric_enabled === 1,
    createdAt: row.created_at,
  };
}

export interface SaveProfileInput {
  firstName: string;
  dailyLimitKobo: number;
  theme?: ThemeMode;
  reminderEnabled?: boolean;
  reminderTime?: string;
  biometricEnabled?: boolean;
}

export const profileRepository = {
  async getProfile(): Promise<UserProfile | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ProfileRow>(
      'SELECT * FROM profile LIMIT 1'
    );
    return row ? mapProfileRow(row) : null;
  },

  async saveProfile(input: SaveProfileInput): Promise<UserProfile> {
    const db = await getDatabase();
    const existing = await this.getProfile();
    const now = new Date().toISOString();

    const id = existing?.id ?? DEFAULT_PROFILE_ID;
    const theme = input.theme ?? existing?.theme ?? 'system';
    const reminderEnabled =
      input.reminderEnabled ?? existing?.reminderEnabled ?? false;
    const reminderTime =
      input.reminderTime ?? existing?.reminderTime ?? DEFAULT_REMINDER_TIME;
    const biometricEnabled =
      input.biometricEnabled ?? existing?.biometricEnabled ?? false;
    const createdAt = existing?.createdAt ?? now;

    await db.runAsync(
      `INSERT INTO profile (
        id, first_name, daily_limit_kobo, theme,
        reminder_enabled, reminder_time, biometric_enabled, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        first_name = excluded.first_name,
        daily_limit_kobo = excluded.daily_limit_kobo,
        theme = excluded.theme,
        reminder_enabled = excluded.reminder_enabled,
        reminder_time = excluded.reminder_time,
        biometric_enabled = excluded.biometric_enabled`,
      id,
      input.firstName.trim(),
      Math.round(input.dailyLimitKobo),
      theme,
      reminderEnabled ? 1 : 0,
      reminderTime,
      biometricEnabled ? 1 : 0,
      createdAt
    );

    const saved = await this.getProfile();
    if (!saved) {
      throw new Error('Failed to persist profile locally.');
    }
    return saved;
  },

  async updateProfile(
    patch: Partial<Omit<UserProfile, 'id' | 'createdAt'>>
  ): Promise<UserProfile | null> {
    const existing = await this.getProfile();
    if (!existing) {
      return null;
    }

    return this.saveProfile({
      firstName: patch.firstName ?? existing.firstName,
      dailyLimitKobo: patch.dailyLimitKobo ?? existing.dailyLimitKobo,
      theme: patch.theme ?? existing.theme,
      reminderEnabled: patch.reminderEnabled ?? existing.reminderEnabled,
      reminderTime: patch.reminderTime ?? existing.reminderTime,
      biometricEnabled: patch.biometricEnabled ?? existing.biometricEnabled,
    });
  },
};
