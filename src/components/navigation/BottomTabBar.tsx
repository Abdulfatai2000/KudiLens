import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { MAIN_TABS } from '@/constants/navigation';
import { useTheme } from '@/hooks/useTheme';
import type { TabRouteName } from '@/types';

export interface BottomTabBarProps {
  activeTab: TabRouteName;
  onSelectTab: (tab: TabRouteName) => void;
  onPressAdd?: () => void;
}

const TAB_ICONS: Record<TabRouteName, string> = {
  index: '⌂',
  history: '◷',
  'add-expense': '+',
  budgets: '◔',
  settings: '⚙',
};

/**
 * 5-slot Bottom Tab Bar matching docs/DESIGN.md Section 6.8:
 * Home, History, raised center gold [+] button, Budgets, Settings.
 */
export function BottomTabBar({
  activeTab,
  onSelectTab,
  onPressAdd,
}: BottomTabBarProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.line,
          paddingBottom: Math.max(insets.bottom, theme.spacing.sm),
          minHeight: theme.spacing.tabBarHeight + insets.bottom,
        },
      ]}
    >
      {MAIN_TABS.map((tab) => {
        if (tab.isCenterAction) {
          return (
            <View key={tab.name} style={styles.centerSlot}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add expense"
                onPress={onPressAdd ?? (() => router.push('/(tabs)/add-expense'))}
                style={({ pressed }) => [
                  styles.fab,
                  theme.shadows.fab,
                  {
                    backgroundColor: pressed
                      ? theme.colors.primaryPressed
                      : theme.colors.primary,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <Text style={[styles.fabGlyph, { color: theme.colors.onPrimary }]}>+</Text>
              </Pressable>
            </View>
          );
        }

        const isActive = activeTab === tab.name;
        const color = isActive ? theme.colors.text : theme.colors.textMuted;

        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            onPress={() => { onSelectTab(tab.name); router.push(tab.name === 'index' ? '/(tabs)' : `/(tabs)/${tab.name}` as any); }}
            style={({ pressed }) => [
              styles.tabItem,
              { opacity: pressed ? 0.72 : 1, transform: [{ scale: pressed ? 0.94 : 1 }] },
            ]}
          >
            <Text style={[styles.tabIcon, { color }]}>{TAB_ICONS[tab.name]}</Text>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[
                styles.tabLabel,
                {
                  color,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 18,
    lineHeight: 20,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 52,
    height: 52,
    marginTop: -18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabGlyph: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 30,
  },
});
