import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { fold, resolveGuess } from '../data/chem'
import { CATEGORY_ORDER, ELEMENTS, type Category, type Element } from '../data/elements'
import { NAME_VI_EXTRA } from '../data/facts.vi'
import { useI18n } from '../i18n'
import { QrIcon } from './chemText'
import { ElementDetail } from './ElementDetail'
import { useLandscape } from '../rotate'
import { studentUrl } from '../util'
import { PeriodicTable, type CellState, type Heat } from './PeriodicTable'
import { HEAT_GRADIENT, TREND_DIR, TREND_UNIT, TRENDS, heatColour, trendRange, trendValue, type Trend } from '../data/trends'
import { prefersReducedMotion } from '../util'

type Mode = 'groups' | Trend
const MODES: Mode[] = ['groups', ...TRENDS]
const MODE_LABEL = { groups: 'modeGroups', radius: 'trendRadius', en: 'trendEn', ie: 'trendIe' } as const
const MODE_SHORT = { groups: 'modeGroupsShort', radius: 'trendRadiusShort', en: 'trendEnShort', ie: 'trendIeShort' } as const
const WHY = { radius: 'trendWhyRadius', en: 'trendWhyEn', ie: 'trendWhyIe' } as const
const isMode = (x: string | null | undefined): x is Mode => !!x && (MODES as string[]).includes(x)

function ModeIcon({ mode }: { mode: Mode }) {
  return (
    <svg className="tmode__ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {mode === 'groups' ? (
        <>
          <rect x="3" y="4" width="5" height="5" rx="1" />
          <rect x="16" y="4" width="5" height="5" rx="1" />
          <rect x="3" y="11" width="18" height="5" rx="1" />
        </>
      ) : mode === 'radius' ? (
        <>
          <circle cx="7" cy="14" r="3" />
          <circle cx="16" cy="12" r="5.5" />
        </>
      ) : mode === 'en' ? (
        <>
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="12" r="3" />
          <path d="M10 12h4M12.5 10l2 2-2 2" />
        </>
      ) : (
        <>
          <circle cx="10" cy="13" r="4" />
          <path d="M15 8l5-4M17 4h3v3" />
        </>
      )}
    </svg>
  )
}

/** Colour scale and trend arrows, drawn in the empty gap at the top of the table. */
function TrendKey({ trend, fmtV }: { trend: Trend; fmtV: (v: number) => string }) {
  const { t } = useI18n()
  const { min, max } = trendRange(trend)
  const dir = TREND_DIR[trend]
  return (
    <div key={trend} className="tkey">
      <div className="tkey__title">{t(MODE_LABEL[trend])}</div>
      <div className="tkey__scale">
        <span>{fmtV(min)}</span>
        <i style={{ background: HEAT_GRADIENT }} />
        <span>
          {fmtV(max)}
          {TREND_UNIT[trend] && ` ${TREND_UNIT[trend]}`}
        </span>
      </div>
      <div className="tkey__dirs">
        <span className={`tkey__dir tkey__dir--${dir.across}`}>
          <svg viewBox="0 0 60 16" aria-hidden="true">
            <path d="M4 8h50M46 2l8 6-8 6" />
          </svg>
          {t('trendAcross')}: <b>{t(dir.across === 'up' ? 'trendUp' : 'trendDn')}</b>
        </span>
        <span className={`tkey__dir tkey__dir--${dir.down}`}>
          <svg viewBox="0 0 16 30" aria-hidden="true" className="tkey__down">
            <path d="M8 3v22M2 18l6 7 6-7" />
          </svg>
          {t('trendDown')}: <b>{t(dir.down === 'up' ? 'trendUp' : 'trendDn')}</b>
        </span>
      </div>
    </div>
  )
}

// QR codes need the `qrcode` library only when a teacher opens the dialog.
const QrDialog = lazy(() => import('./QrDialog').then((m) => ({ default: m.QrDialog })))

/** Does a search box query match this element? (number, symbol, English or Vietnamese name, no accents needed) */
function matches(el: Element, q: string): boolean {
  const raw = q.trim()
  if (!raw) return false
  if (/^\d+$/.test(raw)) return el.z === Number(raw)
  if (el.symbol.toLowerCase() === raw.toLowerCase()) return true
  const f = fold(raw)
  if (!f) return false
  if (resolveGuess(raw) === el.z) return true
  return fold(el.name).startsWith(f) || fold(NAME_VI_EXTRA[el.symbol] ?? '').startsWith(f)
}

