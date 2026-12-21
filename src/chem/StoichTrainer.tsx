import { useState } from 'react'
import { Chem, Equation } from '../components/organic/shared'
import { useI18n } from '../i18n'
import { fmt, writeEquation } from './formula'
import { makeProblem } from './stoich'
import { COMMON, sfx, useL, useScore, type Txt } from './kit'
import { ScoreChip, Verdict } from './ui'

/*
 * "Tính theo phương trình hoá học": fresh problems every time, with the textbook's three steps
 * revealed one by one — moles of what you know → mole ratio from the equation → the answer.
 * Gas volumes use the KHTN standard conditions (25 °C, 1 bar): 24,79 L/mol.
 */

const S = {
  intro: { vi: 'Đọc đề, tính ra giấy rồi nhập đáp số. Bấm "Bước tiếp" để hiện lời giải từng bước. Thể tích khí ở đkc: 24,79 L/mol.', en: 'Read the problem, work it out, then type the answer. "Next step" reveals the solution one step at a time. Gas volume at standard conditions: 24.79 L/mol.' },
  answer: { vi: 'Đáp số', en: 'Answer' },
  step: { vi: 'Bước tiếp', en: 'Next step' },
  steps: { vi: 'Lời giải', en: 'Solution' },
  close: { vi: 'Gần đúng rồi — kiểm tra lại cách làm tròn.', en: 'Close — check your rounding.' },
  wrong: { vi: 'Chưa đúng. Xem gợi ý từng bước nhé!', en: 'Not right. Try the step-by-step hints!' },
  right: { vi: 'Chính xác! {x}', en: 'Correct! {x}' },
  placeholder: { vi: 'vd: 2,479', en: 'e.g. 2.479' },
} satisfies Record<string, Txt>

export function StoichTrainer() {
  const L = useL()
  const { locale } = useI18n()
  const score = useScore()
  const [p, setP] = useState(() => makeProblem(L, locale))
  const [input, setInput] = useState('')
  const [shown, setShown] = useState(0)
  const [res, setRes] = useState<null | 'right' | 'close' | 'wrong'>(null)

  const next = () => {
    setP(makeProblem(L, locale))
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
      setShown(3)
    } else if (err <= 0.05) {
      setRes('close')
      sfx.lock()
    } else {
      setRes('wrong')
      sfx.wrong()
      score.wrong()
    }
  }

  const [l, r] = writeEquation(p.t.left, p.t.right, p.coefs).split(' → ')

  return (
    <div className="cx-game st">
      <div className="cx-bar">
        <p className="cx-intro">{L(S.intro)}</p>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>
      <div className="st-main">
        <div className="st-problem">
          <p className="st-text">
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
            <label className="chalk-label" htmlFor="st-input">
              {L(S.answer)}
            </label>
            <input
              id="st-input"
              className="chalk-input st-input"
              inputMode="decimal"
              autoComplete="off"
              placeholder={L(S.placeholder)}
              value={input}
              onChange={(e) => (setInput(e.target.value), setRes(null))}
              disabled={res === 'right'}
            />
            <span className="st-unit">{p.unit}</span>
            {res === 'right' ? (
              <button type="submit" className="btn btn--solid">
                {L(COMMON.next)}
              </button>
            ) : (
              <button type="submit" className="btn btn--solid">
                {L(COMMON.check)}
              </button>
            )}
          </form>
          <div className="cx-feedback">
            {res === 'right' && <Verdict ok>🎉 {L(S.right, { x: `${fmt(p.answer, locale)} ${p.unit}` })}</Verdict>}
            {res === 'close' && <Verdict ok="almost">{L(S.close)}</Verdict>}
            {res === 'wrong' && <Verdict ok={false}>{L(S.wrong)}</Verdict>}
          </div>
        </div>

        <div className="st-steps">
          <div className="st-steps__head">
            <span className="chalk-label">{L(S.steps)}</span>
            {shown >= 2 && (
              <span className="st-eq">
                <Equation left={l} right={r} cond={p.t.cond} />
              </span>
            )}
          </div>
          <ol>
            {p.steps.map((s, i) => (
              <li key={i} className={i < shown ? 'is-shown' : ''}>
                {i < shown ? <Chem text={s} /> : '……'}
              </li>
            ))}
          </ol>
          <div className="cx-actions">
            {shown < p.steps.length && (
              <button type="button" className="btn btn--small" onClick={() => (setShown((n) => n + 1), sfx.tick())}>
                💡 {L(S.step)} ({shown + 1}/{p.steps.length})
              </button>
            )}
            <button type="button" className="btn btn--link btn--small" onClick={next}>
              {L(COMMON.next)}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
