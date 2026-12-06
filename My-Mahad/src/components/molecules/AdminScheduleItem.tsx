import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { C } from '../../constants/kelola-tutor-theme'
import type { TutorSchedule } from '../../services/kelola-tutor-service'

interface Props {
  item: TutorSchedule
  onEdit: () => void
  onDelete: () => void
}

export function AdminScheduleItem({ item, onEdit, onDelete }: Props) {
  return (
    <View style={s.item}>
      <View style={{ flex: 1 }}>
        <Text style={s.hari}>
          {item.hari} · {item.jam_mulai.slice(0, 5)}–{item.jam_selesai.slice(0, 5)}
        </Text>
        <Text style={s.mapel}>{item.mata_pelajaran}</Text>
        <Text style={s.room}>Ruangan: {item.ruangan ?? '-'}</Text>
      </View>
      <View style={{ gap: 12, alignItems: 'flex-end' }}>
        <Pressable onPress={onEdit} hitSlop={8}><Text style={{ color: C.primary, fontWeight: '600' }}>Edit</Text></Pressable>
        <Pressable onPress={onDelete} hitSlop={8}><Text style={{ color: C.danger, fontWeight: '600' }}>Hapus</Text></Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  item: {
    flexDirection: 'row',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  hari: { fontSize: 14, fontWeight: '700', color: C.text },
  mapel: { fontSize: 14, color: C.text, marginTop: 2 },
  room: { fontSize: 12, color: C.muted, marginTop: 2 },
})