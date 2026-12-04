import { useCallback, useEffect, useRef, useState } from 'react';
import { Tutor, todayIso } from '../data/tutors';
import { fetchTutorById } from '../services/tutors-service';

/** Detail satu tutor + jadwal mengajarnya. `tutor` = null jika tidak ditemukan. */
export function useTutorDetail(id: string | undefined) {
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setTutor(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTutorById(id);
      if (mounted.current) setTutor(data);
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : 'Gagal memuat data tutor.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { tutor, today: todayIso(), loading, error, reload: load };
}