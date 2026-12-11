
import React from 'react';
import type { ColorValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

interface TabBarIconProps {
  active: IoniconName;
  inactive: IoniconName;
  focused: boolean;
  color: ColorValue | null;
  size: number;
}

/**
 * Ikon navigasi tab.
 * Versi solid saat aktif dan outline saat tidak aktif.
 */
export function TabBarIcon({
  active,
  inactive,
  focused,
  color,
  size,
}: TabBarIconProps) {
  const iconColor =
    typeof color === 'number' ? undefined : color ?? undefined;

  return (
    <Ionicons
      name={focused ? active : inactive}
      size={size}
      color={iconColor}
    />
  );
}
