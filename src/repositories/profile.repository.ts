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
  password_hash: string | null;
  security_question: string | null;
  security_answer_hash: string | null;
  biometric_prompted: number;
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
    hasPassword: Boolean(row.password_hash),
    securityQuestion: row.security_question ?? null,
    biometricPrompted: row.biometric_prompted === 1,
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
  passwordHash?: string | null;
  securityQuestion?: string | null;
  securityAnswerHash?: string | null;
  biometricPrompted?: boolean;
}

export type UpdateProfilePatch = Partial<
  Omit<UserProfile, 'id' | 'createdAt' | 'hasPassword'> & {
    passwordHash?: string | null;
    securityAnswerHash?: string | null;
  }
>;

export interface ProfileSecurityRecord {
  passwordHash: string | null;
  securityQuestion: string | null;
  securityAnswerHash: string | null;
  biometricEnabled: boolean;
  biometricPrompted: boolean;
}

export const profileRepository = {
  async getProfile(): Promise<UserProfile | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ProfileRow>(
      'SELECT * FROM profile LIMIT 1'
    );
    return row ? mapProfileRow(row) : null;
  },

  async getSecurityCredentials(): Promise<ProfileSecurityRecord | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ProfileRow>(
      'SELECT * FROM profile LIMIT 1'
    );
    if (!row) {
      return null;
    }
    return {
      passwordHash: row.password_hash ?? null,
      securityQuestion: row.security_question ?? null,
      securityAnswerHash: row.security_answer_hash ?? null,
      biometricEnabled: row.biometric_enabled === 1,
      biometricPrompted: row.biometric_prompted === 1,
    };
  },

  async saveProfile(input: SaveProfileInput): Promise<UserProfile> {
    const db = await getDatabase();
    const existingRow = await db.getFirstAsync<ProfileRow>(
      'SELECT * FROM profile LIMIT 1'
    );
    const now = new Date().toISOString();

    const id = existingRow?.id ?? DEFAULT_PROFILE_ID;
    const theme = input.theme ?? existingRow?.theme ?? 'system';
    const reminderEnabled =
      input.reminderEnabled ?? (existingRow ? existingRow.reminder_enabled === 1 : false);
    const reminderTime =
      input.reminderTime ?? existingRow?.reminder_time ?? DEFAULT_REMINDER_TIME;
    const biometricEnabled =
      input.biometricEnabled ?? (existingRow ? existingRow.biometric_enabled === 1 : false);
    const passwordHash =
      input.passwordHash !== undefined
        ? input.passwordHash
        : (existingRow?.password_hash ?? null);
    const securityQuestion =
      input.securityQuestion !== undefined
        ? input.securityQuestion
        : (existingRow?.security_question ?? null);
    const securityAnswerHash =
      input.securityAnswerHash !== undefined
        ? input.securityAnswerHash
        : (existingRow?.security_answer_hash ?? null);
    const biometricPrompted =
      input.biometricPrompted ?? (existingRow ? existingRow.biometric_prompted === 1 : false);
    const createdAt = existingRow?.created_at ?? now;

    await db.runAsync(
      `INSERT INTO profile (
        id, first_name, daily_limit_kobo, theme,
        reminder_enabled, reminder_time, biometric_enabled,
        password_hash, security_question, security_answer_hash, biometric_prompted,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        first_name = excluded.first_name,
        daily_limit_kobo = excluded.daily_limit_kobo,
        theme = excluded.theme,
        reminder_enabled = excluded.reminder_enabled,
        reminder_time = excluded.reminder_time,
        biometric_enabled = excluded.biometric_enabled,
        password_hash = excluded.password_hash,
        security_question = excluded.security_question,
        security_answer_hash = excluded.security_answer_hash,
        biometric_prompted = excluded.biometric_prompted`,
      id,
      input.firstName.trim(),
      Math.round(input.dailyLimitKobo),
      theme,
      reminderEnabled ? 1 : 0,
      reminderTime,
      biometricEnabled ? 1 : 0,
      passwordHash,
      securityQuestion,
      securityAnswerHash,
      biometricPrompted ? 1 : 0,
      createdAt
    );

    const saved = await this.getProfile();
    if (!saved) {
      throw new Error('Failed to persist profile locally.');
    }
    return saved;
  },

  async updateProfile(patch: UpdateProfilePatch): Promise<UserProfile | null> {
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
      passwordHash: patch.passwordHash,
      securityQuestion:
        patch.securityQuestion !== undefined
          ? patch.securityQuestion
          : existing.securityQuestion,
      securityAnswerHash: patch.securityAnswerHash,
      biometricPrompted: patch.biometricPrompted ?? existing.biometricPrompted,
    });
  },
};
