import React, { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { C } from '../../constants/kelola-tutor-theme'
import {
  createSchedule,
  HARI,
  updateSchedule,
  type ScheduleInput,
  type TutorSchedule,
} from '../../services/kelola-tutor-service'
import { validateSchedule, type FieldErrors } from '../../utils/kelola-tutor-validation'
import { errMsg, toast } from '../../utils/notify'
import { Button, Chip } from '../atoms/AdminUI'
import { AdminFormField } from '../molecules/AdminFormField'

interface Props {
  visible: boolean
  tutorId: string
  schedule: TutorSchedule | null // null = mode tambah
  onClose: () => void
  onSaved: () => void
}

const EMPTY: ScheduleInput = { hari: 'Senin', jam_mulai: '', jam_selesai: '', mata_pelajaran: '', ruangan: '' }

// "0830" -> "08:30"
const fmtTime = (t: string) => {
  const d = t.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d
}

export function AdminScheduleFormModal({ visible, tutorId, schedule, onClose, onSaved }: Props) {
  const [v, setV] = useState<ScheduleInput>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors<ScheduleInput>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    setErrors({})
    setV(
      schedule
        ? {
            hari: schedule.hari,
            jam_mulai: schedule.jam_mulai.slice(0, 5),
            jam_selesai: schedule.jam_selesai.slice(0, 5),
            mata_pelajaran: schedule.mata_pelajaran,
            ruangan: schedule.ruangan ?? '',
          }
        : EMPTY
    )
  }, [visible, schedule])

  const set = <K extends keyof ScheduleInput>(k: K, val: ScheduleInput[K]) => setV((p) => ({ ...p, [k]: val }))

  async function submit() {
    const errs = validateSchedule(v)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    try {
      if (schedule) await updateSchedule(schedule.id, tutorId, v)
      else await createSchedule(tutorId, v)
      toast.success(schedule ? 'Jadwal diperbarui' : 'Jadwal ditambahkan')
      onSaved()
      onClose()
    } catch (e) {
      toast.error(errMsg(e)) // termasuk pesan "Jadwal bentrok ..."
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
        <View style={s.sheet}>
          <Text style={s.title}>{schedule ? 'Edit Jadwal' : 'Tambah Jadwal'}</Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={s.label}>Hari *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {HARI.map((h) => (
                  <Chip key={h} label={h} active={v.hari === h} onPress={() => set('hari', h)} />
                ))}
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <AdminFormField
                  label="Jam mulai" required placeholder="08:00" keyboardType="number-pad" maxLength={5}
                  value={v.jam_mulai} onChangeText={(t) => set('jam_mulai', fmtTime(t))} error={errors.jam_mulai}
                />
              </View>
              <View style={{ flex: 1 }}>
                <AdminFormField
                  label="Jam selesai" required placeholder="09:30" keyboardType="number-pad" maxLength={5}
                  value={v.jam_selesai} onChangeText={(t) => set('jam_selesai', fmtTime(t))} error={errors.jam_selesai}
                />
              </View>
            </View>

            <AdminFormField
              label="Mata pelajaran" required value={v.mata_pelajaran}
              onChangeText={(t) => set('mata_pelajaran', t)} error={errors.mata_pelajaran}
            />
            <AdminFormField label="Ruangan" placeholder="mis. R-101" value={v.ruangan} onChangeText={(t) => set('ruangan', t)} />
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Button title="Batal" variant="outline" onPress={onClose} disabled={saving} style={{ flex: 1 }} />
            <Button title="Simpan" onPress={submit} loading={saving} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '90%' },
  title: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: C.text, marginBottom: 6 },
})