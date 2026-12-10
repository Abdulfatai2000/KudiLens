import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';

export default function HistoryTabPlaceholder() {
  return (
    <ScreenContainer>
      <AppHeader title="All Expenses" />
      <EmptyState message="Nothing here yet." />
    </ScreenContainer>
  );
}
