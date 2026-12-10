import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAIN_TABS } from '@/constants/navigation';
import { useTheme } from '@/hooks/useTheme';
import type { TabRouteName } from '@/types';
import type { AppIconName } from '@/utils/formatters';

export interface BottomTabBarProps {
  activeTab: TabRouteName;
  onSelectTab: (tab: TabRouteName) => void;
  onPressAdd?: () => void;
}

const TAB_ICONS: Record<
  Exclude<TabRouteName, 'add-expense'>,
  { active: AppIconName; inactive: AppIconName }
> = {
  index: { active: 'home', inactive: 'home-outline' },
  history: { active: 'time', inactive: 'time-outline' },
  budgets: { active: 'pie-chart', inactive: 'pie-chart-outline' },
  settings: { active: 'settings', inactive: 'settings-outline' },
};

/**
 * 5-slot Bottom Tab Bar matching docs/DESIGN.md Section 6.8 & Section 8:
 * Home, History, raised center gold [+] button, Budgets, Settings.
 * Active tabs render filled icons; inactive tabs render outline icons.
 */
export function BottomTabBar({
  activeTab,
  onSelectTab,
  onPressAdd,
}: BottomTabBarProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.line,
          paddingBottom: bottomPadding,
          height: theme.spacing.tabBarHeight + bottomPadding,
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
                onPress={onPressAdd ?? (() => onSelectTab('add-expense'))}
                style={({ pressed }) => [
                  styles.fab,
                  theme.shadows.fab,
                  {
                    backgroundColor: pressed
                      ? theme.colors.primaryPressed
                      : theme.colors.primary,
                    borderColor: theme.colors.card,
                    borderRadius: theme.radius.pill,
                    transform: [{ scale: pressed ? 0.94 : 1 }],
                  },
                ]}
              >
                <Ionicons
                  name="add"
                  size={28}
                  color={theme.colors.onPrimary}
                />
              </Pressable>
            </View>
          );
        }

        const isActive = activeTab === tab.name;
        const iconPair = TAB_ICONS[tab.name as Exclude<TabRouteName, 'add-expense'>];
        const color = isActive ? theme.colors.text : theme.colors.textMuted;

        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
            onPress={() => onSelectTab(tab.name)}
            style={({ pressed }) => [
              styles.tabItem,
              {
                opacity: pressed ? 0.72 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
          >
            <View style={styles.iconBox}>
              <Ionicons
                name={isActive ? iconPair.active : iconPair.inactive}
                size={22}
                color={color}
              />
            </View>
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
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconBox: {
    width: 26,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 54,
    height: 54,
    marginTop: -22,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
