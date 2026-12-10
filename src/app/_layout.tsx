import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';

import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { AppProvider } from '@/context/AppProvider';
import { useDatabase } from '@/context/DatabaseProvider';
import { useTheme } from '@/hooks/useTheme';

SplashScreen.preventAutoHideAsync().catch(() => {
  // SplashScreen may already be prevented or unavailable in some environments.
});

function RootShell() {
  const { theme, isDark } = useTheme();
  const { isReady, error, retry } = useDatabase();

  useEffect(() => {
    if (isReady || error) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady, error]);

  if (error) {
    return (
      <ScreenContainer contentContainerStyle={{ justifyContent: 'center' }}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ErrorState
          title="Unable to open KudiLens"
          message={error}
          retryLabel="Retry"
          onRetry={() => {
            void retry();
          }}
        />
      </ScreenContainer>
    );
  }

  if (!isReady) {
    return (
      <ScreenContainer>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <LoadingState message="Loading your wallet..." />
      </ScreenContainer>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="expenses" />
        <Stack.Screen name="budget" />
        <Stack.Screen name="categories" />
        <Stack.Screen name="bills" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootShell />
    </AppProvider>
  );
}
