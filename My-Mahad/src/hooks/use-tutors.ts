import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Tutor, TutorSchedule, todayIso } from '../data/tutors';
import { fetchTutors } from '../services/tutors-service';

export interface TodayItem extends TutorSchedule {
  tutor: string;
}

export function useTutors() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cegah setState setelah layar ditutup.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'refresh') setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await fetchTutors();
      if (mounted.current) setTutors(data);
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : 'Gagal memuat data tutor.');
    } finally {
      if (mounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void load('initial');
  }, [load]);

  const today = todayIso();

  /** Kegiatan hari ini dari semua tutor, urut jam mulai. */
  const todayItems = useMemo<TodayItem[]>(
    () =>
      tutors
        .flatMap((t) => t.jadwal.filter((j) => j.hari === today).map((j) => ({ ...j, tutor: t.nama })))
        .sort((a, b) => a.mulai.localeCompare(b.mulai)),
    [tutors, today],
  );

  return {
    tutors,
    today,
    todayItems,
    loading,
    refreshing,
    error,
    reload: () => load('initial'),
    refresh: () => load('refresh'),
  };
}
