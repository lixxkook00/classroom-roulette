import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Section } from './components/ClassesScreen'
import { ExploreScreen } from './components/ExploreScreen'
import { GuessScreen, type SharedSet } from './components/GuessScreen'
import { AccountMenu } from './components/AccountMenu'
import { ImportLocalDialog } from './components/ImportLocalDialog'
import { PinDialog } from './components/PinDialog'
import { AccountProvider } from './cloud/account'
import { useAccount } from './cloud/accountContext'
import { hasNewLocal, mergeLocal, type Pick } from './cloud/merge'
import type { CloudUser } from './cloud/types'
import { useTeacherData, type SyncStatus } from './cloud/useTeacherData'
import { LangProvider, useI18n } from './i18n'
import { cleanElements, type QuestionSet } from './store'
import { useLandscape } from './rotate'
import { supportsViewTransitions, viewTransition } from './util'

/** Tabs, in the order they appear (also decides which way the board slides). */
const VIEWS = ['spin', 'table', 'guess', 'inorganic', 'lab', 'chem', 'physics', 'classes'] as const
type View = (typeof VIEWS)[number]

/** What students see on a device that hasn't been unlocked with the teacher password. */
const STUDENT_VIEWS: View[] = ['table', 'guess', 'inorganic', 'lab', 'chem', 'physics']

// Hash routes: refreshes keep the page and static hosting (Vercel) needs no rewrites.
// e.g. #/table, #/guess?set=1,9,17&name=Halogen, #/guess?mine=<set id>
const HASH: Record<View, string> = {
  spin: '#/',
  table: '#/table',
  guess: '#/guess',
  inorganic: '#/inorganic',
  lab: '#/lab',
  chem: '#/chem',
  physics: '#/physics',
  classes: '#/classes',
}

interface Route {
  view: View
  params: URLSearchParams
}

function readRoute(): Route {
  const [path, query = ''] = window.location.hash.split('?')
  const view = VIEWS.find((v) => v !== 'spin' && path === HASH[v]) ?? 'spin'
  return { view, params: new URLSearchParams(query) }
}

if (!supportsViewTransitions && typeof document !== 'undefined') document.documentElement.classList.add('no-vt')

/* ---------- teacher unlock, remembered per device ---------- */
const UNLOCK_KEY = 'element-roulette:teacher'
const isUnlocked = () => {
  try {
    // Stores the password hash, so changing the password locks every device again.
    return localStorage.getItem(UNLOCK_KEY) === __TEACHER_PIN_HASH__ || sessionStorage.getItem(UNLOCK_KEY) === __TEACHER_PIN_HASH__
  } catch {
    return false
  }
}
function saveUnlock(on: boolean, remember = true) {
  try {
    localStorage.removeItem(UNLOCK_KEY)
    sessionStorage.removeItem(UNLOCK_KEY)
    if (on) (remember ? localStorage : sessionStorage).setItem(UNLOCK_KEY, __TEACHER_PIN_HASH__)
  } catch {
    /* ignore */
  }
}

/* ---------- "move this device's data into the account", offered once per account ---------- */
const IMPORT_SEEN_KEY = 'element-roulette:import-seen'
/** Accounts that were already offered this device's data (space-separated ids). */
function readImportSeen(): string {
  try {
    return localStorage.getItem(IMPORT_SEEN_KEY) ?? ''
  } catch {
    return ''
  }
}
function markImportSeen(uid: string): string {
  const list = [...new Set([...readImportSeen().split(' ').filter(Boolean), uid])].join(' ')
  try {
    localStorage.setItem(IMPORT_SEEN_KEY, list)
  } catch {
    /* ignore */
  }
  return list
}

const ICONS: Record<View | 'lock' | 'key' | 'rotate' | 'cloud', ReactNode> = {
  cloud: <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8a4 4 0 0 1 0 10zM12 15V10M9.5 12.5 12 10l2.5 2.5" />,
  spin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </>
  ),
  table: (
    <>
      <rect x="3" y="4" width="5" height="5" rx="1" />
      <rect x="16" y="4" width="5" height="5" rx="1" />
      <rect x="3" y="11" width="18" height="5" rx="1" />
      <rect x="7" y="18" width="12" height="2.5" rx="1" />
    </>
  ),
  guess: (
    <>
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
      <rect x="3" y="3" width="18" height="18" rx="3" />
    </>
  ),
  inorganic: (
    <>
      <path d="M8 3h8M9.5 3v13.5a2.5 2.5 0 0 0 5 0V3" />
      <path d="M9.5 11h5" />
      <circle cx="12" cy="14.5" r=".6" />
      <circle cx="11.2" cy="17" r=".5" />
      <circle cx="18.5" cy="8" r="1.2" />
      <circle cx="20" cy="4.5" r=".8" />
    </>
  ),
  lab: (
    <>
      <path d="M9 3h6M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  chem: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  physics: (
    <>
      <path d="M12 3c2.5 3 2.5 15 0 18c-2.5-3-2.5-15 0-18z" />
      <path d="M2 9h10l10 6M2 15h10l10-6" />
    </>
  ),
  classes: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  rotate: (
    <>
      <rect x="7" y="2.5" width="10" height="17" rx="2" transform="rotate(-90 12 11)" />
      <path d="M3 17a9 9 0 0 0 9 4.5M12 21.5l-1.6-2.2M12 21.5l-2.4 1" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M11 12l9-9M17 6l3 3M15 8l2 2" />
    </>
  ),
}

