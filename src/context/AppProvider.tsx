import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';
import { setThemeSettingAction } from '@/store/settings.store';
import type { ThemeMode } from '@/types';
import { AuthProvider } from './AuthProvider';
import { DatabaseProvider, useDatabase } from './DatabaseProvider';
import { ThemeProvider } from './ThemeProvider';

function ThemeSynchronizer({ children }: { children: React.ReactNode }) {
  const { isReady, initialTheme } = useDatabase();
  const { setMode } = useTheme();

  useEffect(() => {
    if (isReady) {
      setMode(initialTheme);
    }
  }, [isReady, initialTheme, setMode]);

  return <>{children}</>;
}

export interface AppProviderProps {
  children: React.ReactNode;
}

/**
 * Root application provider composing SafeArea, local SQLite database hydration,
 * and persisted Light / Dark / System theme context.
 */
export function AppProvider({ children }: AppProviderProps) {
  const handleModeChange = (mode: ThemeMode) => {
    void setThemeSettingAction(mode);
  };

  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <ThemeProvider onModeChange={handleModeChange}>
          <AuthProvider>
            <ThemeSynchronizer>{children}</ThemeSynchronizer>
          </AuthProvider>
        </ThemeProvider>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
