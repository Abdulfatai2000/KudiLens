import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/constants/storage';
import type { ThemeMode } from '@/types';
import { profileRepository } from './profile.repository';

function isValidThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export const settingsRepository = {
  async getStoredTheme(): Promise<ThemeMode> {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.theme);
      if (isValidThemeMode(value)) {
        return value;
      }
      const profile = await profileRepository.getProfile();
      return profile?.theme ?? 'system';
    } catch {
      return 'system';
    }
  },

  async setStoredTheme(mode: ThemeMode): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.theme, mode);
    await profileRepository.updateProfile({ theme: mode });
  },

  async isOnboardingCompleted(): Promise<boolean> {
    try {
      const flag = await AsyncStorage.getItem(STORAGE_KEYS.onboardingCompleted);
      if (flag === 'true') {
        return true;
      }
      const profile = await profileRepository.getProfile();
      return Boolean(profile);
    } catch {
      return false;
    }
  },

  async setOnboardingCompleted(completed: boolean): Promise<void> {
    await AsyncStorage.setItem(
      STORAGE_KEYS.onboardingCompleted,
      completed ? 'true' : 'false'
    );
  },

  async clearStoredSettings(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.theme,
      STORAGE_KEYS.onboardingCompleted,
    ]);
  },
};
