import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { MAX_TEAMS, POINT_CHOICES, STREAK_FROM, STREAK_POINTS, TEAM_PRESETS, splitRandom, type Battle, type Team } from '../battle'
import { useI18n } from '../i18n'
import { uid, type Student } from '../store'
import { nowIso, randomInt } from '../util'
import { Switch } from './controls'

interface Props {
  className: string
  students: Student[]
  /** Editing a running battle (points are kept); null = set up a new one. */
  battle: Battle | null
  onSave: (battle: Battle) => void
  onClose: () => void
}

/** Sensible team count for a class size: 2 for small groups, up to 4 for a full class. */
const defaultCount = (n: number) => (n >= 16 ? 4 : n >= 9 ? 3 : 2)

/** Set up (or edit) a team battle: how many teams, who is in which, names and rules. */
export function BattleSetup({ className, students, battle, onSave, onClose }: Props) {
  const { t, lang } = useI18n()
  const editing = battle !== null
  const scored = (battle?.events.length ?? 0) > 0

  const makeTeams = (n: number, groups: string[][], keep: Team[] = []): Team[] =>
    Array.from({ length: n }, (_, i) => {
      const preset = TEAM_PRESETS[i % TEAM_PRESETS.length]
      const old = keep[i]
      return {
        id: old?.id ?? uid(),
        name: old?.name ?? t('teamDefault', { name: preset[lang] }),
        color: old?.color ?? preset.color,
        symbol: old?.symbol ?? preset.symbol,
        memberIds: groups[i] ?? [],
      }
    })

  const shuffled = (n: number, keep: Team[] = []) => makeTeams(n, splitRandom(students.map((s) => s.id), n, randomInt), keep)

  const [teams, setTeams] = useState<Team[]>(() => (battle ? battle.teams.map((x) => ({ ...x, memberIds: [...x.memberIds] })) : shuffled(defaultCount(students.length))))
  const [takeTurns, setTakeTurns] = useState(battle?.takeTurns ?? true)
  const [streakBonus, setStreakBonus] = useState(battle?.streakBonus ?? true)
  const [points, setPoints] = useState(battle?.pointsCorrect ?? 10)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const byId = useMemo(() => new Map(students.map((s) => [s.id, s])), [students])
  const assigned = new Set(teams.flatMap((x) => x.memberIds))
  const unassigned = students.filter((s) => !assigned.has(s.id))
  const maxTeams = Math.min(MAX_TEAMS, students.length)

  const setCount = (n: number) => setTeams((cur) => shuffled(n, cur))
  const reshuffle = () => setTeams((cur) => shuffled(cur.length, cur))

  /** Moves a student to the next team (an unassigned one joins the smallest team). */
  const move = (id: string) =>
    setTeams((cur) => {
      const from = cur.findIndex((x) => x.memberIds.includes(id))
      let to: number
      if (from < 0) {
        to = cur.reduce((best, x, i) => (x.memberIds.length < cur[best].memberIds.length ? i : best), 0)
      } else to = (from + 1) % cur.length
      return cur.map((x, i) => ({
        ...x,
        memberIds: i === to ? [...x.memberIds.filter((m) => m !== id), id] : x.memberIds.filter((m) => m !== id),
      }))
    })

  const rename = (i: number, name: string) => setTeams((cur) => cur.map((x, j) => (j === i ? { ...x, name } : x)))

  const save = () => {
    const clean = teams.map((x, i) => ({ ...x, name: x.name.trim() || t('teamDefault', { name: TEAM_PRESETS[i % TEAM_PRESETS.length][lang] }) }))
    onSave({
      id: battle?.id ?? uid(),
      startedAt: battle?.startedAt ?? nowIso(),
      events: battle?.events ?? [],
      turn: battle && battle.turn < clean.length ? battle.turn : 0,
      teams: clean,
      takeTurns,
      streakBonus,
      pointsCorrect: points,
    })
  }

  const canSave = students.length >= 2 && teams.every((x) => x.memberIds.length > 0)

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bsetup" role="dialog" aria-modal="true" aria-labelledby="bsetup-title">
        <header className="bsetup__head">
          <div>
            <h2 id="bsetup-title" className="chalk-title chalk-title--md">
              ⚔ {editing ? t('editTeams') : t('battleTitle')}
            </h2>
            <p className="bsetup__sub">{editing ? t('battleEditSub') : t('battleSetupSub', { cls: className })}</p>
          </div>
          <button type="button" className="icon-btn" aria-label={t('close')} onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        {students.length < 2 ? (
          <p className="notice">{t('needTwoStudents')}</p>
        ) : (
          <>
            <div className="bsetup__bar">
              <span className="chalk-label">{t('teamsCount')}</span>
              <div className="seg" role="group" aria-label={t('teamsCount')}>
                {Array.from({ length: maxTeams - 1 }, (_, i) => i + 2).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`seg__btn${teams.length === n ? ' seg__btn--on' : ''}`}
                    aria-pressed={teams.length === n}
                    disabled={scored}
                    title={scored ? t('teamsLocked') : undefined}
                    onClick={() => setCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn--small" onClick={reshuffle}>
                🎲 {t('shuffleTeams')}
              </button>
              <span className="bsetup__hint">{t('moveHint')}</span>
            </div>

            <div className="bsetup__teams" style={{ '--cols': Math.min(teams.length, 3) } as CSSProperties}>
              {teams.map((team, i) => (
                <section key={team.id} className="bteam" style={{ '--team': team.color } as CSSProperties}>
                  <div className="bteam__head">
                    <span className="team-badge">{team.symbol}</span>
                    <input
                      className="bteam__name"
                      value={team.name}
                      maxLength={28}
                      aria-label={t('teamName')}
                      onChange={(e) => rename(i, e.target.value)}
                    />
                    <span className="bteam__count">{team.memberIds.length}</span>
                  </div>
                  <ul className="bteam__list">
                    {team.memberIds.map((id) => {
                      const s = byId.get(id)
                      return s ? (
                        <li key={id}>
                          <button type="button" className="bchip" onClick={() => move(id)}>
                            {s.name}
                          </button>
                        </li>
                      ) : null
                    })}
                  </ul>
                </section>
              ))}
            </div>

            {unassigned.length > 0 && (
              <div className="bsetup__loose">
                <span className="chalk-label">{t('unassigned')}</span>
                {unassigned.map((s) => (
                  <button key={s.id} type="button" className="bchip bchip--loose" onClick={() => move(s.id)}>
                    + {s.name}
                  </button>
                ))}
              </div>
            )}

            <div className="bsetup__rules">
              <div className="bsetup__rule">
                <Switch checked={takeTurns} onChange={setTakeTurns}>
                  {t('takeTurns')}
                </Switch>
                <span className="bsetup__hint">{t('takeTurnsHint')}</span>
              </div>
              <div className="bsetup__rule">
                <Switch checked={streakBonus} onChange={setStreakBonus}>
                  {t('streakBonus')} 🔥
                </Switch>
                <span className="bsetup__hint">{t('streakBonusHint', { n: STREAK_POINTS, k: STREAK_FROM })}</span>
              </div>
              <div className="bsetup__rule">
                <span className="chalk-label">{t('pointsPerAnswer')}</span>
                <div className="seg" role="group" aria-label={t('pointsPerAnswer')}>
                  {POINT_CHOICES.map((p) => (
                    <button key={p} type="button" className={`seg__btn${points === p ? ' seg__btn--on' : ''}`} aria-pressed={points === p} onClick={() => setPoints(p)}>
                      +{p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        <footer className="bsetup__foot">
          <button type="button" className="btn btn--link btn--small" onClick={onClose}>
            {t('cancel')}
          </button>
          <button type="button" className="btn btn--solid" onClick={save} disabled={!canSave}>
            {editing ? t('saveTeams') : `${t('startBattle')} ⚔`}
          </button>
        </footer>
      </div>
    </div>
  )
}
