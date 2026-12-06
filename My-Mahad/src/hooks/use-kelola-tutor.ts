import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import {
  fetchSchedules,
  fetchTutor,
  fetchTutors,
  type Tutor,
  type TutorListItem,
  type TutorSchedule,
  type TutorStatus,
} from '../services/kelola-tutor-service'
import { errMsg } from '../utils/notify'

function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

/** List tutor: search, filter status, pagination. Refetch otomatis saat layar kembali fokus. */
export function useTutorList(pageSize = 10) {
  const [search, setSearchState] = useState('')
  const [status, setStatusState] = useState<TutorStatus | 'semua'>('semua')
  const [page, setPage] = useState(1)
  const debounced = useDebounced(search)

  const [items, setItems] = useState<TutorListItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reqId = useRef(0)

  const load = useCallback(
    async (refresh = false) => {
      const id = ++reqId.current
      refresh ? setRefreshing(true) : setLoading(true)
      setError(null)
      try {
        const r = await fetchTutors({ search: debounced, status, page, pageSize })
        if (id !== reqId.current) return
        const lastPage = Math.max(1, Math.ceil(r.total / pageSize))
        if (page > lastPage) return setPage(lastPage) // halaman terakhir kosong setelah hapus
        setItems(r.data)
        setTotal(r.total)
      } catch (e) {
        if (id === reqId.current) setError(errMsg(e))
      } finally {
        if (id === reqId.current) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    },
    [debounced, status, page, pageSize]
  )

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    page,
    setPage,
    search,
    setSearch: (t: string) => {
      setSearchState(t)
      setPage(1)
    },
    status,
    setStatus: (s: TutorStatus | 'semua') => {
      setStatusState(s)
      setPage(1)
    },
    loading,
    refreshing,
    error,
    reload: () => load(),
    refresh: () => load(true),
  }
}

/** Data 1 tutor. Ubah `version` untuk memaksa refetch (mis. setelah edit). */
export function useTutorDetailData(id: string | null, version = 0) {
  const [tutor, setTutor] = useState<Tutor | null>(null)
  const [loading, setLoading] = useState(!!id)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!id) {
      setTutor(null)
      return
    }
    let alive = true
    setError(null)
    fetchTutor(id)
      .then((t) => alive && setTutor(t))
      .catch((e) => alive && setError(errMsg(e)))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [id, version, tick])

  return { tutor, loading, error, reload: () => setTick((t) => t + 1) }
}

export function useTutorSchedules(tutorId: string | null) {
  const [items, setItems] = useState<TutorSchedule[]>([])
  const [loading, setLoading] = useState(!!tutorId)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!tutorId) return
    setError(null)
    try {
      setItems(await fetchSchedules(tutorId))
    } catch (e) {
      setError(errMsg(e))
    } finally {
      setLoading(false)
    }
  }, [tutorId])

  useEffect(() => {
    load()
  }, [load])

  return { items, loading, error, reload: load }
}