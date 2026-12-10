import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { useProfile } from '@/hooks/useProfile';

export default function HomeTabPlaceholder() {
  const { profile } = useProfile();

  return (
    <ScreenContainer>
      <AppHeader title={`Hello, ${profile?.firstName || 'Friend'}`} />
      <EmptyState
        title="Home Dashboard"
        message="No spending yet today. Tap + to add your first expense."
      />
    </ScreenContainer>
  );
}
