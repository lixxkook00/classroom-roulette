import { Fragment, useMemo, useState } from 'react'
import { BALANCE_EQUATIONS, type Level } from './data'
import { elementsIn, gcdAll, isBalanced, parseEquation, sideCounts } from './formula'
import { COMMON, pick, sfx, useL, useScore } from './kit'
import { F, LevelSeg, ScoreChip, Verdict } from './ui'

const S = {
  intro: { vi: 'Bấm ▲ ▼ để đổi hệ số trước mỗi chất. Bảng đếm nguyên tử bên dưới chuyển xanh khi hai vế bằng nhau.', en: 'Use ▲ ▼ to change the coefficient in front of each substance. The atom count below turns green when both sides match.' },
  atom: { vi: 'Nguyên tố', en: 'Element' },
  left: { vi: 'Vế trái', en: 'Left' },
  right: { vi: 'Vế phải', en: 'Right' },
  notSimplest: { vi: 'Đã cân bằng, nhưng hệ số chưa tối giản — chia cho {g} nhé!', en: 'Balanced, but not the smallest numbers — divide by {g}!' },
  balancedOk: { vi: 'Cân bằng rồi! Số nguyên tử mỗi nguyên tố ở hai vế bằng nhau.', en: 'Balanced! Every element has the same number of atoms on both sides.' },
  notBalanced: { vi: 'Chưa cân bằng: kiểm tra {els}.', en: 'Not balanced yet: check {els}.' },
  answerWas: { vi: 'Đáp án', en: 'Answer' },
  coefAria: { vi: 'Hệ số của {f}', en: 'Coefficient of {f}' },
} as const

const MAX_COEF = 16

