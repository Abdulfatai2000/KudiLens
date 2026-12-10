import React from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { useTheme } from '@/hooks/useTheme';
import type { Category } from '@/types';
import { CategoryChip } from './CategoryChip';

export interface CategorySelectorProps {
  categories?: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  layout?: 'scroll' | 'wrap';
  style?: StyleProp<ViewStyle>;
}

/**
 * Horizontal or wrapping category picker built from CategoryChip items.
 */
export function CategorySelector({
  categories = DEFAULT_CATEGORIES,
  selectedCategoryId,
  onSelectCategory,
  layout = 'scroll',
  style,
}: CategorySelectorProps) {
  const { theme } = useTheme();

  const chips = categories.map((cat) => (
    <CategoryChip
      key={cat.id}
      label={cat.name}
      icon={cat.icon}
      color={cat.color}
      selected={cat.id === selectedCategoryId}
      variant="picker"
      onPress={() => onSelectCategory(cat.id)}
    />
  ));

  if (layout === 'wrap') {
    return (
      <View style={[styles.wrapContainer, { gap: theme.spacing.sm }, style]}>
        {chips}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContainer, { gap: theme.spacing.sm }, style]}
    >
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  wrapContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});
