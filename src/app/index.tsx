import { Redirect } from 'expo-router';
import React from 'react';

import { LoadingState } from '@/components/common/LoadingState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { useDatabase } from '@/context/DatabaseProvider';
import { useProfile } from '@/hooks/useProfile';

/**
 * Entry gate (FR-ON-06): routes returning users directly to Home tabs,
 * and first-time users to Welcome Intro.
 */
export default function IndexGate() {
  const { isReady } = useDatabase();
  const { profile, isOnboarded, loading } = useProfile();

  if (!isReady || loading) {
    return (
      <ScreenContainer>
        <LoadingState message="Preparing KudiLens..." />
      </ScreenContainer>
    );
  }

  if (profile || isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(onboarding)/welcome" />;
}
