import { useEffect, type CSSProperties } from 'react'
import { ranking, studentStats, type Battle, type BattleRecord } from '../battle'
import { useI18n } from '../i18n'
import { useCountUp } from '../useCountUp'

interface Props {
  battle: Battle
  className: string
  /** True after "End battle": a trophy ceremony, no editing. */
  final: boolean
  history: BattleRecord[]
  onEdit?: () => void
  onEnd?: () => void
  onClose: () => void
}

function Score({ value, delay }: { value: number; delay: number }) {
  const n = useCountUp(value, 1200 + delay)
  return <>{n}</>
}

/** Podium order on screen: 2nd, 1st, 3rd. */
const PODIUM_ORDER = [1, 0, 2]

/** Full-screen leaderboard: team podium, other teams, top students and the latest points. */
export function Leaderboard({ battle, className, final, history, onEdit, onEnd, onClose }: Props) {
  const { t, locale } = useI18n()
  const ranked = ranking(battle)
  const stats = studentStats(battle).slice(0, 6)
  /** MVP only when one student is clearly ahead. */
  const hasMvp = stats.length > 0 && stats[0].points > 0 && (stats.length === 1 || stats[0].points > stats[1].points)
  const top = Math.max(1, ...ranked.map((r) => r.score))
  const teamById = new Map(battle.teams.map((x) => [x.id, x]))
  const podium = PODIUM_ORDER.map((i) => ranked[i]).filter(Boolean)
  const rest = ranked.slice(3)
  const isDraw = ranked.length > 1 && ranked[0].score === ranked[1].score
  const date = (iso: string) => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso))
  const recent = battle.events.slice(-5).reverse()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const evLabel = (kind: string) => (kind === 'streak' ? t('evStreak') : kind === 'manual' ? t('evManual') : kind === 'wrong' ? t('resultWrong') : t('resultRight'))

  return (
    <div className="overlay overlay--board" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`lboard${final ? ' lboard--final' : ''}`} role="dialog" aria-modal="true" aria-labelledby="lboard-title">
        <header className="lboard__head">
          <div>
            <h2 id="lboard-title" className="chalk-title chalk-title--md">
              🏆 {final ? t('finalStandings') : t('leaderboard')}
            </h2>
            <span className="summary__sub">
              {className} · {t('battleTitle')}
            </span>
          </div>
          <button type="button" className="icon-btn" aria-label={t('close')} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className="lboard__body">
          <section className="lboard__teams">
            {final && <p className="lboard__banner">{isDraw ? t('draw') : `${t('champions')} ${ranked[0].team.name}`}</p>}
            <div className="podium" style={{ '--n': podium.length } as CSSProperties}>
              {podium.map((r) => {
                const place = ranked.indexOf(r)
                const h = 30 + 70 * (Math.max(0, r.score) / top)
                return (
                  <div key={r.team.id} className={`podium__col podium__col--${place + 1}`} style={{ '--team': r.team.color, '--h': `${h}%`, '--d': `${(2 - place) * 0.25}s` } as CSSProperties}>
                    <div className="podium__who">
                      {r.rank === 1 && (
                        <span className="podium__crown" aria-hidden="true">
                          👑
                        </span>
                      )}
                      <span className="team-badge team-badge--lg">{r.team.symbol}</span>
                      <span className="podium__name">{r.team.name}</span>
                      <span className="podium__score">
                        <Score value={r.score} delay={(2 - place) * 250} />
                      </span>
                    </div>
                    <div className="podium__block">
                      <span className="podium__rank">{r.rank}</span>
                    </div>
                  </div>
                )
              })}
            </div>
            {rest.length > 0 && (
              <ol className="lboard__rest" start={4}>
                {rest.map((r) => (
                  <li key={r.team.id} style={{ '--team': r.team.color } as CSSProperties}>
                    <span className="lboard__rank">{r.rank}</span>
                    <span className="team-badge">{r.team.symbol}</span>
                    <span className="lboard__tname">{r.team.name}</span>
                    <span className="lboard__bar" aria-hidden="true">
                      <i style={{ width: `${(Math.max(0, r.score) / top) * 100}%` }} />
                    </span>
                    <b>{r.score}</b>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <aside className="lboard__side">
            <h3 className="lboard__h">⭐ {t('topStudents')}</h3>
            {stats.length === 0 ? (
              <p className="muted">{t('noAnswersYet')}</p>
            ) : (
              <ol className={`lboard__stars${hasMvp ? ' lboard__stars--mvp' : ''}`}>
                {stats.map((s, i) => {
                  const team = teamById.get(s.teamId)
                  return (
                    <li key={s.studentId} style={{ '--team': team?.color ?? '#f6e27a', '--i': i } as CSSProperties}>
                      <span className="lboard__pos">{i === 0 && hasMvp ? t('mvp') : i + 1}</span>
                      <span className="lboard__dot" aria-hidden="true" />
                      <span className="lboard__sname">{s.name}</span>
                      <span className="lboard__rw">
                        <span className="is-right">✓{s.right}</span> <span className="is-wrong">✗{s.wrong}</span>
                      </span>
                      <b>{s.points}</b>
                    </li>
                  )
                })}
              </ol>
            )}

            {!final && recent.length > 0 && (
              <>
                <h3 className="lboard__h">{t('latest')}</h3>
                <ul className="lboard__log">
                  {recent.map((e) => {
                    const team = teamById.get(e.teamId)
                    return (
                      <li key={e.id} style={{ '--team': team?.color ?? '#f6e27a' } as CSSProperties}>
                        <b className={e.points < 0 ? 'is-wrong' : e.points > 0 ? 'is-right' : ''}>{e.points > 0 ? `+${e.points}` : e.points === 0 ? '·' : e.points}</b>
                        <span>
                          {team?.name}
                          {e.studentName ? ` · ${e.studentName}` : ''}
                        </span>
                        <span className="muted">{evLabel(e.kind)}</span>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}

            {history.length > 0 && (
              <>
                <h3 className="lboard__h">{t('pastBattles')}</h3>
                <ul className="lboard__hist">
                  {history.slice(0, 4).map((h) => (
                    <li key={h.id}>
                      <span className="muted">{date(h.endedAt)}</span>
                      <span className="lboard__hist-win" style={{ '--team': h.teams[0]?.color ?? '#f6e27a' } as CSSProperties}>
                        🏆 {h.teams[0]?.name} · {h.teams.map((x) => x.score).join(' – ')}
                      </span>
                      {h.mvp && (
                        <span className="muted">
                          {t('mvp')}: {h.mvp.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </aside>
        </div>

        <footer className="summary__actions">
          {!final && onEdit && (
            <button type="button" className="btn btn--small" onClick={onEdit}>
              {t('editTeams')}
            </button>
          )}
          {!final && onEnd && (
            <button type="button" className="btn btn--small btn--warm" onClick={onEnd}>
              {t('endBattle')}
            </button>
          )}
          <button type="button" className="btn btn--solid btn--small" onClick={onClose}>
            {t('close')}
          </button>
        </footer>
      </div>
    </div>
  )
}
