import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Colors } from '../../styles/colors';
import { Role, useAuth } from '../../context/AuthContext';

interface RequireAuthProps {
  /** Peran yang boleh membuka halaman ini. */
  role: Role;
  children: React.ReactNode;
}

/**
 * Penjaga rute. Menunggu pemulihan sesi (agar tidak salah menendang user ke login),
 * lalu mengarahkan ke login / lengkapi data / beranda sesuai peran.
 * CATATAN: ini hanya pengaman tampilan. Pembatasan data yang sebenarnya ada di RLS Supabase.
 */
export function RequireAuth({ role, children }: RequireAuthProps) {
  const { session, pending, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }
  if (!session) {
    return <Redirect href={pending ? '/(auth)/lengkapi-data' : '/(auth)/login'} />;
  }
  // Peran tidak cocok → "/" memilih tujuan yang benar (dashboard admin / beranda mahasiswa).
  if (session.role !== role) return <Redirect href="/" />;

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface },
});
