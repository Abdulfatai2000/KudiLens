import React, { useMemo, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { AmountInput } from '@/components/forms/AmountInput';
import { useTheme } from '@/hooks/useTheme';
import type { BudgetFormValues } from '@/types';
import { validatePositiveKobo } from '@/utils/validation';

export interface BudgetFormProps {
  label?: string;
  initialLimitKobo?: number;
  categoryId?: string;
  submitLabel?: string;
  loading?: boolean;
  onSubmit: (values: BudgetFormValues) => void;
  onCancel?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable form for creating or adjusting a daily spending limit or category budget.
 */
export function BudgetForm({
  label = 'Budget Limit',
  initialLimitKobo = 0,
  categoryId,
  submitLabel = 'Save Budget',
  loading = false,
  onSubmit,
  onCancel,
  style,
}: BudgetFormProps) {
  const { theme } = useTheme();
  const [limitKobo, setLimitKobo] = useState(initialLimitKobo);
  const [touched, setTouched] = useState(false);

  const error = useMemo(
    () => (touched ? validatePositiveKobo(limitKobo, label) : null),
    [label, limitKobo, touched]
  );

  const handleSubmit = () => {
    setTouched(true);
    if (validatePositiveKobo(limitKobo, label)) {
      return;
    }
    onSubmit({ limitKobo, categoryId });
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.lg }, style]}>
      <AmountInput
        label={label}
        required
        amountKobo={limitKobo}
        onChangeKobo={(kobo) => {
          setTouched(true);
          setLimitKobo(kobo);
        }}
        error={error}
      />

      <View style={[styles.actions, { gap: theme.spacing.md }]}>
        {onCancel ? (
          <View style={styles.flex}>
            <SecondaryButton label="Cancel" onPress={onCancel} disabled={loading} />
          </View>
        ) : null}
        <View style={styles.flex}>
          <PrimaryButton
            label={submitLabel}
            onPress={handleSubmit}
            disabled={limitKobo <= 0}
            loading={loading}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
