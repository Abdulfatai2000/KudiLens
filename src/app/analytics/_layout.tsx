import { useTheme } from '@/hooks/useTheme';
import { Stack } from 'expo-router';

export default function AnalyticsLayout() {
  const { theme } = useTheme();
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.bg }, // fixed typo from brief: contentType -> contentStyle
        animation: 'slide_from_right',
      }}
    />
  );
}