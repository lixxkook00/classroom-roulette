import { useState } from 'react'
import { useI18n } from '../i18n'
import { COMMON, pick, useL, sfx, useScore, type Txt } from '../chem/kit'
import { LevelSeg, ScoreChip, Verdict } from '../chem/ui'
import { netMoment } from './math'
import { LeverScene3D } from './scenes/LeverScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Balance the seesaw: pegs every 10 cm on each side of the pivot. The left side is set; place weights
 * on the right until the moments match: M = F·d with F = 10·m (N) and d in metres.
 */

const PEGS = 5
const STEP_M = 0.1
const STEP_PX = 74
const PIVOT: [number, number] = [500, 300]
const KGS = [1, 2, 3, 4, 5]

interface W {
  id: number
  pos: number // negative = left
  kg: number
}

const S = {
  intro: {
    vi: 'Bên trái đã có quả nặng. Chọn quả nặng ở khay rồi bấm vào một vị trí bên phải để đòn bẩy thăng bằng. Mỗi ô cách nhau 10 cm.',
    en: 'The left side is set. Pick a weight from the tray, then tap a spot on the right to balance the lever. Spots are 10 cm apart.',
  },
  level: { vi: 'Mức độ', en: 'Level' },
  free: { vi: 'Tự do', en: 'Free play' },
  tray: { vi: 'Khay quả nặng', en: 'Weights' },
  left: { vi: 'Moment bên trái', en: 'Left moment' },
  right: { vi: 'Moment bên phải', en: 'Right moment' },
  balanced: { vi: 'Thăng bằng! M trái = M phải.', en: 'Balanced! Left moment = right moment.' },
  heavyLeft: { vi: 'Lệch trái: cần tăng moment bên phải.', en: 'Tips left: the right side needs more moment.' },
  heavyRight: { vi: 'Lệch phải: moment bên phải đang lớn hơn.', en: 'Tips right: the right side has more moment.' },
  rule: { vi: 'Quy tắc moment: M = F·d. Đòn bẩy cân bằng khi tổng moment hai bên bằng nhau.', en: 'Moment rule: M = F·d. The lever balances when both sides have equal total moment.' },
  tip: { vi: 'Quả nặng gấp đôi chỉ cần đặt cách trục một nửa khoảng cách!', en: 'A weight twice as heavy needs only half the distance!' },
  clear: { vi: 'Bỏ hết bên phải', en: 'Clear the right side' },
  freeHint: { vi: 'Tự do: đặt quả nặng ở cả hai bên.', en: 'Free play: put weights on both sides.' },
} satisfies Record<string, Txt>

let uid = 1

/** A puzzle: a right-side solution is made first, then the left side is built with the same moment. */
function makePuzzle(level: 1 | 2): { left: W[]; tray: number[] } {
  for (let tries = 0; tries < 200; tries++) {
    const sol = Array.from({ length: level }, () => ({ pos: 1 + Math.floor(Math.random() * PEGS), kg: pick(KGS) }))
    const m = sol.reduce((s, w) => s + w.kg * w.pos, 0)
    const lefts: W[] = []
    if (level === 1) {
      const options = KGS.flatMap((kg) => (m % kg === 0 && m / kg <= PEGS && m / kg >= 1 && !(kg === sol[0].kg && m / kg === sol[0].pos) ? [{ kg, pos: m / kg }] : []))
      if (!options.length) continue
      const o = pick(options)
      lefts.push({ id: uid++, pos: -o.pos, kg: o.kg })
    } else {
      const a = { kg: pick(KGS), pos: 1 + Math.floor(Math.random() * PEGS) }
      const rest = m - a.kg * a.pos
      const options = KGS.flatMap((kg) => (rest > 0 && rest % kg === 0 && rest / kg <= PEGS && rest / kg !== a.pos ? [{ kg, pos: rest / kg }] : []))
      if (!options.length) continue
      const b = pick(options)
      lefts.push({ id: uid++, pos: -a.pos, kg: a.kg }, { id: uid++, pos: -b.pos, kg: b.kg })
    }
    return { left: lefts, tray: [...new Set([...sol.map((w) => w.kg), pick(KGS), pick(KGS)])].sort((x, y) => x - y) }
  }
  return { left: [{ id: uid++, pos: -2, kg: 3 }], tray: [1, 2, 3] }
}

