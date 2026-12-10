import { useContext } from 'react';
import { useColorScheme } from 'react-native';

import { ThemeContext, type ThemeContextValue } from '@/context/ThemeProvider';
import { themes } from '@/theme';

/**
 * Access current KudiLens theme tokens and mode switcher.
 * Falls back to the system color scheme when used outside ThemeProvider (e.g. isolated tests).
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  const systemScheme = useColorScheme();

  if (context) {
    return context;
  }

  const resolvedMode = systemScheme === 'dark' ? 'dark' : 'light';
  return {
    theme: themes[resolvedMode],
    mode: 'system',
    resolvedMode,
    isDark: resolvedMode === 'dark',
    setMode: () => {},
  };
}
