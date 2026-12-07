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

/** Singkatan hari untuk chip filter (urutan sama dengan HARI_LABEL). */
export const HARI_SHORT: Record<number, string> = {
  1: 'Sen',
  2: 'Sel',
  3: 'Rab',
  4: 'Kam',
  5: 'Jum',
  6: 'Sab',
  7: 'Ahd',
};

/** Nomor hari 1–7, dipakai untuk membuat pilihan hari. */
export const HARI_NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const;

/** Tutor versi admin: ikut memuat tutor nonaktif. */
export interface AdminTutor extends Tutor {
  aktif: boolean;
}

/** Satu jadwal beserta tutor pemiliknya (untuk daftar jadwal di halaman admin). */
export interface AdminScheduleItem extends TutorSchedule {
  tutorId: string;
  tutorNama: string;
}

/**
 * Ubah ketikan jam menjadi "HH:MM" (format kolom `time` di database).
 * Menerima "16.00", "16:00", "6.30". Mengembalikan null jika bukan jam yang valid.
 */
export function parseClock(input: string): string | null {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(input.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

/** "16:00" → "16.00" (tampilan di aplikasi). */
export const clockToDisplay = (hhmm: string) => hhmm.replace(':', '.');