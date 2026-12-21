import { useEffect, useRef, useState } from 'react'
import type { CloudUser } from '../cloud/types'
import type { SyncStatus } from '../cloud/useTeacherData'
import { useI18n } from '../i18n'

const STATUS_KEY = {
  loading: 'syncLoading',
  saved: 'syncSaved',
  saving: 'syncSaving',
  offline: 'syncOffline',
  error: 'syncError',
  'too-big': 'syncTooBig',
} as const

export function Avatar({ user, size = 26 }: { user: CloudUser; size?: number }) {
  const [broken, setBroken] = useState(false)
  if (user.photo && !broken)
    return <img className="avatar" src={user.photo} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  return (
    <span className="avatar avatar--letter" style={{ width: size, height: size, fontSize: size * 0.55 }} aria-hidden="true">
      {(user.name.trim()[0] ?? '?').toUpperCase()}
    </span>
  )
}

interface Props {
  user: CloudUser
  status: SyncStatus
  onImport: () => void
  onSignOut: () => void
}

/** The signed-in teacher's chip in the tab bar: save status, moving local data, signing out. */
export function AccountMenu({ user, status, onImport, onSignOut }: Props) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, right: 0 })
  const btn = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node
      if (!menu.current?.contains(n) && !btn.current?.contains(n)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onResize = () => setOpen(false)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const toggle = () => {
    // The tab bar scrolls sideways, so the menu is placed on the page rather than inside it.
    const r = btn.current?.getBoundingClientRect()
    if (r) setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) })
    setOpen((o) => !o)
  }

  const first = user.name.trim().split(/\s+/).pop() ?? user.name
  const dot = status === 'saved' ? 'ok' : status === 'error' || status === 'too-big' ? 'bad' : 'busy'

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="tab tab--tool acct"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        title={`${user.email} · ${t(STATUS_KEY[status])}`}
      >
        <Avatar user={user} />
        <span className="tab__label">{first}</span>
        <span className={`acct__dot acct__dot--${dot}`} aria-label={t(STATUS_KEY[status])} />
      </button>
      {open && (
        <div ref={menu} className="acct-menu" role="menu" style={{ top: pos.top, right: pos.right }}>
          <div className="acct-menu__who">
            <Avatar user={user} size={40} />
            <div>
              <b>{user.name}</b>
              <span>{user.email}</span>
            </div>
          </div>
          <p className={`acct-menu__status acct-menu__status--${dot}`} role="status">
            {t(STATUS_KEY[status])}
          </p>
          <button
            type="button"
            role="menuitem"
            className="btn btn--small"
            onClick={() => {
              setOpen(false)
              onImport()
            }}
          >
            {t('importOpen')}
          </button>
          <button
            type="button"
            role="menuitem"
            className="btn btn--small btn--link"
            onClick={() => {
              setOpen(false)
              onSignOut()
            }}
          >
            {t('signOut')}
          </button>
        </div>
      )}
    </>
  )
}
