import React, { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { C } from '../../constants/kelola-tutor-theme'
import { useTutorDetailData, useTutorSchedules } from '../../hooks/use-kelola-tutor'
import { deleteSchedule, deleteTutor, type Tutor, type TutorSchedule } from '../../services/kelola-tutor-service'
import { confirm, errMsg, toast } from '../../utils/notify'
import { Button, ErrorBox, StatusBadge, TutorAvatar } from '../atoms/AdminUI'
import { AdminScheduleItem } from '../molecules/AdminScheduleItem'
import { AdminScheduleFormModal } from './AdminScheduleFormModal'

interface Props {
  tutorId: string
  version: number // naikkan untuk refetch data tutor (setelah edit)
  onBack: () => void
  onEdit: (tutor: Tutor) => void
  onDeleted: () => void
}

export function AdminTutorDetail({ tutorId, version, onBack, onEdit, onDeleted }: Props) {
  const { tutor, loading, error, reload } = useTutorDetailData(tutorId, version)
  const sched = useTutorSchedules(tutorId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<TutorSchedule | null>(null)

  async function onDeleteTutor() {
    if (!tutor) return
    const ok = await confirm('Hapus tutor?', `"${tutor.nama}" beserta seluruh jadwalnya akan dihapus permanen.`)
    if (!ok) return
    try {
      await deleteTutor(tutor.id)
      toast.success('Tutor berhasil dihapus')
      onDeleted()
    } catch (e) {
      toast.error(errMsg(e))
    }
  }

  async function onDeleteSchedule(j: TutorSchedule) {
    const ok = await confirm(
      'Hapus jadwal?',
      `${j.hari}, ${j.jam_mulai.slice(0, 5)}–${j.jam_selesai.slice(0, 5)} · ${j.mata_pelajaran}`
    )
    if (!ok) return
    try {
      await deleteSchedule(j.id, j.tutor_id)
      toast.success('Jadwal dihapus')
      sched.reload()
    } catch (e) {
      toast.error(errMsg(e))
    }
  }

  const info: [string, string | null][] = tutor
    ? [
        ['Email', tutor.email],
        ['No. HP', tutor.no_hp],
        ['Spesialisasi', tutor.spesialisasi],
        ['Alamat', tutor.alamat],
        ['Bio', tutor.bio],
      ]
    : []

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Pressable onPress={onBack} style={s.back} hitSlop={8}>
        <Text style={{ color: C.primary, fontWeight: '600', fontSize: 15 }}>‹ Kembali ke daftar</Text>
      </Pressable>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 60 }} color={C.primary} />
      ) : error || !tutor ? (
        <ErrorBox message={error ?? 'Tutor tidak ditemukan'} onRetry={reload} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
          <View style={s.head}>
            <TutorAvatar nama={tutor.nama} uri={tutor.foto_url} size={84} />
            <Text style={s.name}>{tutor.nama}</Text>
            <StatusBadge status={tutor.status} />
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginVertical: 16 }}>
            <Button title="Edit" variant="outline" style={{ flex: 1 }} onPress={() => onEdit(tutor)} />
            <Button title="Hapus" variant="danger" style={{ flex: 1 }} onPress={onDeleteTutor} />
          </View>

          <View style={s.card}>
            {info.map(([k, val]) => (
              <View key={k} style={{ marginBottom: 10 }}>
                <Text style={s.k}>{k}</Text>
                <Text style={s.v}>{val || '-'}</Text>
              </View>
            ))}
          </View>

          <View style={s.schHeader}>
            <Text style={s.schTitle}>Jadwal Mengajar</Text>
            <Button
              title="+ Tambah Jadwal"
              style={{ minHeight: 36, paddingHorizontal: 12 }}
              onPress={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            />
          </View>

          {sched.loading && <ActivityIndicator style={{ marginVertical: 20 }} color={C.primary} />}
          {!!sched.error && <ErrorBox message={sched.error} onRetry={sched.reload} />}
          {!sched.loading && !sched.error && sched.items.length === 0 && (
            <Text style={s.empty}>Belum ada jadwal untuk tutor ini.</Text>
          )}
          {sched.items.map((j) => (
            <AdminScheduleItem
              key={j.id}
              item={j}
              onEdit={() => {
                setEditing(j)
                setModalOpen(true)
              }}
              onDelete={() => onDeleteSchedule(j)}
            />
          ))}
        </ScrollView>
      )}

      <AdminScheduleFormModal
        visible={modalOpen}
        tutorId={tutorId}
        schedule={editing}
        onClose={() => setModalOpen(false)}
        onSaved={sched.reload}
      />
    </View>
  )
}

const s = StyleSheet.create({
  back: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  head: { alignItems: 'center', gap: 8 },
  name: { fontSize: 20, fontWeight: '800', color: C.text },
  card: { backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 14, marginBottom: 20 },
  k: { fontSize: 11, color: C.muted, textTransform: 'uppercase' },
  v: { fontSize: 14, color: C.text, marginTop: 2 },
  schHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  schTitle: { fontSize: 17, fontWeight: '700', color: C.text },
  empty: { textAlign: 'center', color: C.muted, paddingVertical: 24 },
})