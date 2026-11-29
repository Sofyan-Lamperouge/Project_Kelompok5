/** Bentuk data Info Tutor yang dipakai UI (dipetakan dari tabel `tutors` + `tutor_schedules`). */

export interface TutorSchedule {
  id: string;
  /** 1–7 (lihat HARI_LABEL). */
  hari: number;
  /** "16.00" */
  mulai: string;
  /** "17.30" */
  selesai: string;
  kegiatan: string | null;
}

export interface Tutor {
  id: string;
  nama: string;
  /** Terurut menurut hari, lalu jam mulai. */
  jadwal: TutorSchedule[];
}

/**
 * Arti kolom tutor_schedules.hari (CHECK 1–7). Diasumsikan format ISO: 1 = Senin ... 7 = Ahad.
 * Jika admin mengisi dengan urutan lain (mis. 1 = Ahad), cukup ubah tabel ini dan todayIso() di bawah.
 */
export const HARI_LABEL: Record<number, string> = {
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  7: 'Ahad',
};

/** Hari ini dalam penomoran HARI_LABEL (JavaScript: Ahad = 0 → 7). */
export function todayIso(now = new Date()): number {
  const d = now.getDay();
  return d === 0 ? 7 : d;
}
