// Turning app data into the cloud record and back, and copying what's on this device into an account.
import { DEMO_CLASS_NAME, parseBackup, type AppData } from '../store'
import type { CloudDoc } from './types'

/** Firestore refuses documents over 1 MiB; stop a little before that. */
export const MAX_MAIN_BYTES = 950_000

/** A brand-new account: no classes, default settings. */
export function emptyData(): AppData {
  return {
    version: 1, classes: [], activeClassId: null, skipTested: true, shareAll: true, mode: 'table',
    elementSets: [], questionSets: [], activeQuestionSetId: null, rounds: {}, battles: {}, battleHistory: {},
  }
}

/** Main record + one string per class history. */
export function toCloud(data: AppData): { main: string; history: Record<string, string> } {
  const { battleHistory, ...rest } = data
  const history: Record<string, string> = {}
  for (const [cid, list] of Object.entries(battleHistory)) if (list.length) history[cid] = JSON.stringify(list)
  return { main: JSON.stringify({ ...rest, battleHistory: {} }), history }
}

/** Reads a cloud record; null when there isn't one yet (or it can't be read). */
export function fromCloud(doc: CloudDoc): AppData | null {
  if (!doc.main) return null
  try {
    const main = JSON.parse(doc.main) as AppData
    const battleHistory: AppData['battleHistory'] = {}
    for (const [cid, json] of Object.entries(doc.history)) {
      try {
        battleHistory[cid] = JSON.parse(json)
      } catch {
        /* skip a damaged history */
      }
    }
    return parseBackup(JSON.stringify({ ...main, battleHistory }))
  } catch {
    return null
  }
}

/** UTF-8 size of a string. */
export const byteSize = (s: string) => new Blob([s]).size

export interface LocalItem {
  id: string
  name: string
  /** Students / questions / elements. */
  count: number
  /** Past battles (classes only). */
  battles: number
  /** Something with this id is already in the account (importing replaces it). */
  inAccount: boolean
  /** The sample class every new device starts with. */
  demo: boolean
}

export interface LocalItems {
  classes: LocalItem[]
  questionSets: LocalItem[]
  elementSets: LocalItem[]
}

export function localItems(local: AppData, account: AppData): LocalItems {
  const has = (list: { id: string }[], id: string) => list.some((x) => x.id === id)
  return {
    classes: local.classes.map((c) => ({
      id: c.id, name: c.name, count: c.students.length, battles: local.battleHistory[c.id]?.length ?? 0,
      inAccount: has(account.classes, c.id), demo: c.name === DEMO_CLASS_NAME,
    })),
    questionSets: local.questionSets.map((s) => ({
      id: s.id, name: s.name, count: s.questions.length, battles: 0, inAccount: has(account.questionSets, s.id), demo: false,
    })),
    elementSets: local.elementSets.map((s) => ({
      id: s.id, name: s.name, count: s.elements.length, battles: 0, inAccount: has(account.elementSets, s.id), demo: false,
    })),
  }
}

/** Ticked by default: everything that isn't in the account yet, except the sample class. */
export const defaultPick = (item: LocalItem) => !item.inAccount && !item.demo

/** True when this device has something worth offering to move into the account. */
export function hasNewLocal(local: AppData, account: AppData): boolean {
  const items = localItems(local, account)
  return [...items.classes, ...items.questionSets, ...items.elementSets].some(defaultPick)
}

export interface Pick {
  classes: string[]
  questionSets: string[]
  elementSets: string[]
}

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]

/**
 * Copies the chosen classes and sets from this device into the account. A class brings its
 * running question round, team battle and battle history along. Same id = replaced.
 */
export function mergeLocal(account: AppData, local: AppData, pick: Pick): AppData {
  const out: AppData = {
    ...account,
    classes: [...account.classes],
    questionSets: [...account.questionSets],
    elementSets: [...account.elementSets],
    rounds: { ...account.rounds },
    battles: { ...account.battles },
    battleHistory: { ...account.battleHistory },
  }
  const wasEmpty = account.classes.length === 0

  for (const c of local.classes.filter((x) => pick.classes.includes(x.id))) {
    out.classes = upsert(out.classes, c)
    for (const key of ['rounds', 'battles', 'battleHistory'] as const) {
      const map = out[key] as Record<string, unknown>
      const from = (local[key] as Record<string, unknown>)[c.id]
      if (from) map[c.id] = from
      else delete map[c.id]
    }
  }
  for (const s of local.questionSets.filter((x) => pick.questionSets.includes(x.id))) out.questionSets = upsert(out.questionSets, s)
  for (const s of local.elementSets.filter((x) => pick.elementSets.includes(x.id))) out.elementSets = upsert(out.elementSets, s)

  // A fresh account takes this device's spin settings and current choices too.
  if (wasEmpty && pick.classes.length) {
    out.skipTested = local.skipTested
    out.shareAll = local.shareAll
    out.mode = local.mode
    if (local.activeClassId && pick.classes.includes(local.activeClassId)) out.activeClassId = local.activeClassId
  }
  if (!out.activeClassId) out.activeClassId = out.classes[0]?.id ?? null
  if (!out.activeQuestionSetId && local.activeQuestionSetId && pick.questionSets.includes(local.activeQuestionSetId)) {
    out.activeQuestionSetId = local.activeQuestionSetId
  }
  // A round only makes sense with its question set in the account.
  for (const [cid, r] of Object.entries(out.rounds)) if (!out.questionSets.some((s) => s.id === r.setId)) delete out.rounds[cid]
  return out
}
