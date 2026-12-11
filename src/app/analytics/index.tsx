import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';

export default function AnalyticsPlaceholder() {
  return (
    <ScreenContainer>
      <AppHeader title="Analytics" showBack />
      <EmptyState message="Analytics screen ready to be wired." />
    </ScreenContainer>
  );
}
