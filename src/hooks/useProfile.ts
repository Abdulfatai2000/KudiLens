import { useCallback, useEffect, useState } from 'react';

import type {
  SaveProfileInput,
  UpdateProfilePatch,
} from '@/repositories/profile.repository';
import {
  loadProfileStore,
  profileStore,
  saveProfileAction,
  updateProfileAction,
  type ProfileStoreState,
} from '@/store/profile.store';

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

  const updateProfile = useCallback(async (patch: UpdateProfilePatch) => {
    return updateProfileAction(patch);
  }, []);

  return {
    ...state,
    refresh,
    saveProfile,
    updateProfile,
  };
}
