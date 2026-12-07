import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { AdminScheduleItem, AdminTutor, HARI_LABEL, HARI_NUMBERS } from '../../data/tutors';
import { ScheduleFormValues } from '../../hooks/use-kelola-tutor';
import { AppButton } from '../atoms/AppButton';
import { AppInput } from '../atoms/AppInput';
import { AppText } from '../atoms/AppText';
import { BottomSheet } from '../molecules/BottomSheet';
import { ChoiceChips } from '../molecules/ChoiceChips';
import { FormField } from '../molecules/FormField';

interface ScheduleFormSheetProps {
  visible: boolean;
  tutors: readonly AdminTutor[];
  /** Jadwal yang diedit; null = tambah baru. */
  editing: AdminScheduleItem | null;
  /** Nilai awal untuk jadwal baru (tutor & hari dari filter yang sedang aktif). */
  defaultTutorId: string | null;
  defaultHari: number;
  onClose: () => void;
  /** Mengembalikan pesan galat, atau null jika berhasil. */
  onSubmit: (values: ScheduleFormValues) => Promise<string | null>;
}

/** Form tambah / edit jadwal: tutor, kegiatan, hari, jam mulai & selesai. */
export function ScheduleFormSheet({
  visible,
  tutors,
  editing,
  defaultTutorId,
  defaultHari,
  onClose,
  onSubmit,
}: ScheduleFormSheetProps) {
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [kegiatan, setKegiatan] = useState('');
  const [hari, setHari] = useState<number>(defaultHari);
  const [mulai, setMulai] = useState('');
  const [selesai, setSelesai] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setTutorId(editing?.tutorId ?? defaultTutorId ?? null);
    setKegiatan(editing?.kegiatan ?? '');
    setHari(editing?.hari ?? defaultHari);
    setMulai(editing?.mulai ?? '');
    setSelesai(editing?.selesai ?? '');
    setError(null);
    setSaving(false);
  }, [visible, editing, defaultTutorId, defaultHari]);

  // Hanya tutor aktif yang bisa dipilih (kecuali tutor milik jadwal yang sedang diedit).
  const tutorOptions = useMemo(
    () => tutors.filter((t) => t.aktif || t.id === editing?.tutorId).map((t) => ({ key: t.id, label: t.nama })),
    [tutors, editing],
  );

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    const message = await onSubmit({ tutorId, kegiatan, hari, mulai, selesai });
    setSaving(false);
    if (message) setError(message);
  };

  return (
    <BottomSheet visible={visible} title={editing ? 'Edit Jadwal' : 'Tambah Jadwal'} onClose={onClose}>
      <View style={styles.group}>
        <AppText variant="label">Pilih tutor *</AppText>
        {tutorOptions.length === 0 ? (
          <AppText variant="caption">Belum ada tutor aktif. Tambahkan tutor terlebih dahulu.</AppText>
        ) : (
          <ChoiceChips options={tutorOptions} value={tutorId} onChange={setTutorId} />
        )}
      </View>

      <View>
        <AppText variant="label" style={styles.label}>Nama kegiatan *</AppText>
        <FormField
          iconName="clipboard-text-outline"
          placeholder="Contoh: Kajian Fiqih"
          value={kegiatan}
          onChangeText={setKegiatan}
          autoCapitalize="words"
          editable={!saving}
        />
      </View>

      <View style={styles.group}>
        <AppText variant="label">Hari *</AppText>
        <ChoiceChips
          options={HARI_NUMBERS.map((n) => ({ key: n as number, label: HARI_LABEL[n] }))}
          value={hari}
          onChange={setHari}
        />
      </View>

      <View style={styles.timeRow}>
        <View style={styles.flex}>
          <AppText variant="label" style={styles.label}>Jam mulai *</AppText>
          <AppInput
            iconName="clock-outline"
            placeholder="16.00"
            value={mulai}
            onChangeText={setMulai}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            editable={!saving}
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" style={styles.label}>Jam selesai *</AppText>
          <AppInput
            iconName="clock-outline"
            placeholder="17.00"
            value={selesai}
            onChangeText={setSelesai}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            editable={!saving}
          />
        </View>
      </View>

      {error ? (
        <AppText variant="caption" accessibilityLiveRegion="polite" style={styles.error}>{error}</AppText>
      ) : null}

      <AppButton label="Simpan Jadwal" onPress={() => void submit()} loading={saving} fullWidth />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: 8 },
  label: { marginBottom: 8 },
  timeRow: { flexDirection: 'row', gap: 12 },
  error: { color: Colors.danger },
});