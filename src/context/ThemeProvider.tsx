import React, { createContext, useCallback, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { themes, type AppTheme } from '@/theme';
import type { ThemeMode } from '@/types';

export interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  isDark: boolean;
  setMode: (nextMode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  initialMode?: ThemeMode;
  onModeChange?: (mode: ThemeMode) => void;
}

/**
 * Provides KudiLens Light, Dark, and System theme state via React Context.
 */
export function ThemeProvider({
  children,
  initialMode = 'system',
  onModeChange,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(initialMode);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      setModeState(nextMode);
      onModeChange?.(nextMode);
    },
    [onModeChange]
  );

  const resolvedMode: 'light' | 'dark' =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: themes[resolvedMode],
      mode,
      resolvedMode,
      isDark: resolvedMode === 'dark',
      setMode,
    }),
    [mode, resolvedMode, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
