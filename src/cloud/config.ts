// Firebase settings come from environment variables (Vercel → Settings → Environment Variables,
// or a local .env file). Without them the app keeps everything in this browser, as before.

const env = import.meta.env

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
}

/** Test builds swap Firebase for an in-browser stand-in (never set this on the real site). */
export const fakeCloud = env.VITE_FAKE_CLOUD === '1'

export const cloudConfigured = fakeCloud || !!(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId)

/**
 * Set while a teacher is signed in on this device, so Firebase is only downloaded where it's
 * needed — students' phones never load it.
 */
export const SIGNED_IN_HINT = 'element-roulette:cloud-user'

export function hasSignInHint(): boolean {
  try {
    return !!localStorage.getItem(SIGNED_IN_HINT)
  } catch {
    return false
  }
}

export function setSignInHint(uid: string | null) {
  try {
    if (uid) localStorage.setItem(SIGNED_IN_HINT, uid)
    else localStorage.removeItem(SIGNED_IN_HINT)
  } catch {
    /* ignore */
  }
}
