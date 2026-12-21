import { useCallback, useState } from 'react'
import { playCorrect, playLock, playTick, playWrong } from '../sound'
import { soundOn } from '../components/organic/labKit'
import type { Txt } from '../data/organic'

export type { Txt }
export { useL } from '../components/organic/labKit'

/** Sounds follow the mute switch on the spin screen. */
export const sfx = {
  tick: () => soundOn() && playTick(),
  lock: () => soundOn() && playLock(),
  right: () => soundOn() && playCorrect(),
  wrong: () => soundOn() && playWrong(),
}

/** Score and streak for a practice game. */
export function useScore() {
  const [s, set] = useState({ points: 0, streak: 0, best: 0, done: 0 })
  const right = useCallback((pts = 10) => set((x) => ({ points: x.points + pts + (x.streak >= 2 ? 5 : 0), streak: x.streak + 1, best: Math.max(x.best, x.streak + 1), done: x.done + 1 })), [])
  const wrong = useCallback(() => set((x) => ({ ...x, streak: 0, done: x.done + 1 })), [])
  return { ...s, right, wrong }
}

/** A formula with subscripts: "Al2(SO4)3" → Al₂(SO₄)₃ (no coefficient handling). */
/** Level picker shared by the games. */
/** Big verdict banner shown after Check. */
export function shuffle<T>(a: T[]): T[] {
  const b = a.slice()
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** Strings shared by several activities. */
export const COMMON = {
  check: { vi: 'Kiểm tra', en: 'Check' },
  next: { vi: 'Câu tiếp →', en: 'Next →' },
  hint: { vi: 'Gợi ý', en: 'Hint' },
  showAnswer: { vi: 'Xem đáp án', en: 'Show answer' },
  score: { vi: 'Điểm', en: 'Score' },
  level: { vi: 'Mức độ', en: 'Level' },
  easy: { vi: 'Dễ', en: 'Easy' },
  medium: { vi: 'Vừa', en: 'Medium' },
  hard: { vi: 'Khó', en: 'Hard' },
  right: { vi: 'Chính xác!', en: 'Correct!' },
  wrong: { vi: 'Chưa đúng — thử lại nhé!', en: 'Not yet — try again!' },
  reset: { vi: 'Làm lại', en: 'Reset' },
} satisfies Record<string, Txt>
