import { supabase } from '../lib/supabase';
import { AdminTutor } from '../data/tutors';

interface ScheduleRow {
  id: string;
  hari: number;
  jam_mulai: string; // "16:00:00"
  jam_selesai: string;
  kegiatan: string | null;
}

interface TutorRow {
  id: string;
  nama: string;
  aktif: boolean;
  tutor_schedules: ScheduleRow[] | null;
}

const toClock = (t: string) => t.slice(0, 5).replace(':', '.');

/**
 * RLS yang menolak insert/update/delete TIDAK mengembalikan error, hanya 0 baris terdampak
 * (pola yang sama dengan updateRoomStatus di rooms-service).
 */
function assertAffected(rows: unknown[] | null) {
  if (!rows || rows.length === 0) throw new Error('Perubahan ditolak atau data tidak ditemukan.');
}

/** SEMUA tutor (aktif & nonaktif) beserta jadwalnya. RLS: hanya admin yang boleh melihat tutor nonaktif. */
export async function fetchAllTutors(): Promise<AdminTutor[]> {
  const { data, error } = await supabase
    .from('tutors')
    .select('id, nama, aktif, tutor_schedules(id, hari, jam_mulai, jam_selesai, kegiatan)')
    .order('nama', { ascending: true });
  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as TutorRow[]).map((t) => ({
    id: t.id,
    nama: t.nama,
    aktif: t.aktif,
    jadwal: (t.tutor_schedules ?? [])
      .slice()
      .sort((a, b) => a.hari - b.hari || a.jam_mulai.localeCompare(b.jam_mulai))
      .map((s) => ({
        id: s.id,
        hari: s.hari,
        mulai: toClock(s.jam_mulai),
        selesai: toClock(s.jam_selesai),
        kegiatan: s.kegiatan,
      })),
  }));
}

export interface TutorInput {
  nama: string;
  aktif: boolean;
}

export async function createTutor(input: TutorInput): Promise<void> {
  const { data, error } = await supabase.from('tutors').insert({ nama: input.nama, aktif: input.aktif }).select('id');
  if (error) throw new Error(error.message);
  assertAffected(data);
}

export async function updateTutor(id: string, input: TutorInput): Promise<void> {
  const { data, error } = await supabase
    .from('tutors')
    .update({ nama: input.nama, aktif: input.aktif })
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  assertAffected(data);
}

export interface ScheduleInput {
  tutorId: string;
  kegiatan: string;
  hari: number;
  /** "HH:MM" */
  mulai: string;
  /** "HH:MM" */
  selesai: string;
}

const toRow = (s: ScheduleInput) => ({
  tutor_id: s.tutorId,
  kegiatan: s.kegiatan,
  hari: s.hari,
  jam_mulai: s.mulai,
  jam_selesai: s.selesai,
});

export async function createSchedule(input: ScheduleInput): Promise<void> {
  const { data, error } = await supabase.from('tutor_schedules').insert(toRow(input)).select('id');
  if (error) throw new Error(error.message);
  assertAffected(data);
}

export async function updateSchedule(id: string, input: ScheduleInput): Promise<void> {
  const { data, error } = await supabase.from('tutor_schedules').update(toRow(input)).eq('id', id).select('id');
  if (error) throw new Error(error.message);
  assertAffected(data);
}

export async function deleteSchedule(id: string): Promise<void> {
  const { data, error } = await supabase.from('tutor_schedules').delete().eq('id', id).select('id');
  if (error) throw new Error(error.message);
  assertAffected(data);
}