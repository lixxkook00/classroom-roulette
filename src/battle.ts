const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

/*
 * Team battle: the class is split into teams, the spin still picks one student, and a graded
 * answer scores points for that student's team. A battle belongs to one class and runs until
 * the teacher ends it (it survives refreshes and can span several lessons); ended battles are
 * kept as a short history for the hall of fame.
 */

export interface Team {
  id: string
  name: string
  /** Chalk colour of the team (hex). */
  color: string
  /** Element symbol used as the team's badge, e.g. "Na". */
  symbol: string
  memberIds: string[]
}

export type ScoreKind = 'correct' | 'wrong' | 'streak' | 'manual'

export interface ScoreEvent {
  id: string
  teamId: string
  studentId: string | null
  studentName: string | null
  points: number
  kind: ScoreKind
  /** ISO time */
  at: string
}

export interface Battle {
  id: string
  startedAt: string
  teams: Team[]
  events: ScoreEvent[]
  /** Index of the team whose turn it is (used when `takeTurns` is on). */
  turn: number
  /** Teams answer in turn: the spin only lands on members of the team whose turn it is. */
  takeTurns: boolean
  /** Points for a right answer. */
  pointsCorrect: number
  /** Bonus for the 3rd, 4th… right answer in a row by the same team. */
  streakBonus: boolean
}

export interface BattleRecord {
  id: string
  startedAt: string
  endedAt: string
  teams: { id: string; name: string; color: string; symbol: string; score: number; members: number }[]
  mvp: { name: string; points: number } | null
  answered: number
}

export const STREAK_FROM = 3
export const STREAK_POINTS = 5
export const MAX_TEAMS = 6
export const POINT_CHOICES = [5, 10, 20] as const

/** Team presets: an element badge and a chalk colour that reads well on the board. */
export const TEAM_PRESETS: { symbol: string; color: string; vi: string; en: string }[] = [
  { symbol: 'Na', color: '#ffc97a', vi: 'Natri', en: 'Sodium' },
  { symbol: 'Cl', color: '#d4ee8a', vi: 'Clo', en: 'Chlorine' },
  { symbol: 'O', color: '#7fe0e8', vi: 'Oxi', en: 'Oxygen' },
  { symbol: 'Fe', color: '#ff9e8a', vi: 'Sắt', en: 'Iron' },
  { symbol: 'Ne', color: '#ffb3d9', vi: 'Neon', en: 'Neon' },
  { symbol: 'Au', color: '#d3b3ff', vi: 'Vàng', en: 'Gold' },
]

export function scoreOf(battle: Battle, teamId: string): number {
  let s = 0
  for (const e of battle.events) if (e.teamId === teamId) s += e.points
  return s
}

export function scores(battle: Battle): Record<string, number> {
  const out: Record<string, number> = {}
  for (const t of battle.teams) out[t.id] = 0
  for (const e of battle.events) if (e.teamId in out) out[e.teamId] += e.points
  return out
}

/** Right answers in a row the team has right now (manual points don't break or extend it). */
export function streakOf(battle: Battle, teamId: string): number {
  let n = 0
  for (let i = battle.events.length - 1; i >= 0; i--) {
    const e = battle.events[i]
    if (e.teamId !== teamId || e.kind === 'manual' || e.kind === 'streak') continue
    if (e.kind === 'wrong') break
    n++
  }
  return n
}

export function teamOfStudent(battle: Battle | null | undefined, studentId: string): Team | null {
  return battle?.teams.find((t) => t.memberIds.includes(studentId)) ?? null
}

/** Teams sorted by score (ties keep their setup order and share a rank: 1, 1, 3…). */
export function ranking(battle: Battle): { team: Team; score: number; rank: number }[] {
  const s = scores(battle)
  const sorted = battle.teams.map((team, i) => ({ team, score: s[team.id], i })).sort((a, b) => b.score - a.score || a.i - b.i)
  const out: { team: Team; score: number; rank: number }[] = []
  sorted.forEach((x, i) => out.push({ team: x.team, score: x.score, rank: i > 0 && x.score === sorted[i - 1].score ? out[i - 1].rank : i + 1 }))
  return out
}

