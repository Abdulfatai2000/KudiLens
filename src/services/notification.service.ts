import { DEFAULT_REMINDER_TIME } from '@/constants/app';
import { profileRepository } from '@/repositories/profile.repository';

export interface ReminderSettings {
  enabled: boolean;
  time: string;
}

export const notificationService = {
  async getDailyReminderSettings(): Promise<ReminderSettings> {
    const profile = await profileRepository.getProfile();
    return {
      enabled: profile?.reminderEnabled ?? false,
      time: profile?.reminderTime ?? DEFAULT_REMINDER_TIME,
    };
  },

  async saveDailyReminderSettings(settings: ReminderSettings): Promise<void> {
    await profileRepository.updateProfile({
      reminderEnabled: settings.enabled,
      reminderTime: settings.time,
    });
  },
};
