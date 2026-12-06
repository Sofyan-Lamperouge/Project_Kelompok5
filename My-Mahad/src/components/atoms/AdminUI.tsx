import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { C } from '../../constants/kelola-tutor-theme';
import type { TutorStatus } from '../../services/kelola-tutor-service';

export function initials(nama: string) {
  return (
    nama.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join('') || '?'
  );
}

export function TutorAvatar({ nama, uri, size = 48 }: { nama: string; uri?: string | null; size?: number }) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={[box, { backgroundColor: C.grayBg }]} />;
  return (
    <View style={[box, { backgroundColor: C.successBg, alignItems: 'center', justifyContent: 'center' }]}>
      {/* Diubah menjadi warna hijau muda & teks hijau tua */}
      <Text style={{ color: C.primary, fontWeight: '800', fontSize: size / 2.5 }}>{initials(nama)}</Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: TutorStatus }) {
  const aktif = status === 'aktif';
  return (
    <View style={[s.badge, { backgroundColor: aktif ? C.successBg : C.grayBg }]}>
      <Text style={{ color: aktif ? C.success : C.muted, fontSize: 12, fontWeight: '700' }}>
        {aktif ? 'Aktif' : 'Nonaktif'}
      </Text>
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.primary, borderColor: C.primary }]}>
      <Text style={{ color: active ? '#fff' : C.text, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = variant === 'primary' ? C.primary : variant === 'danger' ? C.danger : 'transparent';
  const fg = variant === 'outline' ? C.text : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        s.btn,
        { backgroundColor: bg, borderColor: variant === 'outline' ? C.border : bg, opacity: disabled || loading ? 0.6 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={{ color: fg, fontWeight: '700' }}>{title}</Text>}
    </Pressable>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={s.errorBox}>
      <Text style={{ color: C.danger, textAlign: 'center', marginBottom: 10 }}>Gagal memuat data: {message}</Text>
      <Button title="Coba lagi" variant="outline" onPress={onRetry} />
    </View>
  );
}

const s = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  btn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 8, // Sudut sedikit lebih kotak/tegas
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: { margin: 16, padding: 16, borderRadius: 10, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
});