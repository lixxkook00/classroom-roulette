import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useI18n } from '../i18n'
import { COMMON, useL, sfx, useScore, type Txt } from '../chem/kit'
import { ScoreChip, Verdict } from '../chem/ui'
import { LIQUIDS, MATERIALS, forces } from './math'
import { FloatScene3D } from './scenes/FloatScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Sink or float: a 10 cm cube (V = 1000 cm³ = 0.001 m³) of some material dropped into a liquid.
 * It floats when D(object) < D(liquid), with the submerged part V_chìm/V = D(vật)/D(lỏng); weight
 * P = 10·D·V and the buoyant force F_A = d·V_chìm are drawn to scale.
 */

type Guess = 'float' | 'sink'
const VOLUME = 0.001
const TANK = { x: 260, y: 130, w: 480, h: 330 }
const SURFACE = TANK.y + 60
const SIDE = 100 // px for 10 cm

const NAMES: Record<string, Txt> = {
  cork: { vi: 'Bần (nút chai)', en: 'Cork' },
  wood: { vi: 'Gỗ', en: 'Wood' },
  ice: { vi: 'Nước đá', en: 'Ice' },
  plastic: { vi: 'Nhựa PE', en: 'PE plastic' },
  brick: { vi: 'Gạch', en: 'Brick' },
  aluminium: { vi: 'Nhôm', en: 'Aluminium' },
  iron: { vi: 'Sắt', en: 'Iron' },
  gold: { vi: 'Vàng', en: 'Gold' },
  oil: { vi: 'Dầu ăn', en: 'Cooking oil' },
  water: { vi: 'Nước', en: 'Water' },
  saltwater: { vi: 'Nước muối', en: 'Salt water' },
  mercury: { vi: 'Thuỷ ngân', en: 'Mercury' },
}

const S = {
  object: { vi: 'Vật (khối lập phương 10 cm)', en: 'Object (10 cm cube)' },
  liquid: { vi: 'Chất lỏng', en: 'Liquid' },
  guess: { vi: 'Cả lớp đoán:', en: 'Class guess:' },
  float: { vi: '⬆ Nổi', en: '⬆ Floats' },
  sink: { vi: '⬇ Chìm', en: '⬇ Sinks' },
  drop: { vi: 'Thả vật vào', en: 'Drop it in' },
  again: { vi: 'Lấy vật ra', en: 'Take it out' },
  floats: { vi: 'Vật NỔI vì D vật < D chất lỏng.', en: 'It FLOATS because D(object) < D(liquid).' },
  sinks: { vi: 'Vật CHÌM vì D vật > D chất lỏng.', en: 'It SINKS because D(object) > D(liquid).' },
  part: { vi: 'Phần chìm: {p}% thể tích (= D vật / D lỏng).', en: 'Under the surface: {p}% of it (= D(object) / D(liquid)).' },
  weight: { vi: 'Trọng lượng P = 10·D·V', en: 'Weight P = 10·D·V' },
  buoy: { vi: 'Lực đẩy Archimedes F_A = d·V_chìm', en: 'Buoyant force F_A = d·V_submerged' },
  balance: { vi: 'Khi nổi cân bằng: F_A = P.', en: 'Floating at rest: F_A = P.' },
  net: { vi: 'P > F_A nên vật chìm xuống đáy.', en: 'P > F_A, so it sinks to the bottom.' },
  density: { vi: 'Khối lượng riêng', en: 'Density' },
  surprise: { vi: 'Bất ngờ chưa? Sắt nổi trên thuỷ ngân!', en: 'Surprised? Iron floats on mercury!' },
  iceOil: { vi: 'Nước đá nổi trên nước nhưng chìm trong dầu!', en: 'Ice floats on water but sinks in oil!' },
} satisfies Record<string, Txt>

