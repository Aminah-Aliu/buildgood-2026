import { useColorScheme } from 'react-native';
import colors from '@/constants/colors';
import { useOptionalThemeMode } from '@/contexts/NoorContext';

export function useIsDark(): boolean {
  const overrideMode = useOptionalThemeMode();
  const systemScheme = useColorScheme();
  if (overrideMode !== null) {
    return overrideMode === 'dark';
  }
  return systemScheme === 'dark';
}

export function useColors() {
  const isDark = useIsDark();
  const palette = isDark ? colors.dark : colors.light;
  return { ...palette, radius: colors.radius };
}
