import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { initDatabase, resetDatabaseData } from '@/database';
import { settingsRepository } from '@/repositories/settings.repository';
import { emitDataChange, subscribeDataChanges } from '@/store';
import { loadBillsStore } from '@/store/bill.store';
import { loadBudgetsStore } from '@/store/budget.store';
import { loadCategoriesStore } from '@/store/category.store';
import { loadExpensesStore } from '@/store/expense.store';
import { onboardingDraftStore } from '@/store/onboardingDraft.store';
import { loadProfileStore, profileStore } from '@/store/profile.store';
import { loadSettingsStore } from '@/store/settings.store';
import type { ThemeMode } from '@/types';

export interface DatabaseContextValue {
  isReady: boolean;
  error: string | null;
  initialTheme: ThemeMode;
  dataRevision: number;
  retry: () => Promise<void>;
  refreshAll: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export interface DatabaseProviderProps {
  children: React.ReactNode;
}

/**
 * Initializes local SQLite storage, hydrates all stores on boot, and exposes
 * safe error recovery and atomic data wipe (FR-SE-07, NFR-RL-03).
 */
export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initialTheme, setInitialTheme] = useState<ThemeMode>('system');
  const [dataRevision, setDataRevision] = useState(0);

  const hydrateStores = useCallback(async () => {
    await Promise.all([
      loadProfileStore(),
      loadCategoriesStore(),
      loadExpensesStore(),
      loadBillsStore(),
    ]);
    await loadBudgetsStore();
    const profile = profileStore.getState().profile;
    await loadSettingsStore(profile ?? undefined);
  }, []);

  const bootstrap = useCallback(async () => {
    setError(null);
    try {
      await initDatabase();
      const storedTheme = await settingsRepository.getStoredTheme();
      setInitialTheme(storedTheme);
      await hydrateStores();
      setIsReady(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to open local KudiLens storage.'
      );
      setIsReady(false);
    }
  }, [hydrateStores]);

  useEffect(() => {
    void bootstrap();
    return subscribeDataChanges(() => {
      setDataRevision((prev) => prev + 1);
    });
  }, [bootstrap]);

  const refreshAll = useCallback(async () => {
    await hydrateStores();
    emitDataChange();
  }, [hydrateStores]);

  const clearAllData = useCallback(async () => {
    await resetDatabaseData();
    await settingsRepository.clearStoredSettings();
    onboardingDraftStore.clear();
    await hydrateStores();
    setInitialTheme('system');
    emitDataChange();
  }, [hydrateStores]);

  const value = useMemo<DatabaseContextValue>(
    () => ({
      isReady,
      error,
      initialTheme,
      dataRevision,
      retry: bootstrap,
      refreshAll,
      clearAllData,
    }),
    [isReady, error, initialTheme, dataRevision, bootstrap, refreshAll, clearAllData]
  );

  return (
    <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    return {
      isReady: false,
      error: null,
      initialTheme: 'system',
      dataRevision: 0,
      retry: async () => {},
      refreshAll: async () => {},
      clearAllData: async () => {},
    };
  }
  return ctx;
}
