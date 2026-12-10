import React from 'react';

import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ScreenContainer } from '@/components/common/ScreenContainer';

export default function AddExpenseTabPlaceholder() {
  return (
    <ScreenContainer>
      <AppHeader title="Add Expense" />
      <EmptyState message="Add Expense screen ready to be wired." />
    </ScreenContainer>
  );
}
