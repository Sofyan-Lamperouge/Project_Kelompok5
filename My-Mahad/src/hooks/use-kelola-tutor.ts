import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AdminScheduleItem, AdminTutor, parseClock, todayIso } from '../data/tutors';
import {
  ScheduleInput,
  TutorInput,
  createSchedule,
  createTutor,
  deleteSchedule,
  fetchAllTutors,
  updateSchedule,
  updateTutor,
} from '../services/tutors-admin-service';

export type TutorTab = 'tutor' | 'jadwal';

/** Isian form jadwal sebelum divalidasi (jam masih berupa ketikan). */
export interface ScheduleFormValues {
  tutorId: string | null;
  kegiatan: string;
  hari: number;
  mulai: string;
  selesai: string;
}

const errMsg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export function useKelolaTutor() {
  const [tutors, setTutors] = useState<AdminTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [tab, setTab] = useState<TutorTab>('tutor');
  const [query, setQuery] = useState('');
  const [filterTutorId, setFilterTutorId] = useState<string | null>(null); // null = semua tutor
  const [filterDay, setFilterDay] = useState<number>(todayIso());

  // Lembar form: `open` + data yang sedang diedit (null = tambah baru).
  const [tutorSheet, setTutorSheet] = useState<{ open: boolean; editing: AdminTutor | null }>({ open: false, editing: null });
  const [scheduleSheet, setScheduleSheet] = useState<{ open: boolean; editing: AdminScheduleItem | null }>({
    open: false,
    editing: null,
  });
  const [deleting, setDeleting] = useState<AdminScheduleItem | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await fetchAllTutors();
      if (mounted.current) setTutors(data);
    } catch (e) {
      if (mounted.current) setLoadError(errMsg(e, 'Gagal memuat data tutor.'));
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  // ---------- Turunan data ----------
  const stats = useMemo(() => {
    const aktif = tutors.filter((t) => t.aktif).length;
    return {
      total: tutors.length,
      aktif,
      nonaktif: tutors.length - aktif,
      jadwal: tutors.reduce((n, t) => n + t.jadwal.length, 0),
    };
  }, [tutors]);

  const filteredTutors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? tutors.filter((t) => t.nama.toLowerCase().includes(q)) : tutors;
  }, [tutors, query]);

  /** Jadwal pada hari terpilih (dan tutor terpilih), urut jam mulai. */
  const scheduleItems = useMemo<AdminScheduleItem[]>(
    () =>
      tutors
        .filter((t) => !filterTutorId || t.id === filterTutorId)
        .flatMap((t) =>
          t.jadwal.filter((j) => j.hari === filterDay).map((j) => ({ ...j, tutorId: t.id, tutorNama: t.nama })),
        )
        .sort((a, b) => a.mulai.localeCompare(b.mulai)),
    [tutors, filterTutorId, filterDay],
  );

  // ---------- Simpan ----------
  /** Mengembalikan pesan galat, atau null bila berhasil (lembar ditutup & data dimuat ulang). */
  const saveTutor = useCallback(
    async (values: TutorInput): Promise<string | null> => {
      const nama = values.nama.trim();
      if (nama.length < 3) return 'Nama tutor minimal 3 karakter.';
      try {
        if (tutorSheet.editing) await updateTutor(tutorSheet.editing.id, { nama, aktif: values.aktif });
        else await createTutor({ nama, aktif: values.aktif });
        await load();
        if (mounted.current) setTutorSheet({ open: false, editing: null });
        return null;
      } catch (e) {
        return errMsg(e, 'Gagal menyimpan tutor.');
      }
    },
    [tutorSheet.editing, load],
  );

  const saveSchedule = useCallback(
    async (values: ScheduleFormValues): Promise<string | null> => {
      const kegiatan = values.kegiatan.trim();
      const mulai = parseClock(values.mulai);
      const selesai = parseClock(values.selesai);

      if (!values.tutorId) return 'Pilih tutor terlebih dahulu.';
      if (kegiatan.length < 3) return 'Nama kegiatan minimal 3 karakter.';
      if (!mulai || !selesai) return 'Format jam tidak valid. Contoh: 16.00';
      if (mulai >= selesai) return 'Jam selesai harus lebih besar dari jam mulai.';

      const input: ScheduleInput = { tutorId: values.tutorId, kegiatan, hari: values.hari, mulai, selesai };
      try {
        if (scheduleSheet.editing) await updateSchedule(scheduleSheet.editing.id, input);
        else await createSchedule(input);
        await load();
        if (mounted.current) {
          setScheduleSheet({ open: false, editing: null });
          setFilterDay(values.hari); // langsung tampilkan hari tempat jadwal tersimpan
        }
        return null;
      } catch (e) {
        return errMsg(e, 'Gagal menyimpan jadwal.');
      }
    },
    [scheduleSheet.editing, load],
  );

  const confirmDelete = useCallback(async () => {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    setActionError(null);
    try {
      await deleteSchedule(deleting.id);
      await load();
    } catch (e) {
      if (mounted.current) setActionError(errMsg(e, 'Gagal menghapus jadwal.'));
    } finally {
      if (mounted.current) {
        setDeletingBusy(false);
        setDeleting(null);
      }
    }
  }, [deleting, deletingBusy, load]);

  return {
    tutors,
    filteredTutors,
    scheduleItems,
    stats,
    loading,
    loadError,
    actionError,
    dismissActionError: () => setActionError(null),
    reload: load,

    tab,
    setTab,
    query,
    setQuery,
    filterTutorId,
    setFilterTutorId,
    filterDay,
    setFilterDay,

    tutorSheet,
    openAddTutor: () => setTutorSheet({ open: true, editing: null }),
    openEditTutor: (t: AdminTutor) => setTutorSheet({ open: true, editing: t }),
    closeTutorSheet: () => setTutorSheet((s) => ({ ...s, open: false })),
    saveTutor,

    scheduleSheet,
    openAddSchedule: () => setScheduleSheet({ open: true, editing: null }),
    openEditSchedule: (s: AdminScheduleItem) => setScheduleSheet({ open: true, editing: s }),
    closeScheduleSheet: () => setScheduleSheet((s) => ({ ...s, open: false })),
    saveSchedule,

    deleting,
    deletingBusy,
    askDelete: setDeleting,
    cancelDelete: () => setDeleting(null),
    confirmDelete,
  };
}