export function BalanceGame() {
  const L = useL()
  const score = useScore()
  const [level, setLevel] = useState<Level>(1)
  const [eq, setEq] = useState(() => pick(BALANCE_EQUATIONS.filter((e) => e.level === 1)).eq)
  const parsed = useMemo(() => parseEquation(eq), [eq])
  const n = parsed.left.length + parsed.right.length
  const [coefs, setCoefs] = useState<number[]>(() => Array.from({ length: n }, () => 1))
  const [result, setResult] = useState<null | { ok: true } | { ok: 'almost'; g: number } | { ok: false; els: string[] }>(null)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [gaveUp, setGaveUp] = useState(false)

  const formulas = [...parsed.left, ...parsed.right]
  const els = elementsIn(formulas)
  const lc = sideCounts(parsed.left, coefs.slice(0, parsed.left.length))
  const rc = sideCounts(parsed.right, coefs.slice(parsed.left.length))
  const solved = result?.ok === true || gaveUp

  const next = (lv = level) => {
    const pool = BALANCE_EQUATIONS.filter((e) => e.level === lv && e.eq !== eq)
    const e = pick(pool).eq
    setEq(e)
    const p = parseEquation(e)
    setCoefs(Array.from({ length: p.left.length + p.right.length }, () => 1))
    setResult(null)
    setRevealed(new Set())
    setGaveUp(false)
  }

  const bump = (i: number, d: number) => {
    if (solved) return
    sfx.tick()
    setResult(null)
    setCoefs((c) => c.map((x, j) => (j === i ? Math.min(MAX_COEF, Math.max(1, x + d)) : x)))
  }

  const check = () => {
    if (isBalanced(parsed.left, parsed.right, coefs)) {
      const g = gcdAll(coefs)
      if (g > 1) {
        setResult({ ok: 'almost', g })
        sfx.lock()
        return
      }
      setResult({ ok: true })
      sfx.right()
      score.right(Math.max(2, 10 * level - revealed.size * 3))
    } else {
      const bad = els.filter((e) => (lc[e] ?? 0) !== (rc[e] ?? 0))
      setResult({ ok: false, els: bad })
      sfx.wrong()
      score.wrong()
    }
  }

  const hint = () => {
    const wrong = parsed.coefs.map((c, i) => (c !== coefs[i] && !revealed.has(i) ? i : -1)).filter((i) => i >= 0)
    if (!wrong.length) return
    const i = wrong[0]
    setRevealed((r) => new Set(r).add(i))
    setCoefs((c) => c.map((x, j) => (j === i ? parsed.coefs[i] : x)))
    setResult(null)
  }

  const giveUp = () => {
    setCoefs(parsed.coefs.slice())
    setGaveUp(true)
    setResult(null)
    score.wrong()
  }

  const species = (f: string, i: number) => (
    <div key={i} className={`bal-sp${revealed.has(i) ? ' is-hinted' : ''}`}>
      <div className="bal-coef">
        <button type="button" className="bal-coef__btn" aria-label={`+1 · ${L(S.coefAria, { f })}`} onClick={() => bump(i, 1)} disabled={solved}>
          ▲
        </button>
        <span key={coefs[i]} className={`bal-coef__n${coefs[i] === 1 ? ' is-one' : ''}`} aria-label={L(S.coefAria, { f })}>
          {coefs[i]}
        </span>
        <button type="button" className="bal-coef__btn" aria-label={`−1 · ${L(S.coefAria, { f })}`} onClick={() => bump(i, -1)} disabled={solved || coefs[i] === 1}>
          ▼
        </button>
      </div>
      <span className="bal-f">
        <F f={f} />
      </span>
    </div>
  )

  return (
    <div className="cx-game">
      <div className="cx-bar">
        <LevelSeg
          label={L(COMMON.level)}
          value={level}
          onChange={(v) => {
            setLevel(v)
            next(v)
          }}
          options={[
            { v: 1 as Level, label: L(COMMON.easy) },
            { v: 2 as Level, label: L(COMMON.medium) },
            { v: 3 as Level, label: L(COMMON.hard) },
          ]}
        />
        <p className="cx-intro">{L(S.intro)}</p>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>

      <div className={`bal-eq${result?.ok === true ? ' is-solved' : ''}`}>
        {parsed.left.map((f, i) => (
          <Fragment key={`l${i}`}>
            {i > 0 && <span className="bal-plus">+</span>}
            {species(f, i)}
          </Fragment>
        ))}
        <span className="bal-arrow">{parsed.arrow === '⇌' ? '⇌' : '⟶'}</span>
        {parsed.right.map((f, i) => (
          <Fragment key={`r${i}`}>
            {i > 0 && <span className="bal-plus">+</span>}
            {species(f, parsed.left.length + i)}
          </Fragment>
        ))}
      </div>

      <table className="bal-table">
        <thead>
          <tr>
            <th>{L(S.atom)}</th>
            {els.map((e) => (
              <th key={e}>{e}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(['left', 'right'] as const).map((side) => (
            <tr key={side}>
              <th>{L(S[side])}</th>
              {els.map((e) => {
                const a = lc[e] ?? 0
                const b = rc[e] ?? 0
                const v = side === 'left' ? a : b
                return (
                  <td key={e} className={a === b ? 'is-even' : 'is-odd'}>
                    <span key={v} className="bal-count">
                      {v}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cx-feedback">
        {result?.ok === true && <Verdict ok>🎉 {L(COMMON.right)} {L(S.balancedOk)}</Verdict>}
        {result?.ok === 'almost' && <Verdict ok="almost">{L(S.notSimplest, { g: result.g })}</Verdict>}
        {result?.ok === false && <Verdict ok={false}>{L(S.notBalanced, { els: result.els.join(', ') })}</Verdict>}
        {gaveUp && <Verdict ok="almost">{L(S.answerWas)} ✓</Verdict>}
      </div>

      <div className="cx-actions">
        {!solved ? (
          <>
            <button type="button" className="btn btn--link btn--small" onClick={giveUp}>
              {L(COMMON.showAnswer)}
            </button>
            <button type="button" className="btn btn--small" onClick={hint}>
              💡 {L(COMMON.hint)}
            </button>
            <button type="button" className="btn btn--solid" onClick={check}>
              {L(COMMON.check)}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--solid" onClick={() => next()}>
            {L(COMMON.next)}
          </button>
        )}
      </div>
    </div>
  )
}