export interface StudentStat {
  studentId: string
  name: string
  teamId: string
  points: number
  right: number
  wrong: number
}

/** Per-student points and answers in this battle, best first. */
export function studentStats(battle: Battle): StudentStat[] {
  const map = new Map<string, StudentStat>()
  for (const e of battle.events) {
    if (!e.studentId) continue
    let s = map.get(e.studentId)
    if (!s) {
      s = { studentId: e.studentId, name: e.studentName ?? '', teamId: e.teamId, points: 0, right: 0, wrong: 0 }
      map.set(e.studentId, s)
    }
    s.points += e.points
    if (e.kind === 'correct') s.right++
    if (e.kind === 'wrong') s.wrong++
  }
  return [...map.values()].sort((a, b) => b.points - a.points || b.right - a.right || a.wrong - b.wrong)
}

/** Score events for one graded answer: the points, plus a streak bonus when it's earned. */
export function answerEvents(battle: Battle, team: Team, student: { id: string; name: string }, correct: boolean, at: string): ScoreEvent[] {
  const base = { teamId: team.id, studentId: student.id, studentName: student.name, at }
  if (!correct) return [{ ...base, id: uid(), points: 0, kind: 'wrong' }]
  const out: ScoreEvent[] = [{ ...base, id: uid(), points: battle.pointsCorrect, kind: 'correct' }]
  if (battle.streakBonus && streakOf(battle, team.id) + 1 >= STREAK_FROM) out.push({ ...base, id: uid(), points: STREAK_POINTS, kind: 'streak' })
  return out
}

/**
 * The team whose turn it is, skipping teams with nobody left to pick.
 * Returns null when turns are off or no team has anyone pickable.
 */
export function turnTeam(battle: Battle | null | undefined, pickable: Set<string>): Team | null {
  if (!battle || !battle.takeTurns || battle.teams.length === 0) return null
  const n = battle.teams.length
  for (let k = 0; k < n; k++) {
    const t = battle.teams[(battle.turn + k) % n]
    if (t.memberIds.some((id) => pickable.has(id))) return t
  }
  return null
}

/** Turn index after `teamId` has answered. */
export function nextTurn(battle: Battle, teamId: string): number {
  const i = battle.teams.findIndex((t) => t.id === teamId)
  return i < 0 ? battle.turn : (i + 1) % battle.teams.length
}

/** Splits students into `n` teams of (almost) equal size, randomly. */
export function splitRandom<T>(items: T[], n: number, rand: (max: number) => number): T[][] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  const out: T[][] = Array.from({ length: n }, () => [])
  a.forEach((x, i) => out[i % n].push(x))
  return out
}

export function toRecord(battle: Battle, endedAt: string): BattleRecord {
  const s = scores(battle)
  const [top, second] = studentStats(battle)
  return {
    id: battle.id,
    startedAt: battle.startedAt,
    endedAt,
    teams: battle.teams
      .map((t) => ({ id: t.id, name: t.name, color: t.color, symbol: t.symbol, score: s[t.id], members: t.memberIds.length }))
      .sort((a, b) => b.score - a.score),
    mvp: top && top.points > 0 && (!second || top.points > second.points) ? { name: top.name, points: top.points } : null,
    answered: battle.events.filter((e) => e.kind === 'correct' || e.kind === 'wrong').length,
  }
}

/* ---------- loading / backup ---------- */

const isStr = (x: unknown): x is string => typeof x === 'string'
const HEX = /^#[0-9a-f]{6}$/i
const KINDS: ScoreKind[] = ['correct', 'wrong', 'streak', 'manual']

