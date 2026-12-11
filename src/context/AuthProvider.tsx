import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform, type AppStateStatus } from 'react-native';

import { securityService, type BiometricAuthResult } from '@/services/security.service';
import { profileStore } from '@/store/profile.store';
import { settingsStore } from '@/store/settings.store';
import { useDatabase } from './DatabaseProvider';

export interface LockOptions {
  justRegistered?: boolean;
}

export interface AuthContextValue {
  isLocked: boolean;
  justRegistered: boolean;
  lockApp: (options?: LockOptions) => void;
  unlockApp: () => void;
  resetAuth: () => void;
  runBiometricAuth: (promptMessage?: string) => Promise<BiometricAuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Enforces mandatory offline authentication on launch and every time the user
 * leaves and returns to KudiLens, while guarding OS biometric prompts from
 * triggering false background locks.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const { isReady } = useDatabase();
  const [isLocked, setIsLocked] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);

  const initializedLockRef = useRef(false);
  const biometricInFlightRef = useRef(false);
  const lastAppStateRef = useRef<AppStateStatus>(
    (AppState.currentState as AppStateStatus | undefined) ?? 'active'
  );

  // Enforce lock on cold start whenever an existing profile is present.
  useEffect(() => {
    if (!isReady || initializedLockRef.current) {
      return;
    }
    initializedLockRef.current = true;
    const hasProfile = Boolean(profileStore.getState().profile);
    if (hasProfile) {
      setIsLocked(true);
    }
  }, [isReady]);

  // Lock immediately whenever user leaves the app (background / hidden tab).
  useEffect(() => {
    if (!isReady) {
      return;
    }

    const handleAppStateChange = (nextState: AppStateStatus) => {
      const prevState = lastAppStateRef.current;
      lastAppStateRef.current = nextState;

      if (biometricInFlightRef.current) {
        return;
      }

      const hasProfile = Boolean(profileStore.getState().profile);
      if (!hasProfile) {
        return;
      }

      if (
        nextState === 'background' ||
        (Platform.OS === 'android' && prevState === 'active' && nextState === 'inactive')
      ) {
        setJustRegistered(false);
        setIsLocked(true);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    let removeVisibilityListener: (() => void) | undefined;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const onVisibilityChange = () => {
        if (biometricInFlightRef.current) {
          return;
        }
        if (
          document.visibilityState === 'hidden' &&
          Boolean(profileStore.getState().profile)
        ) {
          setJustRegistered(false);
          setIsLocked(true);
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      removeVisibilityListener = () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      };
    }

    return () => {
      subscription.remove();
      removeVisibilityListener?.();
    };
  }, [isReady]);

  const lockApp = useCallback((options?: LockOptions) => {
    setJustRegistered(Boolean(options?.justRegistered));
    setIsLocked(true);
  }, []);

  const unlockApp = useCallback(() => {
    setJustRegistered(false);
    setIsLocked(false);
  }, []);

  const resetAuth = useCallback(() => {
    setJustRegistered(false);
    setIsLocked(false);
    initializedLockRef.current = true;
  }, []);

  const runBiometricAuth = useCallback(
    async (promptMessage?: string): Promise<BiometricAuthResult> => {
      biometricInFlightRef.current = true;
      try {
        const result = await securityService.authenticateWithBiometrics(promptMessage);
        if (result.success) {
          settingsStore.setState((prev) => ({
            ...prev,
            biometricEnabled:
              profileStore.getState().profile?.biometricEnabled ?? prev.biometricEnabled,
          }));
        }
        return result;
      } finally {
        // Delay clearing slightly so AppState 'active' transition finishes cleanly.
        setTimeout(() => {
          biometricInFlightRef.current = false;
        }, 400);
      }
    },
    []
  );

  const value = useMemo<AuthContextValue>(() => {
    const pendingColdStartLock =
      isReady &&
      !initializedLockRef.current &&
      Boolean(profileStore.getState().profile);

    return {
      isLocked: isLocked || pendingColdStartLock,
      justRegistered,
      lockApp,
      unlockApp,
      resetAuth,
      runBiometricAuth,
    };
  }, [isReady, isLocked, justRegistered, lockApp, unlockApp, resetAuth, runBiometricAuth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside AuthProvider.');
  }
  return ctx;
}
