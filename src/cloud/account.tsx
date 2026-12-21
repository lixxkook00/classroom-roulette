import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AccountCtx, type Account, type AccountStatus } from './accountContext'
import { loadBackend } from './backend'
import { cloudConfigured, hasSignInHint, setSignInHint } from './config'
import type { CloudBackend, CloudUser, SignInProblem } from './types'

function problemOf(e: unknown): SignInProblem {
  const code = String((e as { code?: string })?.code ?? '')
  if (code.includes('popup-closed') || code.includes('cancelled-popup') || code.includes('user-cancelled')) return 'popup-closed'
  if (code.includes('unauthorized-domain')) return 'unauthorized-domain'
  if (code.includes('network')) return 'network'
  return 'other'
}

export function AccountProvider({ children }: { children: ReactNode }) {
  // Only devices where a teacher signed in before load the sign-in code at start-up.
  const [wanted, setWanted] = useState(() => cloudConfigured && hasSignInHint())
  const [backend, setBackend] = useState<CloudBackend | null>(null)
  const [user, setUser] = useState<CloudUser | null>(null)
  const [known, setKnown] = useState(false)

  useEffect(() => {
    if (!wanted) return
    let stop: (() => void) | null = null
    let live = true
    void loadBackend()?.then((b) => {
      if (!live) return
      setBackend(b)
      stop = b.onUser((u) => {
        setUser(u)
        setKnown(true)
        setSignInHint(u?.uid ?? null)
      })
    })
    return () => {
      live = false
      stop?.()
    }
  }, [wanted])

  const signIn = useCallback(async (): Promise<SignInProblem | null> => {
    const loading = loadBackend()
    if (!loading) return 'other'
    // Remembered before leaving for Google's page, in case the browser does a full redirect.
    setSignInHint('pending')
    setWanted(true)
    try {
      const b = await loading
      await b.signIn()
      return null
    } catch (e) {
      return problemOf(e)
    }
  }, [])

  const signOut = useCallback(async () => {
    setSignInHint(null)
    // Leave nothing of the account behind on a shared computer.
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('element-roulette:pending:')) localStorage.removeItem(k)
    } catch {
      /* ignore */
    }
    const loading = loadBackend()
    if (loading) await (await loading).signOut()
  }, [])

  const status: AccountStatus = !cloudConfigured ? 'off' : user ? 'in' : wanted && !known ? 'checking' : 'out'
  const value = useMemo<Account>(() => ({ status, user, backend, signIn, signOut }), [status, user, backend, signIn, signOut])
  return <AccountCtx.Provider value={value}>{children}</AccountCtx.Provider>
}
