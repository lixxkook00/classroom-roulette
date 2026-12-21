// Stand-in for Firebase in test builds (VITE_FAKE_CLOUD=1): the "server" is a localStorage key,
// shared by every tab like a real account would be. Never part of the real site's bundle.
import type { CloudBackend, CloudDoc, CloudUser } from './types'

const DB = 'fake-cloud:db'
const USER = 'fake-cloud:user'
/** Tests put a user here to choose who "signs in"; defaults to a sample teacher. */
const NEXT = 'fake-cloud:next-user'
/** '1' = pretend the internet is down: saves wait, like Firestore's offline queue. */
const OFFLINE = 'fake-cloud:offline'

type Db = Record<string, CloudDoc>
const readDb = (): Db => JSON.parse(localStorage.getItem(DB) || '{}') as Db
const readUser = (): CloudUser | null => JSON.parse(localStorage.getItem(USER) || 'null') as CloudUser | null

const userListeners = new Set<(u: CloudUser | null) => void>()
const dataListeners = new Set<() => void>()
window.addEventListener('storage', (e) => {
  if (e.key === USER) userListeners.forEach((cb) => cb(readUser()))
  if (e.key === DB) dataListeners.forEach((cb) => cb())
})

export const fakeBackend: CloudBackend = {
  onUser(cb) {
    userListeners.add(cb)
    setTimeout(() => cb(readUser()), 30)
    return () => userListeners.delete(cb)
  },
  async signIn() {
    await new Promise((r) => setTimeout(r, 80))
    const u: CloudUser = JSON.parse(localStorage.getItem(NEXT) || 'null') ?? { uid: 'teacher-1', name: 'Lê Quang Quí', email: 'thayqui@gmail.com', photo: null }
    localStorage.setItem(USER, JSON.stringify(u))
    userListeners.forEach((cb) => cb(u))
  },
  async signOut() {
    localStorage.removeItem(USER)
    userListeners.forEach((cb) => cb(null))
  },
  watch(uid, cb) {
    const emit = () => cb({ doc: readDb()[uid] ?? { main: null, history: {} }, pending: false })
    dataListeners.add(emit)
    setTimeout(emit, 40)
    return () => dataListeners.delete(emit)
  },
  async save(uid, data) {
    while (localStorage.getItem(OFFLINE) === '1') await new Promise((r) => setTimeout(r, 200))
    await new Promise((r) => setTimeout(r, 60))
    const db = readDb()
    const cur = db[uid] ?? { main: null, history: {} }
    const history = { ...cur.history }
    for (const [cid, json] of Object.entries(data.history)) {
      if (json === null) delete history[cid]
      else history[cid] = json
    }
    db[uid] = { main: data.main, history }
    localStorage.setItem(DB, JSON.stringify(db))
    localStorage.setItem('fake-cloud:saves', String(Number(localStorage.getItem('fake-cloud:saves') || 0) + 1))
    dataListeners.forEach((cb) => cb())
  },
}
