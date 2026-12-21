import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { scores, streakOf, type Battle, type Team } from '../battle'
import { useI18n } from '../i18n'
import { useCountUp } from '../useCountUp'

interface ChipProps {
  team: Team
  score: number
  max: number
  streak: number
  isTurn: boolean
  isLead: boolean
  open: boolean
  onToggle: () => void
}

function TeamChip({ team, score, max, streak, isTurn, isLead, open, onToggle }: ChipProps) {
  const { t } = useI18n()
  const shown = useCountUp(score)
  const prev = useRef(score)
  const [bubbles, setBubbles] = useState<{ key: number; delta: number }[]>([])

  // A "+10" floats up from the chip whenever the score changes.
  useEffect(() => {
    const delta = score - prev.current
    prev.current = score
    if (delta === 0) return
    const key = performance.now()
    const id = requestAnimationFrame(() => setBubbles((b) => [...b, { key, delta }]))
    const done = window.setTimeout(() => setBubbles((b) => b.filter((x) => x.key !== key)), 1700)
    return () => {
      cancelAnimationFrame(id)
      window.clearTimeout(done)
    }
  }, [score])

  const pct = max > 0 ? Math.max(4, (Math.max(0, score) / max) * 100) : 4

  return (
    <button
      type="button"
      className={`sb__team${isTurn ? ' is-turn' : ''}${isLead ? ' is-lead' : ''}${open ? ' is-open' : ''}`}
      style={{ '--team': team.color } as CSSProperties}
      aria-expanded={open}
      aria-label={`${team.name}: ${t('pts', { n: score })}${isTurn ? ` · ${t('turnLabel')}` : ''}`}
      onClick={onToggle}
    >
      {isLead && (
        <span className="sb__crown" aria-hidden="true">
          👑
        </span>
      )}
      <span className="team-badge">{team.symbol}</span>
      <span className="sb__text">
        <span className="sb__name">{team.name}</span>
        <span className="sb__bar" aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </span>
      </span>
      <span className="sb__score">{shown}</span>
      {streak >= 2 && (
        <span className="sb__streak" title={t('streakNote', { n: streak })}>
          🔥{streak}
        </span>
      )}
      {isTurn && <span className="sb__turn">{t('turnLabel')}</span>}
      {bubbles.map((b) => (
        <span key={b.key} className={`sb__bubble${b.delta < 0 ? ' is-minus' : ''}`} aria-hidden="true">
          {b.delta > 0 ? `+${b.delta}` : b.delta}
        </span>
      ))}
    </button>
  )
}

interface Props {
  battle: Battle
  /** Team whose turn it is right now (after skipping teams with nobody left), if turns are on. */
  turnTeamId: string | null
  disabled: boolean
  onPoints: (teamId: string, points: number) => void
  onGiveTurn: (teamId: string) => void
  onUndo: () => void
  onOpenBoard: () => void
}

/** Strip of team scores under the title: crown for the leader, glow for the team on turn. */
export function TeamScoreboard({ battle, turnTeamId, disabled, onPoints, onGiveTurn, onUndo, onOpenBoard }: Props) {
  const { t } = useI18n()
  const s = scores(battle)
  const values = battle.teams.map((x) => s[x.id])
  const max = Math.max(0, ...values)
  const leaders = max > 0 ? battle.teams.filter((x) => s[x.id] === max) : []
  const [menu, setMenu] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menu) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setMenu(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const menuTeam = battle.teams.find((x) => x.id === menu) ?? null

  return (
    <div className="sb" ref={rootRef} role="group" aria-label={t('scoreboardAria')}>
      <div className="sb__teams">
        {battle.teams.map((team) => (
          <div key={team.id} className="sb__slot">
            <TeamChip
              team={team}
              score={s[team.id]}
              max={max}
              streak={streakOf(battle, team.id)}
              isTurn={team.id === turnTeamId}
              isLead={leaders.length === 1 && leaders[0].id === team.id}
              open={menu === team.id}
              onToggle={() => !disabled && setMenu((m) => (m === team.id ? null : team.id))}
            />
            {menuTeam && menuTeam.id === team.id && (
              <div className="sb__menu" role="menu" style={{ '--team': team.color } as CSSProperties}>
                <span className="sb__menu-title">{t('givePoints', { team: team.name })}</span>
                <div className="sb__menu-row">
                  {[-5, -1, 1, 5].map((p) => (
                    <button key={p} type="button" role="menuitem" className={`sb__pt${p < 0 ? ' is-minus' : ''}`} onClick={() => onPoints(team.id, p)}>
                      {p > 0 ? `+${p}` : p}
                    </button>
                  ))}
                </div>
                {battle.takeTurns && team.id !== turnTeamId && (
                  <button
                    type="button"
                    role="menuitem"
                    className="btn btn--small"
                    onClick={() => {
                      onGiveTurn(team.id)
                      setMenu(null)
                    }}
                  >
                    ▶ {t('giveTurn')}
                  </button>
                )}
                {battle.events.length > 0 && (
                  <button
                    type="button"
                    role="menuitem"
                    className="btn btn--link btn--small"
                    onClick={() => {
                      onUndo()
                      setMenu(null)
                    }}
                  >
                    ↶ {t('undoLast')}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <button type="button" className="btn btn--small sb__board" onClick={onOpenBoard} disabled={disabled}>
        🏆 <span className="sb__board-label">{t('leaderboard')}</span>
      </button>
    </div>
  )
}
