import { Tabs, router } from 'expo-router';
import React from 'react';

import { BottomTabBar } from '@/components/navigation/BottomTabBar';
import type { TabRouteName } from '@/types';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <BottomTabBar
          activeTab={(state.routes[state.index]?.name ?? 'index') as TabRouteName}
          onSelectTab={(tab) => {
            const target = state.routes.find((route) => route.name === tab);
            if (target) {
              navigateToTab(target.key);
            }
          }}
          onPressAdd={() => router.push('/(tabs)/add-expense')}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="add-expense" />
      <Tabs.Screen name="budgets" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
