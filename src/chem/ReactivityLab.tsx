import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Phase, Scene } from '../data/organic'
import { SceneCanvas } from '../components/organic/SceneCanvas'
import { Equation } from '../components/organic/shared'
import { CLEAR, ION_COLOR, METALS, SERIES, SOLUTIONS, type Metal, type Solution } from './data'
import { balance, ionFormula, writeEquation } from './formula'
import { COMMON, sfx, useL, useScore, type Txt } from './kit'
import { F, ScoreChip, Verdict } from './ui'

/*
 * Reactivity series lab: pick a metal and a solution, the class predicts, then the 3-D tube
 * (the organic lab's engine) shows what happens. Everything — whether it reacts, the balanced
 * equation, what you see — follows from the series K Na Ca Mg Al Zn Fe Pb (H) Cu Ag Au.
 */

const RUN_MS = 3800

const S = {
  series: { vi: 'Dãy hoạt động hoá học', en: 'Reactivity series' },
  mnemonic: { vi: '← mạnh hơn · yếu hơn →', en: '← more reactive · less reactive →' },
  metal: { vi: 'Kim loại', en: 'Metal' },
  solution: { vi: 'Dung dịch', en: 'Solution' },
  predict: { vi: 'Cả lớp dự đoán:', en: 'Class prediction:' },
  yes: { vi: 'Có phản ứng', en: 'It reacts' },
  no: { vi: 'Không phản ứng', en: 'No reaction' },
  run: { vi: 'Làm thí nghiệm', en: 'Run the experiment' },
  running: { vi: 'Đang quan sát…', en: 'Watching…' },
  predRight: { vi: 'Dự đoán đúng!', en: 'Prediction right!' },
  predWrong: { vi: 'Dự đoán chưa đúng.', en: 'The prediction was wrong.' },
  observe: { vi: 'Hiện tượng', en: 'What we see' },
  why: { vi: 'Giải thích', en: 'Why' },
  nothing: { vi: 'Không có hiện tượng gì xảy ra.', en: 'Nothing happens.' },
  acidObs: { vi: '{m} tan dần, sủi bọt khí không màu (khí H2).', en: '{m} slowly dissolves and colourless gas bubbles off (H2).' },
  saltObs: { vi: 'Có lớp kim loại {n} {c} bám lên bề mặt {m}.', en: 'A layer of {n} metal ({c}) forms on the {m}.' },
  fade: { vi: 'Màu xanh lam của dung dịch nhạt dần.', en: 'The blue colour of the solution fades.' },
  turnsBlue: { vi: 'Dung dịch chuyển dần sang màu xanh lam.', en: 'The solution slowly turns blue.' },
  turnsGreen: { vi: 'Dung dịch có màu lục nhạt (muối sắt(II)).', en: 'The solution turns pale green (iron(II) salt).' },
  whyAcid: { vi: '{m} đứng trước H trong dãy hoạt động, nên đẩy được H ra khỏi dung dịch acid.', en: '{m} comes before H in the series, so it pushes hydrogen out of the acid.' },
  whyAcidNo: { vi: '{m} đứng sau H trong dãy hoạt động, nên không đẩy được H ra khỏi acid.', en: '{m} comes after H in the series, so it cannot push hydrogen out of the acid.' },
  whySalt: { vi: '{m} đứng trước {n} trong dãy hoạt động, nên đẩy được {n} ra khỏi dung dịch muối.', en: '{m} comes before {n} in the series, so it pushes {n} out of its salt solution.' },
  whySaltNo: { vi: '{m} đứng sau {n} trong dãy hoạt động, nên không đẩy được {n} ra khỏi muối.', en: '{m} comes after {n} in the series, so it cannot push {n} out of its salt.' },
  same: { vi: 'Cùng một kim loại — chọn dung dịch khác nhé.', en: 'Same metal — pick another solution.' },
  table: { vi: 'Bảng kết quả của lớp', en: 'Class results' },
  splint: { vi: 'Đưa que đóm đang cháy lại gần', en: 'Bring a burning splint' },
} satisfies Record<string, Txt>

