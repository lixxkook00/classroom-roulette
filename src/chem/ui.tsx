import type { ReactNode } from 'react'
import { Species } from '../components/chemText'

export function ScoreChip({ points, streak, label }: { points: number; streak: number; label: string }) {
  return (
    <div className="cx-score" aria-live="polite">
      <span className="cx-score__label">{label}</span>
      <b key={points} className="cx-score__pts">
        {points}
      </b>
      {streak >= 2 && <span className="cx-score__streak">🔥{streak}</span>}
    </div>
  )
}

export function F({ f }: { f: string }) {
  return <Species text={f} />
}

export function LevelSeg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} type="button" className={`seg__btn${o.v === value ? ' seg__btn--on' : ''}`} aria-pressed={o.v === value} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Verdict({ ok, children }: { ok: boolean | 'almost'; children: ReactNode }) {
  return <div className={`cx-verdict cx-verdict--${ok === true ? 'ok' : ok === 'almost' ? 'almost' : 'no'}`}>{children}</div>
}
