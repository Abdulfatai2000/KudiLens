import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';

export default function SettingsTabPlaceholder() {
  return (
    <ScreenContainer>
      <AppHeader title="Settings" />
      <EmptyState message="Settings screen ready to be wired." />
    </ScreenContainer>
  );
}
