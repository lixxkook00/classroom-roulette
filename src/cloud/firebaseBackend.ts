// Google sign-in (Firebase Authentication) + saving to Cloud Firestore.
// Each teacher's data lives at teachers/{uid}, with one history/{classId} document per class;
// the security rules (firestore.rules) only let a signed-in teacher read and write their own.
import { initializeApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  initializeAuth,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
} from 'firebase/auth'
import {
  clearIndexedDbPersistence,
  collection,
  doc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  serverTimestamp,
  terminate,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import { firebaseConfig } from './config'
import type { CloudBackend, CloudDoc } from './types'

const app = initializeApp(firebaseConfig)
const auth = initializeAuth(app, { persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver })

let db: Firestore | null = null
function getDb(): Firestore {
  // The cache keeps the teacher's data on this device, so the app opens instantly and keeps
  // working (and saving) without internet; changes upload when the connection is back.
  db ??= initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
  return db
}

export const firebaseBackend: CloudBackend = {
  onUser(cb) {
    return onAuthStateChanged(auth, (u) =>
      cb(u ? { uid: u.uid, name: u.displayName || u.email || 'Teacher', email: u.email || '', photo: u.photoURL } : null),
    )
  },

  async signIn() {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    try {
      await signInWithPopup(auth, provider)
    } catch (e) {
      // Some phones and in-app browsers block pop-ups: go to Google's page and come back instead.
      const code = (e as { code?: string }).code
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') await signInWithRedirect(auth, provider)
      else throw e
    }
  },

  async signOut() {
    await fbSignOut(auth)
    // Wipe the offline copy too, so the next person on a shared computer can't see it.
    if (db) {
      const old = db
      db = null
      await terminate(old)
      await clearIndexedDbPersistence(old).catch(() => undefined)
    }
  },

  watch(uid, cb, onError) {
    const d = getDb()
    let main: { value: string | null; exists: boolean } | null = null
    let history: Record<string, string> | null = null
    let pendingMain = false
    let pendingHistory = false
    // The offline cache answers first, but on a new device it's empty, which would look like a
    // brand-new account (and saving that would wipe the real one). So wait for the server, unless
    // it can't be reached: then a cached copy is used after a few seconds.
    let serverMain = false
    let serverHistory = false
    let useCache = typeof navigator !== 'undefined' && !navigator.onLine
    const emit = () => {
      if (!main || !history) return
      const fromServer = serverMain && serverHistory
      if (!fromServer && !(useCache && main.exists)) return
      const out: CloudDoc = { main: main.value, history }
      cb({ doc: out, pending: pendingMain || pendingHistory })
    }
    const timer = setTimeout(() => {
      useCache = true
      emit()
    }, 4000)
    const stopMain = onSnapshot(
      doc(d, 'teachers', uid),
      { includeMetadataChanges: true },
      (s) => {
        const json = s.get('json')
        main = { value: typeof json === 'string' ? json : null, exists: s.exists() }
        pendingMain = s.metadata.hasPendingWrites
        if (!s.metadata.fromCache) serverMain = true
        emit()
      },
      onError,
    )
    const stopHistory = onSnapshot(
      collection(d, 'teachers', uid, 'history'),
      { includeMetadataChanges: true },
      (s) => {
        const h: Record<string, string> = {}
        s.forEach((x) => {
          const json = x.get('json')
          if (typeof json === 'string') h[x.id] = json
        })
        history = h
        pendingHistory = s.metadata.hasPendingWrites
        if (!s.metadata.fromCache) serverHistory = true
        emit()
      },
      onError,
    )
    return () => {
      clearTimeout(timer)
      stopMain()
      stopHistory()
    }
  },

  async save(uid, data) {
    const d = getDb()
    const batch = writeBatch(d)
    batch.set(doc(d, 'teachers', uid), {
      json: data.main,
      name: data.summary.name,
      email: data.summary.email,
      classes: data.summary.classes,
      updatedAt: serverTimestamp(),
    })
    for (const [cid, json] of Object.entries(data.history)) {
      const ref = doc(d, 'teachers', uid, 'history', cid)
      if (json === null) batch.delete(ref)
      else batch.set(ref, { json, updatedAt: serverTimestamp() })
    }
    await batch.commit()
  },
}
