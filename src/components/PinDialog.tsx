import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n'
import type { SignInProblem } from '../cloud/types'
import { hashPin } from '../pin'
import { Switch } from './controls'

interface Props {
  onUnlock: (remember: boolean) => void
  onClose: () => void
  /** Present when Google sign-in is set up for this site. */
  onGoogle?: () => Promise<SignInProblem | null>
}

const PROBLEM = { 'popup-closed': 'signInClosed', 'unauthorized-domain': 'signInDomain', network: 'signInNetwork', other: 'signInOther' } as const

/** Google's "G", in its own colours (as Google asks sign-in buttons to show it). */
function GoogleG() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export function PinDialog({ onUnlock, onClose, onGoogle }: Props) {
  const { t } = useI18n()
  const [pin, setPin] = useState('')
  const [remember, setRemember] = useState(true)
  const [wrong, setWrong] = useState(0)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<SignInProblem | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const google = async () => {
    if (!onGoogle) return
    setBusy(true)
    setProblem(null)
    const p = await onGoogle()
    setBusy(false)
    setProblem(p)
  }

  useEffect(() => {
    // With Google sign-in on offer, don't pop the phone keyboard up for the password straight away.
    if (!onGoogle) inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onGoogle])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (hashPin(pin) === __TEACHER_PIN_HASH__) onUnlock(remember)
    else {
      setWrong((n) => n + 1)
      setPin('')
      inputRef.current?.focus()
    }
  }

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="pin" role="dialog" aria-modal="true" aria-labelledby="pin-title" onSubmit={submit}>
        <svg className="pin__icon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
        </svg>
        <h2 id="pin-title" className="chalk-title chalk-title--md">
          {t('pinTitle')}
        </h2>
        {onGoogle && (
          <>
            <p className="muted">{t('signInWhy')}</p>
            <button type="button" className="gbtn" onClick={() => void google()} disabled={busy}>
              <GoogleG />
              <span>{busy ? t('signingIn') : t('signInGoogle')}</span>
            </button>
            {problem && (
              <span className="pin__error" role="alert">
                {t(PROBLEM[problem])}
              </span>
            )}
            <div className="pin__or">
              <span>{t('orPassword')}</span>
            </div>
          </>
        )}
        <p className="muted">{t('pinBody')}</p>
        <label htmlFor="pin-input" className="sr-only">
          {t('pinLabel')}
        </label>
        <input
          id="pin-input"
          ref={inputRef}
          key={wrong}
          className={`chalk-input pin__input${wrong ? ' pin__input--wrong' : ''}`}
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder={t('pinLabel')}
          autoComplete="current-password"
        />
        {wrong > 0 && (
          <span className="pin__error" role="alert">
            {t('pinWrong')}
          </span>
        )}
        <Switch checked={remember} onChange={setRemember}>
          {t('pinRemember')}
        </Switch>
        <div className="row pin__actions">
          <button type="button" className="btn btn--link btn--small" onClick={onClose}>
            {t('cancel')}
          </button>
          <button type="submit" className="btn btn--solid btn--small" disabled={!pin.trim()}>
            {t('pinUnlock')}
          </button>
        </div>
      </form>
    </div>
  )
}
