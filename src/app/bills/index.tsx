import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BillCard } from '@/components/bills/BillCard';
import { AppHeader } from '@/components/common/AppHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { LoadingState } from '@/components/common/LoadingState';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { useBills } from '@/hooks/useBills';
import { useTheme } from '@/hooks/useTheme';
import type { RecurringBill } from '@/types';

/**
 * Recurring Bills manager with one-tap "Mark as Paid" (FR-CB-03 to FR-CB-05).
 */
export default function BillsIndexScreen() {
  const { theme } = useTheme();
  const { bills, loading, error, refresh, markBillAsPaid } = useBills();
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleMarkPaid = async (bill: RecurringBill) => {
    setActionError(null);
    setNotice(null);
    try {
      await markBillAsPaid(bill.id);
      setNotice(`Marked "${bill.name}" as paid and logged an expense.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to mark bill as paid.'
      );
    }
  };

  if (loading && bills.length === 0) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading recurring bills..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <AppHeader title="Recurring Bills" showBack onBackPress={() => router.back()} />
        <ErrorState message={error} onRetry={() => void refresh()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Recurring Bills"
        showBack
        onBackPress={() => router.back()}
        rightSlot={
          <NavigationButton
            iconName="add"
            accessibilityLabel="Add recurring bill"
            onPress={() => router.push('/bills/create')}
          />
        }
      />

      {notice ? (
        <FeedbackMessage
          variant="success"
          message={notice}
          onDismiss={() => setNotice(null)}
        />
      ) : null}

      {actionError ? (
        <FeedbackMessage
          variant="danger"
          message={actionError}
          onDismiss={() => setActionError(null)}
        />
      ) : null}

      {bills.length === 0 ? (
        <EmptyState
          iconName="notifications-outline"
          title="No recurring bills"
          message="No bills yet. Add your data plan or electricity token."
          actionLabel="Add Recurring Bill"
          onAction={() => router.push('/bills/create')}
        />
      ) : (
        <View style={{ gap: theme.spacing.md }}>
          {bills.map((bill) => (
            <BillCard
              key={bill.id}
              bill={bill}
              onPress={(item) => router.push(`/bills/${item.id}`)}
              onMarkPaid={(item) => {
                void handleMarkPaid(item);
              }}
            />
          ))}

          <PrimaryButton
            label="Add Recurring Bill"
            onPress={() => router.push('/bills/create')}
            style={{ marginTop: theme.spacing.sm }}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 12,
  },
});
