import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { AdminTutor } from '../../data/tutors';
import { TutorInput } from '../../services/tutors-admin-service';
import { AppButton } from '../atoms/AppButton';
import { AppText } from '../atoms/AppText';
import { BottomSheet } from '../molecules/BottomSheet';
import { FormField } from '../molecules/FormField';

interface TutorFormSheetProps {
  visible: boolean;
  /** Tutor yang diedit; null = tambah tutor baru. */
  editing: AdminTutor | null;
  onClose: () => void;
  /** Mengembalikan pesan galat, atau null jika berhasil. */
  onSubmit: (values: TutorInput) => Promise<string | null>;
}

/** Form tambah / edit tutor (nama + status aktif). */
export function TutorFormSheet({ visible, editing, onClose, onSubmit }: TutorFormSheetProps) {
  const [nama, setNama] = useState('');
  const [aktif, setAktif] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Isi ulang tiap lembar dibuka.
  useEffect(() => {
    if (!visible) return;
    setNama(editing?.nama ?? '');
    setAktif(editing?.aktif ?? true);
    setError(null);
    setSaving(false);
  }, [visible, editing]);

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    const message = await onSubmit({ nama, aktif });
    setSaving(false);
    if (message) setError(message);
  };

  return (
    <BottomSheet visible={visible} title={editing ? 'Edit Tutor' : 'Tambah Tutor'} onClose={onClose}>
      <View>
        <AppText variant="label" style={styles.label}>Nama lengkap *</AppText>
        <FormField
          iconName="account-outline"
          placeholder="Masukkan nama tutor"
          value={nama}
          onChangeText={setNama}
          autoCapitalize="words"
          editable={!saving}
          returnKeyType="done"
        />
      </View>

      <View style={styles.switchRow}>
        <View style={styles.flex}>
          <AppText weight="bold">Status aktif</AppText>
          <AppText variant="caption">Tutor nonaktif tidak tampil di Info Tutor mahasiswa.</AppText>
        </View>
        <Switch
          value={aktif}
          onValueChange={setAktif}
          disabled={saving}
          trackColor={{ false: Colors.border, true: Colors.primary }}
          thumbColor={Colors.card}
          accessibilityLabel="Status aktif"
        />
      </View>

      {error ? (
        <AppText variant="caption" accessibilityLiveRegion="polite" style={styles.error}>{error}</AppText>
      ) : null}

      <AppButton label="Simpan Tutor" onPress={() => void submit()} loading={saving} fullWidth />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  label: { marginBottom: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  error: { color: Colors.danger },
});