/** "Bảng tuần hoàn thông minh": students click any element to learn about it. */
export function ExploreScreen({ canShare, initialMode }: { canShare: boolean; initialMode?: string | null }) {
  const { t, catLabel, locale } = useI18n()
  const [mode, setModeState] = useState<Mode>(isMode(initialMode) ? initialMode : 'groups')
  const [flip, setFlip] = useState<'a' | 'b' | null>(null)
  const flipTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(flipTimer.current), [])

  const setMode = (m: Mode) => {
    if (m === mode) return
    // Keep the link in step so a refresh or a shared link opens the same view.
    window.history.replaceState(null, '', m === 'groups' ? '#/table' : `#/table?trend=${m}`)
    if (!prefersReducedMotion()) {
      setFlip((f) => (f === 'a' ? 'b' : 'a'))
      window.clearTimeout(flipTimer.current)
      flipTimer.current = window.setTimeout(() => setFlip(null), 1700)
    }
    setModeState(m)
  }

  const fmtV = useCallback(
    (v: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false }).format(v),
    [locale],
  )
  const heat = useMemo<Heat | null>(() => {
    if (mode === 'groups') return null
    const { min, max } = trendRange(mode)
    const cells: Heat['cells'] = {}
    for (const el of ELEMENTS) {
      const v = trendValue(mode, el.z)
      const tt = v === null ? 0 : (v - min) / (max - min)
      cells[el.z] = v === null ? null : { c: heatColour(tt), t: tt, text: fmtV(v) }
    }
    return { cells, balls: mode === 'radius', label: `${t(MODE_LABEL[mode])}${TREND_UNIT[mode] ? ` (${TREND_UNIT[mode]})` : ''}` }
  }, [mode, fmtV, t])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Category | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [qrOpen, setQrOpen] = useState(false)

  const found = useMemo(() => ELEMENTS.filter((el) => matches(el, query)), [query])
  const landscape = useLandscape()

  const states = useMemo(() => {
    const s: Record<number, CellState> = {}
    const searching = query.trim() !== ''
    const hits = new Set(found.map((e) => e.z))
    for (const el of ELEMENTS) {
      if (searching) s[el.z] = hits.has(el.z) ? 'mine' : 'dim'
      else if (filter && mode === 'groups') s[el.z] = el.category === filter ? 'on' : 'dim'
      else s[el.z] = 'on'
    }
    return s
  }, [query, found, filter, mode])

  const pick = useCallback((z: number) => setSelected(z), [setSelected])
  const close = useCallback(() => setSelected(null), [setSelected])

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    if (found[0]) setSelected(found[0].z)
  }

  return (
    <div className="board">
      <header className="topbar">
        <div className="topbar__title">
          <h1 className="chalk-title">{t('exploreTitle')}</h1>
          <span className="chalk-sub">{t('exploreSub')}</span>
        </div>
        <form className="topbar__controls search" role="search" onSubmit={onSearch}>
          <label htmlFor="el-search" className="sr-only">
            {t('searchLabel')}
          </label>
          <span className="search__box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="el-search"
              className="search__input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              autoComplete="off"
              spellCheck={false}
            />
          </span>
          {query.trim() !== '' && found.length === 0 && <span className="muted">{t('noMatch')}</span>}
          {canShare && (
            <button type="button" className="btn btn--small qr-btn" onClick={() => setQrOpen(true)}>
              <QrIcon /> {t('share')}
            </button>
          )}
        </form>
        <div className="tmode" role="group" aria-label={t('trendView')}>
          <span className="tmode__label chalk-label" aria-hidden="true">
            {t('trendView')}
          </span>
          <div className="seg tmode__seg">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`seg__btn tmode__btn tmode__btn--${m}${mode === m ? ' seg__btn--on' : ''}`}
                aria-pressed={mode === m}
                title={t(MODE_LABEL[m])}
                onClick={() => setMode(m)}
              >
                <ModeIcon mode={m} />
                <span className="tmode__long">{t(MODE_LABEL[m])}</span>
                <span className="tmode__short">{t(MODE_SHORT[m])}</span>
              </button>
            ))}
            <span className="tmode__pill" style={{ '--i': MODES.indexOf(mode) } as CSSProperties} aria-hidden="true" />
          </div>
        </div>
      </header>

      <main className="spin-main">
        <div className="table-area">
          <PeriodicTable states={states} showTips={selected === null} onPick={pick} heat={heat} flip={flip}>
            {mode !== 'groups' ? (
              <TrendKey trend={mode} fmtV={fmtV} />
            ) : (
            <div key="groups" className="legend legend--filter" role="group" aria-label={t('groupsAria')}>
              {CATEGORY_ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`legend__item legend__btn cat-text--${c}${filter === c ? ' legend__btn--on' : ''}`}
                  aria-pressed={filter === c}
                  onClick={() => setFilter((f) => (f === c ? null : c))}
                >
                  <i className={`legend__swatch cat--${c}`} />
                  {catLabel(c)}
                </button>
              ))}
            </div>
            )}
          </PeriodicTable>
        </div>
        {mode !== 'groups' && (
          <p key={mode} className="tmode__why">
            <span className="tmode__why-key" style={{ background: HEAT_GRADIENT }} aria-hidden="true" />
            {t(WHY[mode])}
          </p>
        )}
        {filter && mode === 'groups' && (
          <button type="button" className="btn btn--link btn--small" onClick={() => setFilter(null)}>
            {t('filterAll')}
          </button>
        )}
        {landscape.available && !landscape.active && (
          <button type="button" className="btn btn--small rotate-cta" onClick={landscape.toggle}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="7" y="2.5" width="10" height="17" rx="2" transform="rotate(-90 12 11)" />
              <path d="M3 17a9 9 0 0 0 9 4.5M12 21.5l-1.6-2.2M12 21.5l-2.4 1" />
            </svg>
            {t('rotateCta')}
          </button>
        )}
      </main>

      {selected !== null && <ElementDetail z={selected} onClose={close} onNavigate={setSelected} highlight={mode === 'groups' ? null : mode} />}
      {qrOpen && (
        <Suspense fallback={null}>
          <QrDialog title={t('qrTable')} url={studentUrl(mode === 'groups' ? 'table' : `table?trend=${mode}`)} onClose={() => setQrOpen(false)} />
        </Suspense>
      )}
    </div>
  )
}
