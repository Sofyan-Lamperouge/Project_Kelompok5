import React from 'react';
import { StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Colors } from '../../styles/colors';
import { useTabBarHeight } from '../../hooks/use-tab-bar-offset';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassView } from '../../components/atoms/GlassView';
import { TabBarIcon } from '../../components/molecules/TabBarIcon';

import { RequireAuth } from '../../components/organisms/RequireAuth';

export default function TabLayout() {
  return (
    <RequireAuth role="mahasiswa">
      <StudentTabs />
    </RequireAuth>
  );
}

function StudentTabs() {
  const height = useTabBarHeight();
  const { bottom } = useSafeAreaInsets();

  return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
          tabBarLabelStyle: { fontSize: 9, fontWeight: '700' },
          tabBarStyle: {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height,
            paddingTop: 8,
            paddingBottom: Math.max(bottom, 8),
            borderTopWidth: 0,
            backgroundColor: 'transparent',
            elevation: 0,
          },
          tabBarBackground: () => (
            <GlassView
              intensity={80}
              overlayColor="rgba(255,255,255,0.9)"
              style={[StyleSheet.absoluteFill, styles.glass]}
            />
          ),
        }}
      >
        <Tabs.Screen
          name="beranda"
          options={{
            title: 'Beranda',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon
                active="home"
                inactive="home-outline"
                focused={focused}
                color={typeof color === 'string' ? color : Colors.primary}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="reservasi"
          options={{
            title: 'Reservasi',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon
                active="calendar"
                inactive="calendar-outline"
                focused={focused}
                color={typeof color === 'string' ? color : Colors.primary}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="pengaduan"
          options={{
            title: 'Pengaduan',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon
                active="chatbubble-ellipses"
                inactive="chatbubble-ellipses-outline"
                focused={focused}
                color={typeof color === 'string' ? color : Colors.primary}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="absensi"
          options={{
            title: 'Absensi',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon
                active="qr-code"
                inactive="qr-code-outline"
                focused={focused}
                color={typeof color === 'string' ? color : Colors.primary}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon
                active="person"
                inactive="person-outline"
                focused={focused}
                color={typeof color === 'string' ? color : Colors.primary}
                size={size}
              />
            ),
          }}
        />
      </Tabs>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
});