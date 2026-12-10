import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '@/context/ThemeProvider';
import { AppProvider } from '@/context/AppProvider';
import { useTheme } from '@/hooks/useTheme';
function Shell() { const { theme, isDark } = useTheme(); return <><StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={theme.colors.bg} /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg }, animation: 'slide_from_right' }}><Stack.Screen name="index" /><Stack.Screen name="(onboarding)" /><Stack.Screen name="(tabs)" /><Stack.Screen name="analytics" /><Stack.Screen name="categories" /></Stack></>; }
export default function RootLayout() { return <ThemeProvider initialMode="light"><AppProvider><Shell /></AppProvider></ThemeProvider>; }
