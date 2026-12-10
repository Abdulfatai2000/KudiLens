import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SecondaryButton } from '@/components/common/SecondaryButton';
import { AmountInput } from '@/components/forms/AmountInput';
import { FormLabel } from '@/components/forms/FormLabel';
import { TextField } from '@/components/forms/TextField';
import { CUSTOM_CATEGORY_COLORS } from '@/constants/categories';
import { useTheme } from '@/hooks/useTheme';
import type { CategoryFormValues, CategoryIconName } from '@/types';
import { getCategoryIconName } from '@/utils/formatters';

export interface CategoryFormProps {
  initialValues?: Partial<CategoryFormValues>;
  submitLabel?: string;
  loading?: boolean;
  onSubmit: (values: CategoryFormValues) => void;
  onCancel?: () => void;
  style?: StyleProp<ViewStyle>;
}

const ICON_OPTIONS: CategoryIconName[] = [
  'utensils',
  'bus',
  'wifi',
  'receipt',
  'shopping',
  'home',
  'heart',
  'gift',
  'bolt',
  'tag',
];

/**
 * Form for creating or editing a custom expense category.
 */
export function CategoryForm({
  initialValues,
  submitLabel = 'Save Category',
  loading = false,
  onSubmit,
  onCancel,
  style,
}: CategoryFormProps) {
  const { theme } = useTheme();
  const [name, setName] = useState(initialValues?.name ?? '');
  const [icon, setIcon] = useState<string>(initialValues?.icon ?? 'tag');
  const [color, setColor] = useState<string>(
    initialValues?.color ?? CUSTOM_CATEGORY_COLORS[4]
  );
  const [monthlyBudgetKobo, setMonthlyBudgetKobo] = useState<number>(
    initialValues?.monthlyBudgetKobo ?? 0
  );
  const [touched, setTouched] = useState(false);

  const nameError = useMemo(() => {
    if (!touched) {
      return null;
    }
    return name.trim().length === 0 ? 'Please enter a category name.' : null;
  }, [name, touched]);

  const handleSubmit = () => {
    setTouched(true);
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    onSubmit({
      name: trimmed,
      icon,
      color,
      monthlyBudgetKobo: monthlyBudgetKobo > 0 ? monthlyBudgetKobo : null,
    });
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.lg }, style]}>
      <TextField
        label="Category Name"
        required
        value={name}
        onChangeText={(value) => {
          setTouched(true);
          setName(value);
        }}
        placeholder="e.g. Groceries"
        maxLength={30}
        error={nameError}
      />

      <View>
        <FormLabel label="Color" />
        <View style={[styles.swatchRow, { gap: theme.spacing.sm }]}>
          {CUSTOM_CATEGORY_COLORS.map((swatch) => {
            const selected = swatch === color;
            return (
              <Pressable
                key={swatch}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Select color ${swatch}`}
                onPress={() => setColor(swatch)}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: swatch,
                    borderColor: selected ? theme.colors.text : 'transparent',
                    borderWidth: selected ? 2.5 : 0,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      <View>
        <FormLabel label="Icon" />
        <View style={[styles.iconGrid, { gap: theme.spacing.sm }]}>
          {ICON_OPTIONS.map((item) => {
            const selected = item === icon;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Icon ${item}`}
                onPress={() => setIcon(item)}
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: selected ? theme.colors.primary : theme.colors.soft,
                    borderRadius: theme.radius.sm,
                    borderColor: selected ? theme.colors.primary : theme.colors.line,
                  },
                ]}
              >
                <Ionicons
                  name={getCategoryIconName(item)}
                  size={20}
                  color={selected ? theme.colors.onPrimary : theme.colors.text}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <AmountInput
        label="Monthly Budget (Optional)"
        amountKobo={monthlyBudgetKobo}
        onChangeKobo={setMonthlyBudgetKobo}
        placeholder="0"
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
            disabled={name.trim().length === 0}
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
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