const COLOR_NAME: Record<string, Txt> = {
  Cu: { vi: 'màu đỏ', en: 'red-brown' },
  Ag: { vi: 'màu trắng bạc', en: 'silvery white' },
  Fe: { vi: 'màu xám', en: 'grey' },
  Zn: { vi: 'màu xám', en: 'grey' },
}

interface Outcome {
  reacts: boolean
  eq: { left: string; right: string } | null
  scene: Scene
  observe: string[]
  why: string
}

const pos = (s: string) => SERIES.indexOf(s)

function outcome(m: Metal, sol: Solution, L: (t: Txt, v?: Record<string, string | number>) => string): Outcome {
  const isAcid = sol.cation === 'H'
  const reacts = pos(m.symbol) < pos(sol.cation)
  const solid = { label: m.symbol, shape: m.shape, color: m.color, dissolves: reacts && isAcid }
  if (!reacts) {
    return {
      reacts,
      eq: null,
      scene: { kind: 'tube', liquid: { label: sol.f, color: sol.color }, solid: { ...solid, dissolves: false } },
      observe: [L(S.nothing)],
      why: L(isAcid ? S.whyAcidNo : S.whySaltNo, { m: m.symbol, n: sol.cation }),
    }
  }
  const salt = ionFormula({ f: m.symbol, charge: m.charge, name: '' }, sol.anion)
  const freed = isAcid ? 'H2' : sol.cation
  const left = [m.symbol, sol.f]
  const right = [salt, freed]
  const coefs = balance(left, right) ?? [1, 1, 1, 1]
  const [l, r] = writeEquation(left, right, coefs).split(' → ')
  const after = ION_COLOR[m.symbol] ?? CLEAR
  const observe: string[] = []
  if (isAcid) observe.push(L(S.acidObs, { m: m.symbol }))
  else observe.push(L(S.saltObs, { n: sol.cation, c: L(COLOR_NAME[sol.cation] ?? COLOR_NAME.Fe), m: m.symbol }))
  if (ION_COLOR[m.symbol] === ION_COLOR.Cu) observe.push(L(S.turnsBlue))
  else if (sol.cation === 'Cu') observe.push(L(S.fade))
  if (m.symbol === 'Fe') observe.push(L(S.turnsGreen))
  return {
    reacts,
    eq: { left: l, right: r },
    scene: { kind: 'tube', liquid: { label: sol.f, color: sol.color, after }, solid, bubbles: isAcid, splint: isAcid },
    observe,
    why: L(isAcid ? S.whyAcid : S.whySalt, { m: m.symbol, n: sol.cation }),
  }
}

function Chip({ active, disabled, onClick, children }: { active: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`rx-chip${active ? ' is-on' : ''}`} aria-pressed={active} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}

