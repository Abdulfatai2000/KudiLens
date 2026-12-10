import { useCallback, useEffect, useState } from 'react';

import type { SaveProfileInput } from '@/repositories/profile.repository';
import {
  loadProfileStore,
  profileStore,
  saveProfileAction,
  updateProfileAction,
  type ProfileStoreState,
} from '@/store/profile.store';
import type { UserProfile } from '@/types';

export function useProfile() {
  const [state, setState] = useState<ProfileStoreState>(() =>
    profileStore.getState()
  );

  useEffect(() => {
    return profileStore.subscribe(() => {
      setState(profileStore.getState());
    });
  }, []);

  const refresh = useCallback(async () => {
    await loadProfileStore();
  }, []);

  const saveProfile = useCallback(async (input: SaveProfileInput) => {
    return saveProfileAction(input);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Omit<UserProfile, 'id' | 'createdAt'>>) => {
      return updateProfileAction(patch);
    },
    []
  );

  return {
    ...state,
    refresh,
    saveProfile,
    updateProfile,
  };
}