export function FloatLab() {
  const L = useL()
  const { locale } = useI18n()
  const score = useScore()
  const [matId, setMatId] = useState('wood')
  const [liqId, setLiqId] = useState('water')
  const [guess, setGuess] = useState<Guess | null>(null)
  const [dropped, setDropped] = useState(false)
  const [settled, setSettled] = useState(false)
  const [view, setView] = usePhysView()
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const f = (x: number, d = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  const mat = MATERIALS.find((m) => m.id === matId)!
  const liq = LIQUIDS.find((l) => l.id === liqId)!
  const fr = forces(mat.rho, liq.rho, VOLUME)

  const reset = () => {
    window.clearTimeout(timer.current)
    setDropped(false)
    setSettled(false)
    setGuess(null)
  }

  const drop = () => {
    setDropped(true)
    sfx.lock()
    timer.current = window.setTimeout(() => {
      setSettled(true)
      if (guess) {
        if ((guess === 'float') === fr.floats) {
          sfx.right()
          score.right(10)
        } else {
          sfx.wrong()
          score.wrong()
        }
      }
    }, 1600)
  }

  // Resting position of the cube's top edge.
  const restTop = fr.floats ? SURFACE - SIDE * (1 - fr.frac) : TANK.y + TANK.h - SIDE - 4
  const top = dropped ? restTop : TANK.y - SIDE - 40
  const cx = TANK.x + TANK.w / 2
  // Force arrows share one scale per experiment: the bigger of P and the full buoyant force is 150 px.
  const k = 150 / Math.max(fr.weight, fr.fullBuoyancy)
  const scale = (N: number) => Math.max(14, N * k)
  const centre = top + SIDE / 2

  const chips = (items: readonly { id: string; rho: number }[], value: string, set: (id: string) => void) => (
    <div className="rx-chips">
      {items.map((m) => (
        <button key={m.id} type="button" className={`rx-chip${value === m.id ? ' is-on' : ''}`} aria-pressed={value === m.id} disabled={dropped && !settled} onClick={() => (set(m.id), reset())}>
          {L(NAMES[m.id])} <small>{f(m.rho, 0)}</small>
        </button>
      ))}
    </div>
  )

  return (
    <div className="cx-game flt">
      <div className="cx-bar">
        <p className="cx-intro">
          {L(S.density)} D (kg/m³) · {L(S.weight)} · {L(S.buoy)}
        </p>
        <ViewToggle view={view} onChange={setView} />
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>
      <div className="flt-main">
        <div className="flt-pick">
          <span className="chalk-label">{L(S.object)}</span>
          {chips(MATERIALS, matId, setMatId)}
          <span className="chalk-label">{L(S.liquid)}</span>
          {chips(LIQUIDS, liqId, setLiqId)}
          {!dropped ? (
            <>
              <span className="chalk-label">{L(S.guess)}</span>
              <div className="rx-chips">
                {(['float', 'sink'] as const).map((g) => (
                  <button key={g} type="button" className={`rx-chip${guess === g ? ' is-on' : ''}`} onClick={() => setGuess(g)}>
                    {L(S[g])}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn--solid" onClick={drop}>
                {L(S.drop)}
              </button>
            </>
          ) : (
            <button type="button" className="btn btn--small" onClick={reset} disabled={!settled}>
              {L(S.again)}
            </button>
          )}
        </div>

        {view === '3d' ? (
          <FloatScene3D
            matId={matId}
            matColor={mat.color}
            rhoObj={mat.rho}
            liqId={liqId}
            liqColor={liq.color}
            rhoLiq={liq.rho}
            dropped={dropped}
            settled={settled}
            weight={fr.weight}
            buoyancy={fr.buoyancy}
            fullBuoyancy={fr.fullBuoyancy}
            labels={{ p: `P = ${f(fr.weight)} N`, a: `F_A = ${f(fr.buoyancy)} N`, rho: `D = ${f(mat.rho, 0)}`, liquid: `${L(NAMES[liqId])} · D = ${f(liq.rho, 0)}` }}
            label={`${L(NAMES[matId])} · ${L(NAMES[liqId])}`}
            fallback={null}
          />
        ) : (
          <svg className="flt-svg" viewBox="0 0 1000 500" role="img" aria-label={`${L(NAMES[matId])} · ${L(NAMES[liqId])}`}>
            {/* liquid */}
            <rect x={TANK.x} y={SURFACE} width={TANK.w} height={TANK.y + TANK.h - SURFACE} style={{ fill: liq.color }} className="flt-liquid" />
            {dropped && <ellipse key={`${matId}${liqId}`} className="flt-splash" cx={cx} cy={SURFACE} rx={80} ry={8} />}
            <path className="flt-tank" d={`M${TANK.x} ${TANK.y} V${TANK.y + TANK.h} H${TANK.x + TANK.w} V${TANK.y}`} />
            <text className="flt-liqlabel" x={TANK.x + TANK.w - 14} y={TANK.y + TANK.h - 14} textAnchor="end">
              {L(NAMES[liqId])} · D = {f(liq.rho, 0)}
            </text>
            {/* the cube */}
            <g className={`flt-cube${dropped ? ' is-dropped' : ''}${settled && fr.floats ? ' is-bobbing' : ''}`} style={{ transform: `translateY(${top}px)`, '--fall': fr.floats ? '1.1s' : `${Math.max(0.6, 1.6 - mat.rho / 15000)}s` } as CSSProperties}>
              <rect x={cx - SIDE / 2} y={0} width={SIDE} height={SIDE} rx={6} style={{ fill: mat.color }} />
              <text x={cx - SIDE / 2 + 7} y={19} className="flt-cube__label">
                {f(mat.rho, 0)}
              </text>
            </g>
            {/* forces once it has settled */}
            {settled && (
              <g className="flt-forces">
                <line className="flt-arrow flt-arrow--p" x1={cx - 18} y1={centre} x2={cx - 18} y2={centre + scale(fr.weight)} />
                <path className="flt-head flt-head--p" d={`M${cx - 27} ${centre + scale(fr.weight) - 12} L${cx - 18} ${centre + scale(fr.weight)} L${cx - 9} ${centre + scale(fr.weight) - 12}`} />
                <text className="flt-flabel flt-flabel--p" x={cx - SIDE / 2 - 14} y={centre + scale(fr.weight)} textAnchor="end">
                  P = {f(fr.weight)} N
                </text>
                <line className="flt-arrow flt-arrow--a" x1={cx + 18} y1={centre} x2={cx + 18} y2={centre - scale(fr.buoyancy)} />
                <path className="flt-head flt-head--a" d={`M${cx + 9} ${centre - scale(fr.buoyancy) + 12} L${cx + 18} ${centre - scale(fr.buoyancy)} L${cx + 27} ${centre - scale(fr.buoyancy) + 12}`} />
                <text className="flt-flabel flt-flabel--a" x={cx + SIDE / 2 + 14} y={centre - scale(fr.buoyancy) + 8}>
                  F_A = {f(fr.buoyancy)} N
                </text>
              </g>
            )}
          </svg>
        )}

        <aside className="flt-side">
          {settled ? (
            <>
              {guess && <Verdict ok={(guess === 'float') === fr.floats}>{(guess === 'float') === fr.floats ? `🎉 ${L(COMMON.right)}` : L(COMMON.wrong)}</Verdict>}
              <p className="refr-note">
                <b>{L(fr.floats ? S.floats : S.sinks)}</b>
              </p>
              <p>
                D = {f(mat.rho, 0)} {fr.floats ? '<' : '>'} {f(liq.rho, 0)} kg/m³
              </p>
              {fr.floats && <p>{L(S.part, { p: f(fr.frac * 100, 0) })}</p>}
              <p className="muted">{L(fr.floats ? S.balance : S.net)}</p>
              {matId === 'iron' && liqId === 'mercury' && <p className="refr-note">✨ {L(S.surprise)}</p>}
              {matId === 'ice' && liqId === 'oil' && <p className="refr-note">✨ {L(S.iceOil)}</p>}
            </>
          ) : (
            <p className="muted">
              P = 10 × {f(mat.rho, 0)} × {f(VOLUME, 3)} = {f(fr.weight)} N
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}
