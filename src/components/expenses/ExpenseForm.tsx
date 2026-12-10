import Ionicons from '@expo/vector-icons/Ionicons';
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
import { DateField } from '@/components/forms/DateField';
import { TextField } from '@/components/forms/TextField';
import { MAX_NOTE_LENGTH } from '@/constants/app';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useTheme } from '@/hooks/useTheme';
import type { Category, ExpenseFormValues } from '@/types';
import { koboToNaira, parseNairaInput } from '@/utils/currency';
import { validateNote } from '@/utils/validation';
import { CategorySelector } from './CategorySelector';
import { ExpenseAmountDisplay } from './ExpenseAmountDisplay';

export interface ExpenseFormProps {
  categories?: Category[];
  initialValues?: Partial<ExpenseFormValues>;
  submitLabel?: string;
  loading?: boolean;
  showDateField?: boolean;
  onPressDateField?: () => void;
  onSubmit: (values: ExpenseFormValues) => void;
  style?: StyleProp<ViewStyle>;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'backspace'],
] as const;

/**
 * Reusable Add / Edit Expense form with custom 3x4 numeric keypad (docs/DESIGN.md Section 6.7).
 */
export function ExpenseForm({
  categories = DEFAULT_CATEGORIES,
  initialValues,
  submitLabel = 'Save Expense',
  loading = false,
  showDateField = false,
  onPressDateField,
  onSubmit,
  style,
}: ExpenseFormProps) {
  const { theme } = useTheme();

  const [rawAmount, setRawAmount] = useState<string>(() => {
    if (initialValues?.amountKobo && initialValues.amountKobo > 0) {
      return String(koboToNaira(initialValues.amountKobo));
    }
    return '';
  });
  const [categoryId, setCategoryId] = useState<string>(
    initialValues?.categoryId ?? categories[0]?.id ?? ''
  );
  const [note, setNote] = useState<string>(initialValues?.note ?? '');
  const [occurredAt] = useState<string>(
    initialValues?.occurredAt ?? new Date().toISOString()
  );

  const amountKobo = useMemo(() => parseNairaInput(rawAmount), [rawAmount]);
  const noteError = useMemo(() => validateNote(note), [note]);
  const canSubmit = amountKobo > 0 && Boolean(categoryId) && !noteError && !loading;

  const handleKeyPress = (key: string) => {
    if (key === 'backspace') {
      setRawAmount((prev) => prev.slice(0, -1));
      return;
    }
    setRawAmount((prev) => {
      if (key === '.') {
        if (prev.includes('.')) {
          return prev;
        }
        return prev === '' ? '0.' : `${prev}.`;
      }
      const [, dec] = prev.split('.');
      if (dec !== undefined && dec.length >= 2) {
        return prev;
      }
      if (prev === '0' && key !== '.') {
        return key;
      }
      if (prev.length >= 10) {
        return prev;
      }
      return `${prev}${key}`;
    });
  };

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    onSubmit({
      amountKobo,
      categoryId,
      note: note.trim(),
      occurredAt: initialValues?.occurredAt ?? occurredAt,
    });
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.md }, style]}>
      <ExpenseAmountDisplay rawInput={rawAmount} />

      <CategorySelector
        categories={categories}
        selectedCategoryId={categoryId}
        onSelectCategory={setCategoryId}
      />

      <TextField
        value={note}
        onChangeText={setNote}
        placeholder="Add note (optional)"
        maxLength={MAX_NOTE_LENGTH}
        error={noteError}
      />

      {showDateField ? (
        <DateField
          label="Date & Time"
          value={initialValues?.occurredAt ?? occurredAt}
          onPress={onPressDateField}
        />
      ) : null}

      <View style={[styles.keypad, { gap: theme.spacing.sm }]}>
        {KEYPAD_ROWS.map((row, rowIndex) => (
          <View key={rowIndex} style={[styles.keypadRow, { gap: theme.spacing.sm }]}>
            {row.map((key) => {
              const isBackspace = key === 'backspace';
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={isBackspace ? 'Backspace' : key}
                  onPress={() => handleKeyPress(key)}
                  style={({ pressed }) => [
                    styles.keyButton,
                    {
                      backgroundColor: pressed ? theme.colors.soft : theme.colors.card,
                      borderColor: theme.colors.line,
                      borderRadius: theme.radius.md,
                    },
                  ]}
                >
                  {isBackspace ? (
                    <Ionicons
                      name="backspace-outline"
                      size={22}
                      color={theme.colors.text}
                    />
                  ) : (
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[theme.typography.keypad, { color: theme.colors.text }]}
                    >
                      {key}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <PrimaryButton
        label={submitLabel}
        onPress={handleSubmit}
        disabled={!canSubmit}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  keypad: {
    marginTop: 4,
  },
  keypadRow: {
    flexDirection: 'row',
  },
  keyButton: {
    flex: 1,
    height: 52,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
