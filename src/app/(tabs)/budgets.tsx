import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';

export default function BudgetsTabPlaceholder() {
  return (
    <ScreenContainer>
      <AppHeader title="Budgets" />
      <EmptyState message="Budgets screen ready to be wired." />
    </ScreenContainer>
  );
}
