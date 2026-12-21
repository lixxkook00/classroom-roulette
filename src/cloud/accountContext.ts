import { createContext, useContext } from 'react'
import type { CloudBackend, CloudUser, SignInProblem } from './types'

export type AccountStatus =
  /** No Firebase keys: everything stays in this browser. */
  | 'off'
  /** Not signed in (the sign-in code isn't even downloaded yet). */
  | 'out'
  /** Finding out whether the teacher who signed in here last time still is. */
  | 'checking'
  | 'in'

export interface Account {
  status: AccountStatus
  user: CloudUser | null
  backend: CloudBackend | null
  signIn: () => Promise<SignInProblem | null>
  signOut: () => Promise<void>
}

export const AccountCtx = createContext<Account | null>(null)

export function useAccount(): Account {
  const a = useContext(AccountCtx)
  if (!a) throw new Error('useAccount outside AccountProvider')
  return a
}
