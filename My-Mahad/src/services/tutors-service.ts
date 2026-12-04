import { supabase } from '../lib/supabase';
import { Tutor } from '../data/tutors';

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
  tutor_schedules: ScheduleRow[] | null;
}

/** Kolom yang dibaca (dipakai daftar maupun detail). */
const TUTOR_SELECT = 'id, nama, tutor_schedules(id, hari, jam_mulai, jam_selesai, kegiatan)';

/** "16:00:00" → "16.00" (sama dengan format jam di halaman lain). */
const toClock = (t: string) => t.slice(0, 5).replace(':', '.');

function mapTutor(t: TutorRow): Tutor {
  return {
    id: t.id,
    nama: t.nama,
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
  };
}

/** Semua tutor aktif beserta jadwalnya (satu request). RLS: semua user yang login boleh membaca. */
export async function fetchTutors(): Promise<Tutor[]> {
  const { data, error } = await supabase
    .from('tutors')
    .select(TUTOR_SELECT)
    .eq('aktif', true)
    .order('nama', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as TutorRow[]).map(mapTutor);
}

/** Satu tutor aktif beserta jadwalnya. `null` jika tidak ada / sudah nonaktif. */
export async function fetchTutorById(id: string): Promise<Tutor | null> {
  const { data, error } = await supabase
    .from('tutors')
    .select(TUTOR_SELECT)
    .eq('id', id)
    .eq('aktif', true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapTutor(data as unknown as TutorRow) : null;
}