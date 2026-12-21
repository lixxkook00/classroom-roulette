// What the app needs from a cloud account, whichever service provides it.

export interface CloudUser {
  uid: string
  name: string
  email: string
  photo: string | null
}

/**
 * A teacher's saved data, as text. Classes, sets, settings and running rounds/battles are one
 * JSON string ("main"); each class's battle history is its own string, so a long history
 * never pushes the main record past the size limit.
 */
export interface CloudDoc {
  main: string | null
  history: Record<string, string>
}

export interface CloudSnapshot {
  doc: CloudDoc
  /** True while some of this device's own writes haven't reached the server yet. */
  pending: boolean
}

export interface CloudSave {
  main: string
  /** Class id → its history JSON, or null to delete it. Only changed classes are listed. */
  history: Record<string, string | null>
  /** Shown in the console next to the record, to tell teachers apart. */
  summary: { name: string; email: string; classes: number }
}

export interface CloudBackend {
  /** Called now (once the saved sign-in is known) and whenever it changes. */
  onUser(cb: (user: CloudUser | null) => void): () => void
  signIn(): Promise<void>
  signOut(): Promise<void>
  /** Live updates of the teacher's data (from this device's cache first, then the server). */
  watch(uid: string, cb: (snap: CloudSnapshot) => void, onError: (e: unknown) => void): () => void
  save(uid: string, data: CloudSave): Promise<void>
}

/** Error codes worth telling the teacher about in plain words. */
export type SignInProblem = 'popup-closed' | 'unauthorized-domain' | 'network' | 'other'