export function ReactivityLab() {
  const L = useL()
  const score = useScore()
  const [metalId, setMetalId] = useState('Zn')
  const [solId, setSolId] = useState('CuSO4')
  const [guess, setGuess] = useState<boolean | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [popped, setPopped] = useState(false)
  const [found, setFound] = useState<Record<string, boolean>>({})
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const metal = METALS.find((m) => m.symbol === metalId)!
  const sol = SOLUTIONS.find((s) => s.id === solId)!
  const same = metal.symbol === sol.cation
  const out = useMemo(() => outcome(metal, sol, L), [metal, sol, L])

  const reset = () => {
    window.clearTimeout(timer.current)
    setPhase('idle')
    setGuess(null)
    setPopped(false)
  }

  const run = () => {
    setPhase('running')
    sfx.lock()
    timer.current = window.setTimeout(() => {
      setPhase('done')
      setFound((f) => ({ ...f, [`${metal.symbol}|${sol.id}`]: out.reacts }))
      if (guess !== null) {
        if (guess === out.reacts) {
          sfx.right()
          score.right(10)
        } else {
          sfx.wrong()
          score.wrong()
        }
      }
    }, RUN_MS)
  }

  const busy = phase === 'running'

  return (
    <div className="cx-game rx">
      <div className="rx-series" aria-label={L(S.series)}>
        <span className="rx-series__title">{L(S.series)}</span>
        <ol>
          {SERIES.map((s) => (
            <li key={s} className={`${s === metal.symbol ? 'is-metal' : ''}${s === sol.cation ? ' is-ion' : ''}${s === 'H' ? ' is-h' : ''}`}>
              {s === 'H' ? '(H)' : s}
            </li>
          ))}
        </ol>
        <span className="rx-series__hint">{L(S.mnemonic)}</span>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>

      <div className="rx-main">
        <div className="rx-pick">
          <span className="chalk-label">{L(S.metal)}</span>
          <div className="rx-chips">
            {METALS.map((m) =>
              <Chip key={m.symbol} active={m.symbol === metalId} disabled={busy} onClick={() => { setMetalId(m.symbol); reset() }}>
                <i className="rx-dot" style={{ background: m.color }} />
                {m.symbol}
              </Chip>
            )}
          </div>
          <span className="chalk-label">{L(S.solution)}</span>
          <div className="rx-chips">{SOLUTIONS.map((s) => (
              <Chip key={s.id} active={s.id === solId} disabled={busy} onClick={() => { setSolId(s.id); reset() }}>
                <F f={s.f} />
              </Chip>
            ))}</div>

          {same ? (
            <p className="muted">{L(S.same)}</p>
          ) : phase === 'idle' ? (
            <>
              <span className="chalk-label">{L(S.predict)}</span>
              <div className="rx-chips">
                <Chip active={guess === true} onClick={() => setGuess(true)}>✓ {L(S.yes)}</Chip>
                <Chip active={guess === false} onClick={() => setGuess(false)}>✗ {L(S.no)}</Chip>
              </div>
              <button type="button" className="btn btn--solid" onClick={run}>
                🧪 {L(S.run)}
              </button>
            </>
          ) : phase === 'running' ? (
            <p className="rx-running">{L(S.running)}</p>
          ) : (
            <div className="rx-result">
              {guess !== null && <Verdict ok={guess === out.reacts}>{guess === out.reacts ? `🎉 ${L(S.predRight)}` : L(S.predWrong)}</Verdict>}
              {out.eq ? (
                <div className="rx-eq">
                  <Equation left={out.eq.left} right={out.eq.right} />
                </div>
              ) : (
                <div className="rx-eq rx-eq--none">✗ {L(S.no)}</div>
              )}
              <p>
                <b>{L(S.observe)}:</b> {out.observe.join(' ')}
              </p>
              <p>
                <b>{L(S.why)}:</b> {out.why}
              </p>
              <div className="cx-actions">
                {out.scene.kind === 'tube' && out.scene.splint && !popped && (
                  <button type="button" className="btn btn--small" onClick={() => (setPopped(true), sfx.lock())}>
                    🔥 {L(S.splint)}
                  </button>
                )}
                <button type="button" className="btn btn--small" onClick={reset}>
                  {L(COMMON.reset)}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lab-stage rx-stage">{!same && <SceneCanvas key={`${metal.symbol}|${sol.id}`} scene={out.scene} phase={phase} popped={popped} />}</div>

        <aside className="rx-table">
          <span className="chalk-label">{L(S.table)}</span>
          <table>
            <thead>
              <tr>
                <th />
                {SOLUTIONS.map((s) => (
                  <th key={s.id}>
                    <F f={s.f} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {METALS.map((m) => (
                <tr key={m.symbol}>
                  <th>{m.symbol}</th>
                  {SOLUTIONS.map((s) => {
                    const k = `${m.symbol}|${s.id}`
                    const v = found[k]
                    const isNow = m.symbol === metal.symbol && s.id === sol.id
                    return (
                      <td key={s.id} className={`${v === undefined ? '' : v ? 'is-yes' : 'is-no'}${isNow ? ' is-now' : ''}`}>
                        {m.symbol === s.cation ? '—' : v === undefined ? '' : v ? '✓' : '✗'}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </aside>
      </div>
    </div>
  )
}
