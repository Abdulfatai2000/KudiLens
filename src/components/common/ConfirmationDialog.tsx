import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

export interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Modal confirmation dialog for destructive actions (delete expense, clear all data, etc.).
 */
export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
        onPress={loading ? undefined : onCancel}
      >
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[
            styles.dialog,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.line,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.xl,
            },
            theme.shadows.sheet,
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
          >
            {title}
          </Text>

          <Text
            maxFontSizeMultiplier={1.3}
            style={[
              theme.typography.body,
              { color: theme.colors.textMuted, marginTop: theme.spacing.sm },
            ]}
          >
            {message}
          </Text>

          <View style={[styles.actions, { marginTop: theme.spacing.xl, gap: theme.spacing.md }]}>
            <View style={styles.actionFlex}>
              <SecondaryButton
                label={cancelLabel}
                onPress={onCancel}
                disabled={loading}
              />
            </View>
            <View style={styles.actionFlex}>
              <PrimaryButton
                label={confirmLabel}
                onPress={onConfirm}
                loading={loading}
                style={
                  destructive
                    ? { backgroundColor: theme.colors.danger }
                    : undefined
                }
                labelStyle={destructive ? { color: '#FFFFFF' } : undefined}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionFlex: {
    flex: 1,
  },
});
