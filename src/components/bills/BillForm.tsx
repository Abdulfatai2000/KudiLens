import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { CategorySelector } from '@/components/expenses/CategorySelector';
import { AmountInput } from '@/components/forms/AmountInput';
import { DateField } from '@/components/forms/DateField';
import { FormLabel } from '@/components/forms/FormLabel';
import { TextField } from '@/components/forms/TextField';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useTheme } from '@/hooks/useTheme';
import type { BillFormValues, BillFrequency, Category } from '@/types';
import { validatePositiveKobo } from '@/utils/validation';

export interface BillFormProps {
  categories?: Category[];
  initialValues?: Partial<BillFormValues>;
  submitLabel?: string;
  loading?: boolean;
  onPressDueDate?: () => void;
  onSubmit: (values: BillFormValues) => void;
  onCancel?: () => void;
  style?: StyleProp<ViewStyle>;
}

const FREQUENCIES: { value: BillFrequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

/**
 * Form for adding or editing a recurring bill (name, amount, frequency, category, reminder).
 */
export function BillForm({
  categories = DEFAULT_CATEGORIES,
  initialValues,
  submitLabel = 'Save Bill',
  loading = false,
  onPressDueDate,
  onSubmit,
  onCancel,
  style,
}: BillFormProps) {
  const { theme } = useTheme();

  const [name, setName] = useState(initialValues?.name ?? '');
  const [amountKobo, setAmountKobo] = useState(initialValues?.amountKobo ?? 0);
  const [frequency, setFrequency] = useState<BillFrequency>(
    initialValues?.frequency ?? 'monthly'
  );
  const [categoryId, setCategoryId] = useState(
    initialValues?.categoryId ?? categories[0]?.id ?? ''
  );
  const [nextDueAt] = useState(initialValues?.nextDueAt ?? new Date().toISOString());
  const [remind, setRemind] = useState(initialValues?.remind ?? true);
  const [touched, setTouched] = useState(false);

  const nameError = useMemo(() => {
    if (!touched) {
      return null;
    }
    return name.trim().length === 0 ? 'Please enter a bill name.' : null;
  }, [name, touched]);

  const amountError = useMemo(
    () => (touched ? validatePositiveKobo(amountKobo, 'Bill amount') : null),
    [amountKobo, touched]
  );

  const canSubmit =
    name.trim().length > 0 && amountKobo > 0 && Boolean(categoryId) && !loading;

  const handleSubmit = () => {
    setTouched(true);
    if (!canSubmit) {
      return;
    }
    onSubmit({
      name: name.trim(),
      amountKobo,
      frequency,
      nextDueAt: initialValues?.nextDueAt ?? nextDueAt,
      categoryId,
      remind,
    });
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.lg }, style]}>
      <TextField
        label="Bill Name"
        required
        value={name}
        onChangeText={(value) => {
          setTouched(true);
          setName(value);
        }}
        placeholder="e.g. MTN Data Plan"
        maxLength={40}
        error={nameError}
      />

      <AmountInput
        label="Amount"
        required
        amountKobo={amountKobo}
        onChangeKobo={(kobo) => {
          setTouched(true);
          setAmountKobo(kobo);
        }}
        error={amountError}
      />

      <View>
        <FormLabel label="Frequency" />
        <View
          style={[
            styles.segmentedTrack,
            {
              backgroundColor: theme.colors.soft,
              borderRadius: theme.radius.md,
              padding: 4,
            },
          ]}
        >
          {FREQUENCIES.map((item) => {
            const active = item.value === frequency;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFrequency(item.value)}
                style={[
                  styles.segment,
                  {
                    backgroundColor: active ? theme.colors.card : 'transparent',
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    theme.typography.body,
                    {
                      color: active ? theme.colors.text : theme.colors.textMuted,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <FormLabel label="Category" />
        <CategorySelector
          categories={categories}
          selectedCategoryId={categoryId}
          onSelectCategory={setCategoryId}
        />
      </View>

      <DateField
        label="Next Due Date"
        value={initialValues?.nextDueAt ?? nextDueAt}
        includeTime={false}
        onPress={onPressDueDate}
      />

      <View
        style={[
          styles.remindRow,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.line,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
          },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.body, { color: theme.colors.text }]}
        >
          Remind me before due date
        </Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: remind }}
          accessibilityLabel="Remind me before due date"
          onPress={() => setRemind((prev) => !prev)}
          style={[
            styles.switchTrack,
            {
              backgroundColor: remind ? theme.colors.primary : theme.colors.line,
              justifyContent: remind ? 'flex-end' : 'flex-start',
            },
          ]}
        >
          <View
            style={[
              styles.switchKnob,
              { backgroundColor: remind ? theme.colors.onPrimary : theme.colors.card },
            ]}
          />
        </Pressable>
      </View>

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
            disabled={!canSubmit}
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
  segmentedTrack: {
    flexDirection: 'row',
    height: 44,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remindRow: {
    height: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTrack: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
