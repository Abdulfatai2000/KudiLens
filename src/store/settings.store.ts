import { DEFAULT_REMINDER_TIME } from '@/constants/app';
import { settingsRepository } from '@/repositories/settings.repository';
import type { AppSettings, ThemeMode } from '@/types';
import { ReactiveStore, emitDataChange } from './index';
import { updateProfileAction } from './profile.store';

export interface SettingsStoreState extends AppSettings {
  loading: boolean;
}

export const settingsStore = new ReactiveStore<SettingsStoreState>({
  theme: 'system',
  reminderEnabled: false,
  reminderTime: DEFAULT_REMINDER_TIME,
  biometricEnabled: false,
  loading: false,
});

export async function loadSettingsStore(profileDefaults?: Partial<AppSettings>): Promise<void> {
  const storedTheme = await settingsRepository.getStoredTheme();
  settingsStore.setState({
    theme: storedTheme,
    reminderEnabled: profileDefaults?.reminderEnabled ?? false,
    reminderTime: profileDefaults?.reminderTime ?? DEFAULT_REMINDER_TIME,
    biometricEnabled: profileDefaults?.biometricEnabled ?? false,
    loading: false,
  });
}

export async function setThemeSettingAction(mode: ThemeMode): Promise<void> {
  await settingsRepository.setStoredTheme(mode);
  settingsStore.setState((prev) => ({ ...prev, theme: mode }));
  emitDataChange();
}

export async function updateReminderSettingAction(
  enabled: boolean,
  time?: string
): Promise<void> {
  const nextTime = time ?? settingsStore.getState().reminderTime;
  await updateProfileAction({
    reminderEnabled: enabled,
    reminderTime: nextTime,
  });
  settingsStore.setState((prev) => ({
    ...prev,
    reminderEnabled: enabled,
    reminderTime: nextTime,
  }));
}

export async function setBiometricSettingAction(
  enabled: boolean,
  prompted?: boolean
): Promise<void> {
  await updateProfileAction({
    biometricEnabled: enabled,
    ...(prompted !== undefined ? { biometricPrompted: prompted } : {}),
  });
  settingsStore.setState((prev) => ({ ...prev, biometricEnabled: enabled }));
}

export async function markBiometricPromptedAction(): Promise<void> {
  await updateProfileAction({ biometricPrompted: true });
}
