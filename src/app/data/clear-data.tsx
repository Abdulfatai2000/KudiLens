import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/common/AppHeader';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { SummaryCard } from '@/components/common/SummaryCard';
import { useDatabase } from '@/context/DatabaseProvider';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';

/**
 * Atomic local data reset with explicit confirmation (FR-SE-07).
 */
export default function ClearDataScreen() {
  const { theme } = useTheme();
  const { clearAllData } = useDatabase();
  const { resetAuth } = useAuth();

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmClear = async () => {
    setError(null);
    setClearing(true);
    try {
      await clearAllData();
      resetAuth();
      setConfirmVisible(false);
      router.replace('/(onboarding)/welcome');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to clear local app data.'
      );
      setConfirmVisible(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.page}
    >
      <AppHeader
        title="Delete All Data"
        showBack
        onBackPress={() => router.back()}
      />

      <FeedbackMessage
        variant="danger"
        title="This cannot be undone"
        message="Deleting all data will permanently erase your profile, expenses, budgets, custom categories, and recurring bills from this device."
      />

      <SummaryCard
        label="Before you continue"
        valueText="Export a backup first"
        subtitle="You can export your expense history as a CSV file before resetting KudiLens."
        onPress={() => router.push('/data/export')}
      />

      {error ? (
        <FeedbackMessage
          variant="danger"
          message={error}
          onDismiss={() => setError(null)}
        />
      ) : null}

      <View style={[styles.actions, { gap: theme.spacing.md }]}>
        <SecondaryButton
          label="Export CSV First"
          onPress={() => router.push('/data/export')}
        />
        <SecondaryButton
          label="Delete All App Data"
          variant="danger"
          onPress={() => setConfirmVisible(true)}
        />
      </View>

      <ConfirmationDialog
        visible={confirmVisible}
        title="Delete Everything?"
        message="All local KudiLens data on this device will be permanently wiped and the app will restart onboarding."
        confirmLabel="Yes, Delete All"
        cancelLabel="Cancel"
        destructive
        loading={clearing}
        onConfirm={() => {
          void handleConfirmClear();
        }}
        onCancel={() => setConfirmVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 28,
    gap: 16,
  },
  actions: {
    marginTop: 8,
  },
});
