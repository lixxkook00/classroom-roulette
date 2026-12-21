import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react'
import { parseBackup, useLocalData, type AppData, type ClassRoom } from '../store'
import { useAccount } from './accountContext'
import { MAX_MAIN_BYTES, byteSize, emptyData, fromCloud, toCloud } from './merge'

export type SyncStatus = 'loading' | 'saved' | 'saving' | 'offline' | 'error' | 'too-big'

interface CloudState {
  uid: string
  data: AppData
  /** The account had nothing saved yet (just created). */
  fresh: boolean
}

const EMPTY = emptyData()

/**
 * Changes not yet confirmed by the server are also kept here, written straight away, so closing
 * the tab or reloading right after a change can't lose it. Cleared once saved and on sign-out.
 */
export const PENDING_PREFIX = 'element-roulette:pending:'

function readPending(uid: string): AppData | null {
  try {
    const raw = localStorage.getItem(PENDING_PREFIX + uid)
    return raw ? parseBackup(raw) : null
  } catch {
    return null
  }
}
function writePending(uid: string, data: AppData | null) {
  try {
    if (data) localStorage.setItem(PENDING_PREFIX + uid, JSON.stringify(data))
    else localStorage.removeItem(PENDING_PREFIX + uid)
  } catch {
    /* full or unavailable: the normal save still runs */
  }
}
/** Wait this long after the last change before saving, so a burst of clicks is one save. */
const SAVE_DELAY = 700

function useOnline() {
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/**
 * The teacher's classes and sets: from their account when signed in (saved automatically and kept
 * in step with their other devices), otherwise from this browser, exactly as before.
 */
export function useTeacherData() {
  const account = useAccount()
  const local = useLocalData()
  const uid = account.status === 'in' ? (account.user?.uid ?? null) : null
  const backend = account.backend
  const user = account.user
  const online = useOnline()

  const [cloud, setCloud] = useState<CloudState | null>(null)
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error' | 'too-big'>('saved')
  const [broken, setBroken] = useState(false)

  // Bookkeeping that never needs a re-render: change counters, what the server already has.
  const sync = useRef({ version: 0, saved: 0, history: {} as Record<string, string>, timer: 0 as ReturnType<typeof setTimeout> | 0 })
  const latest = useRef<CloudState | null>(null)

  useEffect(() => {
    if (!uid || !backend) return
    sync.current = { version: 0, saved: 0, history: {}, timer: 0 }
    return backend.watch(
      uid,
      (snap) => {
        const s = sync.current
        // Our own unsent changes are newer than anything the server can tell us.
        if (s.version !== s.saved || snap.pending) return
        s.history = snap.doc.history
        // Changes left unsaved last time this device closed the app: put them back and save them.
        const left = readPending(uid)
        if (left) {
          s.version += 1
          setCloud({ uid, data: left, fresh: false })
          return
        }
        if (!snap.doc.main) {
          // First sign-in: start an empty account (this device's classes are offered separately).
          s.version += 1
          setCloud((c) => (c?.uid === uid && c.data.classes.length ? c : { uid, data: emptyData(), fresh: true }))
          return
        }
        const data = fromCloud(snap.doc)
        if (!data) {
          setBroken(true)
          return
        }
        setBroken(false)
        setCloud((c) => ({ uid, data, fresh: c?.uid === uid ? c.fresh : false }))
      },
      () => setBroken(true),
    )
  }, [uid, backend])

  const flush = useCallback(async () => {
    const s = sync.current
    const state = latest.current
    if (s.timer) clearTimeout(s.timer)
    s.timer = 0
    if (!state || !backend || !user || state.uid !== user.uid || s.version === s.saved) return
    const v = s.version
    const { main, history } = toCloud(state.data)
    if (byteSize(main) > MAX_MAIN_BYTES) {
      setSaveState('too-big')
      return
    }
    const changes: Record<string, string | null> = {}
    for (const [cid, json] of Object.entries(history)) if (s.history[cid] !== json) changes[cid] = json
    for (const cid of Object.keys(s.history)) if (!(cid in history)) changes[cid] = null
    try {
      await backend.save(state.uid, { main, history: changes, summary: { name: user.name, email: user.email, classes: state.data.classes.length } })
      s.history = history
      s.saved = Math.max(s.saved, v)
      if (s.saved === s.version) {
        writePending(state.uid, null)
        setSaveState('saved')
      }
    } catch {
      setSaveState('error')
    }
  }, [backend, user])

  // Save shortly after each change (and right away if the page is being closed).
  useEffect(() => {
    latest.current = cloud
    const s = sync.current
    if (!cloud || s.version === s.saved) return
    writePending(cloud.uid, cloud.data)
    if (s.timer) clearTimeout(s.timer)
    s.timer = setTimeout(() => void flush(), SAVE_DELAY)
  }, [cloud, flush])

  useEffect(() => {
    const now = () => void flush()
    const onHide = () => document.visibilityState === 'hidden' && now()
    window.addEventListener('pagehide', now)
    window.addEventListener('online', now)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', now)
      window.removeEventListener('online', now)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [flush])

  const localSet = local.setData
  const setData = useCallback(
    (action: SetStateAction<AppData>) => {
      if (!uid) return localSet(action)
      sync.current.version += 1
      setSaveState('saving')
      setCloud((c) => (c && c.uid === uid ? { ...c, data: typeof action === 'function' ? action(c.data) : action } : c))
    },
    [uid, localSet],
  )

  const updateClass = useCallback(
    (id: string, fn: (c: ClassRoom) => ClassRoom) => setData((d) => ({ ...d, classes: d.classes.map((c) => (c.id === id ? fn(c) : c)) })),
    [setData],
  )

  const mine = cloud && uid && cloud.uid === uid ? cloud : null
  const loading = !!uid && !mine
  const status: SyncStatus = broken
    ? 'error'
    : loading
      ? 'loading'
      : saveState === 'saving' && !online
        ? 'offline'
        : saveState

  return {
    data: uid ? (mine?.data ?? EMPTY) : local.data,
    setData,
    updateClass,
    /** What's saved in this browser, offered for moving into the account. */
    localData: local.data,
    inAccount: !!uid,
    loading: loading || account.status === 'checking',
    fresh: !!mine?.fresh,
    status,
    /** Uploads any unsaved change now; true when everything is on the server (gives up after `ms`). */
    flushNow: async (ms = 5000): Promise<boolean> => {
      const s = sync.current
      if (s.version === s.saved) return true
      const done = flush().then(() => sync.current.version === sync.current.saved)
      return Promise.race([done, new Promise<boolean>((r) => setTimeout(() => r(false), ms))])
    },
  }
}

export type TeacherData = ReturnType<typeof useTeacherData>