const TAB_LABEL = { spin: 'tabSpin', table: 'tabTable', guess: 'tabGuess', inorganic: 'tabInorganic', lab: 'tabLab', chem: 'tabChem', physics: 'tabPhysics', classes: 'tabClasses' } as const

function TabIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  )
}

interface TabsAccount {
  user: CloudUser | null
  status: SyncStatus
  /** Offered to a teacher who unlocked with the password, when Google sign-in is set up. */
  onSignIn?: () => void
  onImport: () => void
  onSignOut: () => void
}

function Tabs({ view, teacher, onTeacher, onLock, account }: { view: View; teacher: boolean; onTeacher: () => void; onLock: () => void; account: TabsAccount }) {
  const { t } = useI18n()
  const views = teacher ? VIEWS : STUDENT_VIEWS
  const landscape = useLandscape()
  return (
    <nav className="tabs" aria-label={t('tabsAria')}>
      {views.map((v) => (
        <a
          key={v}
          href={HASH[v]}
          className={`tab${v === view ? ' tab--on' : ''}`}
          aria-current={v === view ? 'page' : undefined}
          title={t(TAB_LABEL[v])}
        >
          <TabIcon name={v} />
          <span className="tab__label">{t(TAB_LABEL[v])}</span>
        </a>
      ))}
      <span className="tabs__spacer" />
      {landscape.available && (
        <button
          type="button"
          className={`tab tab--tool${landscape.active ? ' tab--on-tool' : ''}`}
          onClick={landscape.toggle}
          title={t(landscape.active ? 'rotateOff' : 'rotateOn')}
          aria-label={t(landscape.active ? 'rotateOff' : 'rotateOn')}
          aria-pressed={landscape.active}
        >
          <TabIcon name="rotate" />
        </button>
      )}
      {account.user ? (
        <AccountMenu user={account.user} status={account.status} onImport={account.onImport} onSignOut={account.onSignOut} />
      ) : teacher ? (
        <>
          {account.onSignIn && (
            <button type="button" className="tab tab--tool" onClick={account.onSignIn} title={t('signInTitle')}>
              <TabIcon name="cloud" />
              <span className="tab__label">{t('signIn')}</span>
            </button>
          )}
          <button type="button" className="tab tab--tool" onClick={onLock} title={t('lockTitle')} aria-label={t('lockTitle')}>
            <TabIcon name="lock" />
            <span className="tab__label">{t('lock')}</span>
          </button>
        </>
      ) : (
        <button type="button" className="tab tab--tool" onClick={onTeacher} title={t('pinTitle')}>
          <TabIcon name="key" />
          <span className="tab__label">{t('teacher')}</span>
        </button>
      )}
    </nav>
  )
}

// Teacher-only screens load on demand, so students' phones only download the table and the game.
const SpinScreen = lazy(() => import('./components/SpinScreen').then((m) => ({ default: m.SpinScreen })))
const ClassesScreen = lazy(() => import('./components/ClassesScreen').then((m) => ({ default: m.ClassesScreen })))
// The organic lab brings WebGL (three.js) with it, so it only loads when that tab is opened.
const PhysicsHub = lazy(() => import('./physics/PhysicsHub').then((m) => ({ default: m.PhysicsHub })))
const ChemHub = lazy(() => import('./chem/ChemHub').then((m) => ({ default: m.ChemHub })))
const OrganicLab = lazy(() => import('./components/organic/OrganicLab').then((m) => ({ default: m.OrganicLab })))

const SITE_NAME = { vi: 'Lớp KHTN thầy Lê Quang Quí', en: 'Mr. Lê Quang Quí’s Natural Science Class' }

