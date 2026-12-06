import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // Tambahan untuk ikon
import { C } from '../../constants/kelola-tutor-theme';
import type { TutorListItem } from '../../services/kelola-tutor-service';
import { StatusBadge, TutorAvatar } from '../atoms/AdminUI';

interface Props {
  item: TutorListItem;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AdminTutorCard({ item, onPress, onEdit, onDelete }: Props) {
  return (
    <Pressable onPress={onPress} style={s.card}>
      <View style={s.row}>
        <TutorAvatar nama={item.nama} uri={item.foto_url} size={52} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.name} numberOfLines={1}>{item.nama}</Text>
          <Text style={s.sub} numberOfLines={1}>{item.email}</Text>
          <Text style={s.sub} numberOfLines={1}>{item.no_hp ?? '-'}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View style={s.meta}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="school-outline" size={14} color={C.primary} style={{ marginRight: 4 }} />
          <Text style={s.metaText} numberOfLines={1}>{item.spesialisasi ?? '-'}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="calendar-outline" size={14} color={C.primary} style={{ marginRight: 4 }} />
          <Text style={s.metaText}>{item.jumlah_jadwal} jadwal</Text>
        </View>
      </View>

      <View style={s.actions}>
        <Pressable onPress={onPress} hitSlop={8}><Text style={[s.action, { color: C.primary }]}>Detail</Text></Pressable>
        <Pressable onPress={onEdit} hitSlop={8}><Text style={[s.action, { color: C.text }]}>Edit</Text></Pressable>
        <Pressable onPress={onDelete} hitSlop={8}><Text style={[s.action, { color: C.danger }]}>Hapus</Text></Pressable>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { 
    backgroundColor: C.card, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: C.border, 
    padding: 16, 
    marginBottom: 12,
    // Shadow agar melayang seperti di dashboard
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: C.text },
  sub: { fontSize: 13, color: C.muted, marginTop: 2 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.bg },
  metaText: { fontSize: 13, color: C.text, flexShrink: 1 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  action: { fontSize: 14, fontWeight: '700' },
});