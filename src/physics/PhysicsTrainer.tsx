import { useState } from 'react'
import { Chem } from '../components/organic/shared'
import { useI18n } from '../i18n'
import { COMMON, sfx, useL, useScore, type Txt } from '../chem/kit'
import { LevelSeg, ScoreChip, Verdict } from '../chem/ui'
import { makePhysProblem, type Grade } from './problems'

/* Physics calculation practice: a new problem each time, steps revealed one at a time (same flow as Hoá học). */

const S = {
  intro: { vi: 'Đọc đề, tính ra giấy rồi nhập đáp số. Bấm "Bước tiếp" để hiện lời giải từng bước.', en: 'Read the problem, work it out, then type the answer. "Next step" reveals the solution one step at a time.' },
  grade: { vi: 'Lớp', en: 'Grade' },
  all: { vi: 'Tất cả', en: 'All' },
  answer: { vi: 'Đáp số', en: 'Answer' },
  step: { vi: 'Bước tiếp', en: 'Next step' },
  steps: { vi: 'Lời giải', en: 'Solution' },
  close: { vi: 'Gần đúng rồi — kiểm tra lại cách làm tròn.', en: 'Close — check your rounding.' },
  wrong: { vi: 'Chưa đúng. Xem gợi ý từng bước nhé!', en: 'Not right. Try the step-by-step hints!' },
  right: { vi: 'Chính xác! {x}', en: 'Correct! {x}' },
  placeholder: { vi: 'vd: 12,5', en: 'e.g. 12.5' },
} satisfies Record<string, Txt>

type G = 'all' | Grade

export function PhysicsTrainer() {
  const L = useL()
  const { locale } = useI18n()
  const score = useScore()
  const [grade, setGrade] = useState<G>('all')
  const grades = (g: G): Grade[] => (g === 'all' ? [7, 8, 9] : [g])
  const [p, setP] = useState(() => makePhysProblem(L, locale, grades('all')))
  const [input, setInput] = useState('')
  const [shown, setShown] = useState(0)
  const [res, setRes] = useState<null | 'right' | 'close' | 'wrong'>(null)
  const fmt = (x: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(x)

  const next = (g: G = grade) => {
    setP(makePhysProblem(L, locale, grades(g)))
    setInput('')
    setShown(0)
    setRes(null)
  }

  const check = () => {
    const v = Number(input.replace(/\s/g, '').replace(',', '.'))
    if (!Number.isFinite(v) || input.trim() === '') return
    const err = Math.abs(v - p.answer) / Math.max(1e-9, Math.abs(p.answer))
    if (err <= 0.01) {
      setRes('right')
      sfx.right()
      score.right(Math.max(4, 10 - shown * 3))
      setShown(p.steps.length)
    } else if (err <= 0.05) {
      setRes('close')
      sfx.lock()
    } else {
      setRes('wrong')
      sfx.wrong()
      score.wrong()
    }
  }

  return (
    <div className="cx-game st">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.grade)}
          value={grade}
          onChange={(g) => {
            setGrade(g)
            next(g)
          }}
          options={[
            { v: 'all' as G, label: L(S.all) },
            { v: 7 as G, label: `${L(S.grade)} 7` },
            { v: 8 as G, label: `${L(S.grade)} 8` },
            { v: 9 as G, label: `${L(S.grade)} 9` },
          ]}
        />
        <p className="cx-intro">{L(S.intro)}</p>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>
      <div className="st-main">
        <div className="st-problem">
          <p className="st-text">
            <span className="phys-grade">
              {L(S.grade)} {p.grade}
            </span>{' '}
            <Chem text={p.text} />
          </p>
          <form
            className="st-answer"
            onSubmit={(e) => {
              e.preventDefault()
              if (res === 'right') next()
              else check()
            }}
          >
            <label className="chalk-label" htmlFor="ph-input">
              {L(S.answer)}
            </label>
            <input id="ph-input" className="chalk-input st-input" inputMode="decimal" autoComplete="off" placeholder={L(S.placeholder)} value={input} onChange={(e) => (setInput(e.target.value), setRes(null))} disabled={res === 'right'} />
            <span className="st-unit">{p.unit}</span>
            <button type="submit" className="btn btn--solid">
              {res === 'right' ? L(COMMON.next) : L(COMMON.check)}
            </button>
          </form>
          <div className="cx-feedback">
            {res === 'right' && <Verdict ok>🎉 {L(S.right, { x: `${fmt(p.answer)} ${p.unit}` })}</Verdict>}
            {res === 'close' && <Verdict ok="almost">{L(S.close)}</Verdict>}
            {res === 'wrong' && <Verdict ok={false}>{L(S.wrong)}</Verdict>}
          </div>
        </div>
        <div className="st-steps">
          <div className="st-steps__head">
            <span className="chalk-label">{L(S.steps)}</span>
          </div>
          <ol>
            {p.steps.map((s, i) => (
              <li key={i} className={i < shown ? 'is-shown' : ''}>
                {i < shown ? s : '……'}
              </li>
            ))}
          </ol>
          <div className="cx-actions">
            {shown < p.steps.length && (
              <button type="button" className="btn btn--small" onClick={() => (setShown((n) => n + 1), sfx.tick())}>
                💡 {L(S.step)} ({shown + 1}/{p.steps.length})
              </button>
            )}
            <button type="button" className="btn btn--link btn--small" onClick={() => next()}>
              {L(COMMON.next)}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