/** Browser-tab title per tab, e.g. "Bảng tuần hoàn thông minh · Lớp KHTN thầy Lê Quang Quí". */
function useDocumentTitle(view: View) {
  const { t, lang } = useI18n()
  useEffect(() => {
    const page = {
      spin: t('appTitle'),
      table: t('exploreTitle'),
      guess: t('guessTitle'),
      inorganic: t('inorganicTitle'),
      lab: t('labTitle'),
      chem: t('chemTitle'),
      physics: t('physicsTitle'),
      classes: t('myClasses'),
    }[view]
    document.title = `${page} · ${SITE_NAME[lang]}`
  }, [view, lang, t])
}

function Credit() {
  const { t } = useI18n()
  return <div className="credit">{t('credit')}</div>
}

/** A set of elements shared by link: #/guess?set=1,9,17&name=Halogen */
function sharedSetFrom(params: URLSearchParams): SharedSet | null {
  const raw = params.get('set')
  if (!raw) return null
  const elements = cleanElements(raw.split(','))
  return elements.length ? { name: params.get('name') || '', elements } : null
}

function Screens() {
  const { t } = useI18n()
  const account = useAccount()
  const store = useTeacherData()
  const { data, setData, updateClass } = store
  const [route, setRoute] = useState<Route>(readRoute)
  // Unlocked with the teacher password on this device; signing in with Google also counts as a teacher.
  const [pinTeacher, setPinTeacher] = useState(isUnlocked)
  const signedIn = account.status === 'in' && !!account.user
  const teacher = pinTeacher || signedIn
  const [pinOpen, setPinOpen] = useState(false)
  const [afterUnlock, setAfterUnlock] = useState<View>('spin')
  const [importOpen, setImportOpen] = useState(false)
  const [importSeen, setImportSeen] = useState(readImportSeen)
  const [notice, setNotice] = useState<string | null>(null)
  const goAfterSignIn = useRef<View | null>(null)

  // Students only get the learning tabs; anything else lands on the table. While a saved Google
  // sign-in is still being checked, wait rather than bouncing the teacher to the table.
  const allowed = teacher || STUDENT_VIEWS.includes(route.view) || account.status === 'checking'
  const view: View = allowed ? route.view : 'table'

  useEffect(() => {
    if (!allowed) window.history.replaceState(null, '', HASH.table)
  }, [allowed, route])

  const viewRef = useRef(view)
  useEffect(() => {
    viewRef.current = view
  }, [view])

  useEffect(() => {
    // Tabs are plain links, so this also covers the browser's back/forward buttons.
    const onHash = () => {
      const next = readRoute()
      const cur = viewRef.current
      if (next.view === cur) {
        // Opening or leaving an activity inside the Hoá học / Vật lí tabs slides like a tab change.
        if (cur === 'chem' || cur === 'physics') return viewTransition(next.params.has('tool') ? 'forward' : 'back', () => setRoute(next))
        return setRoute(next)
      }
      viewRef.current = next.view
      viewTransition(VIEWS.indexOf(next.view) > VIEWS.indexOf(cur) ? 'forward' : 'back', () => setRoute(next))
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((hash: string) => {
    window.location.hash = hash
  }, [])

  const askTeacher = (then: View) => {
    setAfterUnlock(then)
    setPinOpen(true)
  }

  // One animation per switch: the hash change slides the board.
  const unlock = (remember: boolean) => {
    saveUnlock(true, remember)
    setPinOpen(false)
    setPinTeacher(true)
    go(HASH[afterUnlock])
  }

  const lock = () => {
    saveUnlock(false)
    if (STUDENT_VIEWS.includes(view)) setPinTeacher(false)
    else viewTransition('back', () => setPinTeacher(false))
  }

  const googleSignIn = async () => {
    const problem = await account.signIn()
    if (!problem) {
      setPinOpen(false)
      goAfterSignIn.current = afterUnlock
    }
    return problem
  }

  // Open the screen the teacher was heading for once the account is confirmed.
  useEffect(() => {
    if (account.status !== 'in' || !goAfterSignIn.current) return
    const next = goAfterSignIn.current
    goAfterSignIn.current = null
    window.location.hash = HASH[next]
  }, [account.status])

  const signOut = async () => {
    setImportOpen(false)
    // Signing out wipes the account's copy on this device, so upload what's left first.
    if (!(await store.flushNow()) && !window.confirm(t('signOutUnsaved'))) return
    await account.signOut()
  }

  // After signing in, offer to bring this device's classes along (once per account and device).
  const uid = account.user?.uid
  const seen = !!uid && importSeen.split(' ').includes(uid)
  const offerImport = useMemo(
    () => signedIn && !store.loading && !seen && hasNewLocal(store.localData, data),
    [signedIn, store.loading, seen, store.localData, data],
  )
  const closeImport = () => {
    setImportOpen(false)
    if (uid) setImportSeen(markImportSeen(uid))
  }
  const doImport = (pick: Pick) => {
    const n = pick.classes.length + pick.questionSets.length + pick.elementSets.length
    setData((d) => mergeLocal(d, store.localData, pick))
    closeImport()
    setNotice(t('importDone', { n }))
  }

  useDocumentTitle(view)

  // "Lab hữu cơ" → a question set for the spin screen. Same name = update that set, so its id (and any round) stays.
  const addLabQuestions = useCallback(
    (set: QuestionSet) =>
      setData((d) => {
        const old = d.questionSets.find((s) => s.name === set.name)
        const next = old ? { ...set, id: old.id } : set
        return {
          ...d,
          questionSets: old ? d.questionSets.map((s) => (s.id === old.id ? next : s)) : [...d.questionSets, next],
          activeQuestionSetId: next.id,
        }
      }),
    [setData],
  )

  const teacherScreen = view === 'spin' || view === 'classes'
  const waitForAccount = store.loading && (teacherScreen || view === 'guess')

  const params = route.params
  const shared = view === 'guess' ? sharedSetFrom(params) : null
  const mine = view === 'guess' ? params.get('mine') : null

  return (
    <div className="frame">
      <Tabs
        view={view}
        teacher={teacher}
        onTeacher={() => askTeacher('spin')}
        onLock={lock}
        account={{
          user: signedIn ? account.user : null,
          status: store.status,
          onSignIn: account.status === 'out' ? () => askTeacher(view) : undefined,
          onImport: () => setImportOpen(true),
          onSignOut: () => void signOut(),
        }}
      />
      {notice && (
        <div className="notice notice--toast" role="status" onAnimationEnd={() => setNotice(null)}>
          {notice}
        </div>
      )}
      <Suspense fallback={<div className="board" />}>
        {waitForAccount ? (
          <div className="board board--wait" role="status">
            <span className="wait-dot" aria-hidden="true" />
            <span className="chalk-title chalk-title--md">{t('syncLoading')}</span>
          </div>
        ) : view === 'classes' ? (
          <ClassesScreen
            key={params.get('tab') ?? ''}
            data={data}
            setData={setData}
            updateClass={updateClass}
            onPlaySet={(id) => go(`#/guess?mine=${encodeURIComponent(id)}`)}
            initialSection={(['sets', 'questions'] as Section[]).find((s) => s === params.get('tab'))}
            cloud={signedIn && account.user ? { email: account.user.email, onImportLocal: () => setImportOpen(true) } : undefined}
          />
        ) : view === 'table' ? (
          <ExploreScreen canShare={teacher} initialMode={params.get('trend')} key={params.get('trend') ?? ''} />
        ) : view === 'physics' ? (
          <PhysicsHub tool={params.get('tool')} canShare={teacher} key={params.get('tool') ?? ''} />
        ) : view === 'chem' ? (
          <ChemHub tool={params.get('tool')} canShare={teacher} key={params.get('tool') ?? ''} />
        ) : view === 'lab' || view === 'inorganic' ? (
          <OrganicLab
            set={view === 'lab' ? 'organic' : 'inorganic'}
            lessonId={params.get('bai')}
            canShare={teacher}
            key={`${view}|${params.get('bai') ?? ''}`}
            onUseInRoulette={teacher ? addLabQuestions : undefined}
          />
        ) : view === 'guess' ? (
          <GuessScreen
            key={`${shared ? params.get('set') : ''}|${mine ?? ''}`}
            sets={teacher ? data.elementSets : []}
            shared={shared}
            initialSetId={mine}
            canShare={teacher}
          />
        ) : (
          <SpinScreen key={data.activeClassId ?? 'none'} data={data} setData={setData} updateClass={updateClass} onManage={() => go(HASH.classes)} onManageQuestions={() => go('#/classes?tab=questions')} />
        )}
      </Suspense>
      <Credit />
      {pinOpen && <PinDialog onUnlock={unlock} onClose={() => setPinOpen(false)} onGoogle={account.status === 'off' ? undefined : googleSignIn} />}
      {signedIn && account.user && !store.loading && (importOpen || offerImport) && (
        <ImportLocalDialog local={store.localData} account={data} email={account.user.email} onImport={doImport} onClose={closeImport} />
      )}
    </div>
  )
}

export default function App() {
  return (
    <LangProvider>
      <AccountProvider>
        <Screens />
      </AccountProvider>
    </LangProvider>
  )
}
