import {
  profileRepository,
  type SaveProfileInput,
  type UpdateProfilePatch,
} from '@/repositories/profile.repository';
import { settingsRepository } from '@/repositories/settings.repository';
import type { UserProfile } from '@/types';
import { ReactiveStore, emitDataChange } from './index';

export interface ProfileStoreState {
  profile: UserProfile | null;
  isOnboarded: boolean;
  loading: boolean;
  error: string | null;
}

export const profileStore = new ReactiveStore<ProfileStoreState>({
  profile: null,
  isOnboarded: false,
  loading: false,
  error: null,
});

export async function loadProfileStore(): Promise<void> {
  profileStore.setState((prev) => ({ ...prev, loading: true, error: null }));
  try {
    const [profile, onboarded] = await Promise.all([
      profileRepository.getProfile(),
      settingsRepository.isOnboardingCompleted(),
    ]);
    profileStore.setState({
      profile,
      isOnboarded: Boolean(profile) || onboarded,
      loading: false,
      error: null,
    });
  } catch (err) {
    profileStore.setState((prev) => ({
      ...prev,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to load profile.',
    }));
  }
}

export async function saveProfileAction(
  input: SaveProfileInput
): Promise<UserProfile> {
  const saved = await profileRepository.saveProfile(input);
  await settingsRepository.setOnboardingCompleted(true);
  profileStore.setState({
    profile: saved,
    isOnboarded: true,
    loading: false,
    error: null,
  });
  emitDataChange();
  return saved;
}

export async function updateProfileAction(
  patch: UpdateProfilePatch
): Promise<UserProfile | null> {
  const updated = await profileRepository.updateProfile(patch);
  profileStore.setState((prev) => ({
    ...prev,
    profile: updated,
    isOnboarded: Boolean(updated),
  }));
  emitDataChange();
  return updated;
}