function cleanBattle(raw: unknown, studentIds: Set<string>): Battle | null {
  const b = raw as Battle
  if (!b || typeof b !== 'object' || !isStr(b.id) || !Array.isArray(b.teams)) return null
  const teams: Team[] = b.teams
    .filter((t) => t && isStr(t.id) && isStr(t.name) && Array.isArray(t.memberIds))
    .slice(0, MAX_TEAMS)
    .map((t, i) => ({
      id: t.id,
      name: t.name,
      color: isStr(t.color) && HEX.test(t.color) ? t.color : TEAM_PRESETS[i % TEAM_PRESETS.length].color,
      symbol: isStr(t.symbol) ? t.symbol.slice(0, 3) : TEAM_PRESETS[i % TEAM_PRESETS.length].symbol,
      memberIds: t.memberIds.filter((id) => isStr(id) && studentIds.has(id)),
    }))
  if (teams.length < 2) return null
  const teamIds = new Set(teams.map((t) => t.id))
  const events: ScoreEvent[] = Array.isArray(b.events)
    ? b.events
        .filter((e) => e && isStr(e.teamId) && teamIds.has(e.teamId) && Number.isFinite(e.points) && KINDS.includes(e.kind))
        .map((e) => ({
          id: isStr(e.id) ? e.id : uid(),
          teamId: e.teamId,
          studentId: isStr(e.studentId) ? e.studentId : null,
          studentName: isStr(e.studentName) ? e.studentName : null,
          points: Math.round(e.points),
          kind: e.kind,
          at: isStr(e.at) ? e.at : new Date().toISOString(),
        }))
    : []
  return {
    id: b.id,
    startedAt: isStr(b.startedAt) ? b.startedAt : new Date().toISOString(),
    teams,
    events,
    turn: Number.isInteger(b.turn) && b.turn >= 0 && b.turn < teams.length ? b.turn : 0,
    takeTurns: b.takeTurns !== false,
    pointsCorrect: Number.isFinite(b.pointsCorrect) && b.pointsCorrect > 0 ? Math.round(b.pointsCorrect) : 10,
    streakBonus: b.streakBonus !== false,
  }
}

export function cleanBattles(raw: unknown, classes: { id: string; students: { id: string }[] }[]): Record<string, Battle> {
  const out: Record<string, Battle> = {}
  if (!raw || typeof raw !== 'object') return out
  for (const c of classes) {
    const b = cleanBattle((raw as Record<string, unknown>)[c.id], new Set(c.students.map((s) => s.id)))
    if (b) out[c.id] = b
  }
  return out
}

export function cleanHistory(raw: unknown, classIds: string[]): Record<string, BattleRecord[]> {
  const out: Record<string, BattleRecord[]> = {}
  if (!raw || typeof raw !== 'object') return out
  for (const cid of classIds) {
    const list = (raw as Record<string, unknown>)[cid]
    if (!Array.isArray(list)) continue
    const clean = list
      .filter((r: BattleRecord) => r && isStr(r.id) && isStr(r.endedAt) && Array.isArray(r.teams))
      .map((r: BattleRecord) => ({
        id: r.id,
        startedAt: isStr(r.startedAt) ? r.startedAt : r.endedAt,
        endedAt: r.endedAt,
        teams: r.teams
          .filter((t) => t && isStr(t.name) && Number.isFinite(t.score))
          .map((t) => ({ id: isStr(t.id) ? t.id : uid(), name: t.name, color: isStr(t.color) && HEX.test(t.color) ? t.color : '#f6e27a', symbol: isStr(t.symbol) ? t.symbol : '?', score: t.score, members: Number.isFinite(t.members) ? t.members : 0 })),
        mvp: r.mvp && isStr(r.mvp.name) && Number.isFinite(r.mvp.points) ? { name: r.mvp.name, points: r.mvp.points } : null,
        answered: Number.isFinite(r.answered) ? r.answered : 0,
      }))
      .slice(0, 20)
    if (clean.length) out[cid] = clean
  }
  return out
}
