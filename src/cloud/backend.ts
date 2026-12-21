import { cloudConfigured } from './config'
import type { CloudBackend } from './types'

let loading: Promise<CloudBackend> | null = null

/** Downloads the sign-in code the first time it's needed. */
export function loadBackend(): Promise<CloudBackend> | null {
  if (!cloudConfigured) return null
  // Written out here (not via config.ts) so the build drops whichever one isn't used.
  loading ??= import.meta.env.VITE_FAKE_CLOUD === '1'
    ? import('./fakeBackend').then((m) => m.fakeBackend)
    : import('./firebaseBackend').then((m) => m.firebaseBackend)
  return loading
}