export function LeverGame() {
  const L = useL()
  const { locale } = useI18n()
  const score = useScore()
  const [level, setLevel] = useState<1 | 2 | 0>(1)
  const [puzzle, setPuzzle] = useState(() => makePuzzle(1))
  const [right, setRight] = useState<W[]>([])
  const [kg, setKg] = useState<number>(puzzle.tray[0])
  const [solved, setSolved] = useState(false)
  const [view, setView] = usePhysView()
  const f = (x: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(x)

  const all = [...(level === 0 ? [] : puzzle.left), ...right]
  const net = netMoment(all.map((w) => ({ pos: w.pos * STEP_M, kg: w.kg })))
  const mLeft = -netMoment(all.filter((w) => w.pos < 0).map((w) => ({ pos: w.pos * STEP_M, kg: w.kg })))
  const mRight = netMoment(all.filter((w) => w.pos > 0).map((w) => ({ pos: w.pos * STEP_M, kg: w.kg })))
  const balanced = Math.abs(net) < 1e-9 && all.length > 0
  const tilt = Math.max(-14, Math.min(14, net * 2.2))
  const tray = level === 0 ? KGS : puzzle.tray

  const newPuzzle = (lv: 1 | 2 | 0 = level) => {
    const p = lv === 0 ? { left: [], tray: KGS } : makePuzzle(lv)
    setPuzzle(p)
    setRight([])
    setKg(p.tray[0])
    setSolved(false)
  }

  const place = (pos: number) => {
    if (solved) return
    if (level !== 0 && pos < 0) return
    const existing = all.filter((w) => w.pos === pos)
    const mine = right.filter((w) => w.pos === pos)
    if (existing.length >= 3 && !mine.length) return
    // Tapping a spot that already has your weight removes the top one.
    const next = mine.length && mine[mine.length - 1].kg === kg ? right.filter((w) => w.id !== mine[mine.length - 1].id) : existing.length < 3 ? [...right, { id: uid++, pos, kg }] : right
    setRight(next)
    sfx.tick()
    const n = netMoment([...(level === 0 ? [] : puzzle.left), ...next].map((w) => ({ pos: w.pos * STEP_M, kg: w.kg })))
    if (level !== 0 && Math.abs(n) < 1e-9) {
      setSolved(true)
      sfx.right()
      score.right(10 * level)
    }
  }

  return (
    <div className="cx-game lev">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.level)}
          value={level}
          onChange={(v) => {
            setLevel(v)
            newPuzzle(v)
          }}
          options={[
            { v: 1 as const, label: L(COMMON.easy) },
            { v: 2 as const, label: L(COMMON.hard) },
            { v: 0 as const, label: L(S.free) },
          ]}
        />
        <p className="cx-intro">{level === 0 ? L(S.freeHint) : L(S.intro)}</p>
        <ViewToggle view={view} onChange={setView} />
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>

      <div className="lev-main">
        {view === '3d' ? (
          <LeverScene3D
            weights={all.map((w) => ({ ...w, fixed: level !== 0 && puzzle.left.some((l) => l.id === w.id) }))}
            tilt={tilt}
            balanced={balanced}
            locked={(pos) => solved || (level !== 0 && pos < 0)}
            selectedKg={kg}
            onPlace={place}
            labels={{ left: `${L(S.left)}: ${f(mLeft)} N·m`, right: `${L(S.right)}: ${f(mRight)} N·m` }}
            label={`${L(S.left)} ${f(mLeft)} N·m, ${L(S.right)} ${f(mRight)} N·m`}
            fallback={null}
          />
        ) : (
          <svg className="lev-svg" viewBox="0 0 1000 420" role="img" aria-label={`${L(S.left)} ${f(mLeft)} N·m, ${L(S.right)} ${f(mRight)} N·m`}>
            <path className="lev-pivot" d={`M${PIVOT[0]} ${PIVOT[1] - 40} L${PIVOT[0] - 46} ${PIVOT[1] + 50} L${PIVOT[0] + 46} ${PIVOT[1] + 50} Z`} />
            <line className="lev-ground" x1={120} y1={PIVOT[1] + 52} x2={880} y2={PIVOT[1] + 52} />
            <g className={`lev-beam${balanced ? ' is-balanced' : ''}`} style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${PIVOT[0]}px ${PIVOT[1] - 40}px` }}>
              <rect x={PIVOT[0] - (PEGS + 0.6) * STEP_PX} y={PIVOT[1] - 50} width={(PEGS + 0.6) * 2 * STEP_PX} height={20} rx={6} />
              {Array.from({ length: PEGS * 2 + 1 }, (_, k) => k - PEGS).map((pos) =>
                pos === 0 ? null : (
                  <g key={pos} className={`lev-peg${level !== 0 && pos < 0 ? ' is-locked' : ''}`} onClick={() => place(pos)} role="button" aria-label={`${pos < 0 ? '←' : '→'} ${Math.abs(pos) * 10} cm`}>
                    <rect x={PIVOT[0] + pos * STEP_PX - 30} y={PIVOT[1] - 250} width={60} height={230} className="lev-peg__hit" />
                    <circle cx={PIVOT[0] + pos * STEP_PX} cy={PIVOT[1] - 40} r={5} />
                    <text x={PIVOT[0] + pos * STEP_PX} y={PIVOT[1] - 8} textAnchor="middle" className="lev-peg__num">
                      {Math.abs(pos)}
                    </text>
                  </g>
                ),
              )}
              {Array.from({ length: PEGS * 2 + 1 }, (_, k) => k - PEGS).map((pos) => {
                const stack = all.filter((w) => w.pos === pos)
                let y = PIVOT[1] - 50
                return stack.map((w) => {
                  const h = 22 + w.kg * 6
                  y -= h + 2
                  const isLeft = level !== 0 && puzzle.left.some((l) => l.id === w.id)
                  return (
                    <g key={w.id} className={`lev-weight${isLeft ? ' is-fixed' : ''}`} style={{ pointerEvents: 'none' }}>
                      <rect x={PIVOT[0] + pos * STEP_PX - 26} y={y} width={52} height={h} rx={5} />
                      <text x={PIVOT[0] + pos * STEP_PX} y={y + h / 2 + 6} textAnchor="middle">
                        {w.kg} kg
                      </text>
                    </g>
                  )
                })
              })}
            </g>
            <text className="lev-m" x={150} y={60}>
              {L(S.left)}: {f(mLeft)} N·m
            </text>
            <text className="lev-m" x={850} y={60} textAnchor="end">
              {L(S.right)}: {f(mRight)} N·m
            </text>
            <text className="lev-unit" x={500} y={PIVOT[1] + 80} textAnchor="middle">
              × 10 cm
            </text>
          </svg>
        )}

        <aside className="lev-side">
          <span className="chalk-label">{L(S.tray)}</span>
          <div className="lev-tray">
            {tray.map((k) => (
              <button key={k} type="button" className={`lev-tw${kg === k ? ' is-on' : ''}`} style={{ height: 34 + k * 6 }} onClick={() => setKg(k)} aria-pressed={kg === k}>
                {k} kg
              </button>
            ))}
          </div>
          <div className="cx-feedback">
            {balanced ? <Verdict ok>⚖️ {L(S.balanced)}</Verdict> : all.length > 0 && <Verdict ok="almost">{L(net < 0 ? S.heavyLeft : S.heavyRight)}</Verdict>}
          </div>
          <div className="lev-calc">
            {(['left', 'right'] as const).map((side) => {
              const ws = all.filter((w) => (side === 'left' ? w.pos < 0 : w.pos > 0))
              return (
                <p key={side}>
                  <b>{L(S[side])}</b>: {ws.length ? ws.map((w) => `${f(10 * w.kg)} N × ${f(Math.abs(w.pos) * STEP_M)} m`).join(' + ') : '0'} = <b>{f(side === 'left' ? mLeft : mRight)} N·m</b>
                </p>
              )
            })}
          </div>
          <p className="muted">{L(S.rule)}</p>
          <p className="muted">💡 {L(S.tip)}</p>
          <div className="cx-actions">
            {level !== 0 && !solved && right.length > 0 && (
              <button type="button" className="btn btn--link btn--small" onClick={() => setRight([])}>
                {L(S.clear)}
              </button>
            )}
            {(solved || level === 0) && (
              <button type="button" className="btn btn--solid" onClick={() => newPuzzle()}>
                {level === 0 ? L(COMMON.reset) : L(COMMON.next)}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
