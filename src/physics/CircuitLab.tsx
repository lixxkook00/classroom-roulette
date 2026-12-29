import { useState, type ReactNode } from 'react'
import { useI18n } from '../i18n'
import { useL, sfx, type Txt } from '../chem/kit'
import { LevelSeg } from '../chem/ui'
import { solveCircuit, type Layout } from './math'
import { CircuitScene3D } from './scenes/CircuitScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Circuit lab: battery, switch, ammeter and 1–3 loads (bulbs or resistors) in series, parallel or
 * mixed (R1 then R2 ∥ R3). Readings come from Ohm's law; bulbs glow with their power (rated 6 V – 3 W,
 * so 12 Ω) and burn out above twice their rating. Current dots move faster where more current flows.
 */

type Kind = 'bulb' | 'resistor'
interface Load {
  kind: Kind
  r: number
}

const VOLTAGES = [1.5, 3, 4.5, 6, 9, 12]
const BULB_R = 12
const BULB_P = 3
const R_STEPS = [2, 4, 6, 8, 10, 12, 15, 20, 30]

const S = {
  layout: { vi: 'Cách mắc', en: 'Layout' },
  series: { vi: 'Nối tiếp', en: 'Series' },
  parallel: { vi: 'Song song', en: 'Parallel' },
  mixed: { vi: 'Hỗn hợp', en: 'Mixed' },
  battery: { vi: 'Nguồn điện', en: 'Battery' },
  switchOn: { vi: 'Đóng khoá K', en: 'Close switch K' },
  switchOff: { vi: 'Mở khoá K', en: 'Open switch K' },
  bulb: { vi: 'Bóng đèn', en: 'Bulb' },
  resistor: { vi: 'Điện trở', en: 'Resistor' },
  add: { vi: '+ Thêm', en: '+ Add' },
  remove: { vi: 'Bớt', en: 'Remove' },
  rTotal: { vi: 'Điện trở tương đương', en: 'Total resistance' },
  iTotal: { vi: 'Cường độ dòng điện (ampe kế)', en: 'Current (ammeter)' },
  voltmeter: { vi: 'Vôn kế đo hai đầu {x}', en: 'Voltmeter across {x}' },
  tapLoad: { vi: 'Bấm vào một bóng đèn / điện trở để đặt vôn kế vào hai đầu nó.', en: 'Tap a bulb or resistor to put the voltmeter across it.' },
  open: { vi: 'Khoá K đang mở: mạch hở, không có dòng điện.', en: 'Switch K is open: no current flows.' },
  burnt: { vi: 'Đèn {x} cháy! Công suất vượt quá định mức (6 V – 3 W).', en: 'Bulb {x} burnt out! Its power is over the rating (6 V – 3 W).' },
  rule: {
    series: { vi: 'Nối tiếp: I như nhau ở mọi chỗ · U = U₁ + U₂ + … · R = R₁ + R₂ + …', en: 'Series: same I everywhere · U = U₁ + U₂ + … · R = R₁ + R₂ + …' },
    parallel: { vi: 'Song song: U như nhau · I = I₁ + I₂ + … · 1/R = 1/R₁ + 1/R₂ + …', en: 'Parallel: same U · I = I₁ + I₂ + … · 1/R = 1/R₁ + 1/R₂ + …' },
    mixed: { vi: 'Hỗn hợp: R = R₁ + (R₂ ∥ R₃) · dòng chia ở chỗ rẽ nhánh', en: 'Mixed: R = R₁ + (R₂ ∥ R₃) · the current splits at the junction' },
  } satisfies Record<Layout, Txt>,
  ohm: { vi: 'Định luật Ohm: I = U / R', en: 'Ohm’s law: I = U / R' },
  table: { vi: 'Từng phần tử', en: 'Each part' },
  power: { vi: 'Công suất', en: 'Power' },
} satisfies Record<string, Txt | Record<string, Txt>>

type Pt = [number, number]
const TOP = 110
const BOT = 410
const LEFT = 110
const RIGHT = 890
const MID = (TOP + BOT) / 2

/** Positions of the loads and the wires (with which current flows in them) for each layout. */
function geometry(layout: Layout, n: number) {
  const loads: { at: Pt; vertical: boolean }[] = []
  const wires: { pts: Pt[]; branch: number | null }[] = [] // branch null = main current
  if (layout === 'series' || n === 1) {
    const xs = Array.from({ length: n }, (_, i) => 330 + ((RIGHT - 330 - 100) * (i + 0.5)) / n)
    xs.forEach((x) => loads.push({ at: [x, TOP], vertical: false }))
    wires.push({ pts: [[LEFT, MID - 40], [LEFT, TOP], [RIGHT, TOP], [RIGHT, BOT], [LEFT, BOT], [LEFT, MID + 40]], branch: null })
  } else if (layout === 'parallel') {
    const xs = Array.from({ length: n }, (_, i) => 420 + ((RIGHT - 110 - 420) * i) / Math.max(1, n - 1))
    xs.forEach((x) => loads.push({ at: [x, MID], vertical: true }))
    wires.push({ pts: [[LEFT, MID - 40], [LEFT, TOP], [xs[0], TOP]], branch: null })
    wires.push({ pts: [[xs[0], BOT], [LEFT, BOT], [LEFT, MID + 40]], branch: null })
    xs.forEach((x, i) => {
      wires.push({ pts: i === 0 ? [[x, TOP], [x, BOT]] : [[xs[0], TOP], [x, TOP], [x, BOT], [xs[0], BOT]], branch: i })
    })
  } else {
    loads.push({ at: [320, TOP], vertical: false })
    const xs = Array.from({ length: n - 1 }, (_, i) => 560 + ((RIGHT - 110 - 560) * i) / Math.max(1, n - 2))
    xs.forEach((x) => loads.push({ at: [x, MID], vertical: true }))
    wires.push({ pts: [[LEFT, MID - 40], [LEFT, TOP], [xs[0], TOP]], branch: null })
    wires.push({ pts: [[xs[0], BOT], [LEFT, BOT], [LEFT, MID + 40]], branch: null })
    xs.forEach((x, i) => wires.push({ pts: i === 0 ? [[x, TOP], [x, BOT]] : [[xs[0], TOP], [x, TOP], [x, BOT], [xs[0], BOT]], branch: i + 1 }))
  }
  return { loads, wires }
}

const pathOf = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')

export function CircuitLab() {
  const L = useL()
  const { locale } = useI18n()
  const [layout, setLayout] = useState<Layout>('series')
  const [u, setU] = useState(6)
  const [closed, setClosed] = useState(true)
  const [loads, setLoads] = useState<Load[]>([
    { kind: 'bulb', r: BULB_R },
    { kind: 'bulb', r: BULB_R },
  ])
  const [sel, setSel] = useState(0)
  const [view, setView] = usePhysView()
  const f = (x: number, d = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  const n = loads.length
  const eff: Layout = layout === 'mixed' && n < 3 ? 'series' : layout
  const res = solveCircuit(eff, u, loads.map((l) => l.r), closed)
  const geo = geometry(eff, n)
  const name = (i: number) => `${loads[i].kind === 'bulb' ? 'Đ' : 'R'}${i + 1}`
  const burnt = loads.map((l, i) => l.kind === 'bulb' && res.parts[i].p > 2 * BULB_P)
  // A burnt bulb breaks its branch: solve again with it removed from the circuit.
  const anyBurnt = burnt.some(Boolean)
  const final = anyBurnt ? solveBroken(eff, u, loads, burnt, closed) : res

  const setLayoutSafe = (l: Layout) => {
    setLayout(l)
    if (l === 'mixed' && n < 3) setLoads((ls) => [...ls, ...Array.from({ length: 3 - ls.length }, () => ({ kind: 'resistor' as Kind, r: 6 }))])
  }
  const update = (i: number, patch: Partial<Load>) => setLoads((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  const stepR = (i: number, d: number) => {
    const k = R_STEPS.indexOf(loads[i].r)
    const next = R_STEPS[Math.max(0, Math.min(R_STEPS.length - 1, (k < 0 ? 4 : k) + d))]
    update(i, { r: next })
    sfx.tick()
  }

  const wireCurrent = (branch: number | null) => (branch === null ? final.i : (final.parts[branch]?.i ?? 0))

  const drawLoad = (i: number): ReactNode => {
    const { at, vertical } = geo.loads[i]
    const l = loads[i]
    const p = final.parts[i]
    const glow = l.kind === 'bulb' && !burnt[i] ? Math.min(1, p.p / BULB_P) : 0
    return (
      <g key={i} className={`cir-load${sel === i ? ' is-sel' : ''}${burnt[i] ? ' is-burnt' : ''}`} transform={`translate(${at[0]} ${at[1]})${vertical ? ' rotate(90)' : ''}`} onClick={() => setSel(i)} role="button" aria-label={`${name(i)} ${f(l.r)} Ω`}>
        <rect x={-55} y={-40} width={110} height={80} className="cir-hit" />
        {l.kind === 'bulb' ? (
          <>
            <circle r={60 * (0.4 + glow)} className="cir-glow" style={{ opacity: glow * 0.9 }} />
            <line x1={-55} y1={0} x2={-26} y2={0} className="cir-wire-stub" />
            <line x1={26} y1={0} x2={55} y2={0} className="cir-wire-stub" />
            <circle r={26} className="cir-bulb" style={{ fill: `rgba(255, 226, 120, ${glow * 0.85})` }} />
            <path d="M-18 -18L18 18M18 -18L-18 18" className="cir-bulb-x" />
          </>
        ) : (
          <>
            <line x1={-55} y1={0} x2={-32} y2={0} className="cir-wire-stub" />
            <line x1={32} y1={0} x2={55} y2={0} className="cir-wire-stub" />
            <rect x={-32} y={-13} width={64} height={26} rx={3} className="cir-res" />
          </>
        )}
        <g transform={vertical ? 'rotate(-90)' : undefined}>
          <text className="cir-label" x={vertical ? 46 : 0} y={vertical ? 6 : -36} textAnchor={vertical ? 'start' : 'middle'}>
            {name(i)} · {f(l.r)} Ω
          </text>
        </g>
      </g>
    )
  }

  return (
    <div className="cx-game cir">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.layout)}
          value={layout}
          onChange={setLayoutSafe}
          options={[
            { v: 'series' as const, label: L(S.series) },
            { v: 'parallel' as const, label: L(S.parallel) },
            { v: 'mixed' as const, label: L(S.mixed) },
          ]}
        />
        <div className="phys-field phys-field--row">
          <span className="chalk-label">{L(S.battery)}</span>
          <div className="seg">
            {VOLTAGES.map((v) => (
              <button key={v} type="button" className={`seg__btn${u === v ? ' seg__btn--on' : ''}`} aria-pressed={u === v} onClick={() => setU(v)}>
                {f(v, 1)} V
              </button>
            ))}
          </div>
        </div>
        <button type="button" className={`btn btn--small cir-switch-btn${closed ? ' is-on' : ''}`} onClick={() => (setClosed((c) => !c), sfx.lock())}>
          {closed ? L(S.switchOff) : L(S.switchOn)}
        </button>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="cir-main">
        {view === '3d' ? (
          <CircuitScene3D
            parts={loads.map((l, i) => ({ kind: l.kind, label: `${name(i)} · ${f(l.r)} Ω`, glow: l.kind === 'bulb' ? Math.min(1, final.parts[i].p / BULB_P) : 0, burnt: burnt[i] }))}
            places={geo.loads}
            wires={geo.wires.map((w) => ({ pts: w.pts, current: wireCurrent(w.branch) }))}
            closed={closed}
            cells={Math.max(1, Math.round(u / 1.5))}
            uLabel={`${f(u, 1)} V`}
            amps={final.i}
            ampLabel={`${f(final.i)} A`}
            sel={Math.min(sel, n - 1)}
            volts={final.parts[Math.min(sel, n - 1)]?.u ?? 0}
            voltLabel={`${f(final.parts[Math.min(sel, n - 1)]?.u ?? 0)} V`}
            onSelect={setSel}
            onToggle={() => (setClosed((c) => !c), sfx.lock())}
            label={`I = ${f(final.i)} A`}
            fallback={null}
          />
        ) : (
          <svg className="cir-svg" viewBox="0 0 1000 520" role="img" aria-label={`I = ${f(final.i)} A`}>
            {geo.wires.map((w, k) => (
              <path key={k} d={pathOf(w.pts)} className="cir-wire" />
            ))}
            {/* current dots: speed grows with the current */}
            {closed &&
              geo.wires.map((w, k) => {
                const cur = wireCurrent(w.branch)
                if (cur <= 1e-6) return null
                const len = w.pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w.pts[i][0], p[1] - w.pts[i][1]), 0)
                const dur = Math.max(0.6, len / (60 + cur * 220))
                const count = Math.max(2, Math.round(len / 70))
                return Array.from({ length: count }, (_, j) => (
                  <circle key={`${k}-${j}`} r={4.5} className="cir-dot">
                    <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${(-dur * j) / count}s`} path={pathOf(w.pts)} />
                  </circle>
                ))
              })}
            {/* battery */}
            <g className="cir-battery" transform={`translate(${LEFT} ${MID})`}>
              <line x1={-34} y1={-12} x2={34} y2={-12} className="cir-batt-long" />
              <line x1={-18} y1={12} x2={18} y2={12} className="cir-batt-short" />
              <line x1={0} y1={-40} x2={0} y2={-12} className="cir-wire" />
              <line x1={0} y1={12} x2={0} y2={40} className="cir-wire" />
              <text x={-44} y={-18} textAnchor="end" className="cir-label">
                +
              </text>
              <text x={-44} y={30} textAnchor="end" className="cir-label">
                −
              </text>
              <text x={44} y={6} className="cir-label cir-label--batt">
                {f(u, 1)} V
              </text>
            </g>
            {/* switch on the bottom wire */}
            <g className={`cir-switch${closed ? ' is-closed' : ''}`} transform={`translate(${(LEFT + 330) / 2 + 60} ${BOT})`} onClick={() => (setClosed((c) => !c), sfx.lock())} role="button" aria-label={closed ? L(S.switchOff) : L(S.switchOn)}>
              <rect x={-50} y={-50} width={100} height={70} className="cir-hit" />
              <rect x={-30} y={-3} width={60} height={6} className="cir-gap" />
              <circle cx={-28} cy={0} r={5} className="cir-node" />
              <circle cx={28} cy={0} r={5} className="cir-node" />
              <line x1={-28} y1={0} x2={28} y2={0} className="cir-lever" />
              <text y={-22} textAnchor="middle" className="cir-label">
                K
              </text>
            </g>
            {/* ammeter on the left of the top wire */}
            <g className="cir-meter" transform={`translate(${LEFT + 110} ${TOP})`}>
              <circle r={24} />
              <text y={8} textAnchor="middle">
                A
              </text>
              <text y={-34} textAnchor="middle" className="cir-reading">
                {f(final.i)} A
              </text>
            </g>
            {loads.map((_, i) => drawLoad(i))}
          </svg>
        )}

        <aside className="cir-side">
          <div className="cir-volt">
            <span className="cir-volt__label">{L(S.voltmeter, { x: name(Math.min(sel, n - 1)) })}</span>
            <b className="cir-volt__val">{f(final.parts[Math.min(sel, n - 1)]?.u ?? 0)} V</b>
            <span className="muted">{L(S.tapLoad)}</span>
          </div>
          <dl className="lens-nums">
            <div>
              <dt>{L(S.rTotal)}</dt>
              <dd>{final.rTotal === Infinity ? '∞' : `${f(final.rTotal)} Ω`}</dd>
            </div>
            <div>
              <dt>{L(S.iTotal)}</dt>
              <dd>{f(final.i)} A</dd>
            </div>
          </dl>
          {!closed && <p className="refr-note">{L(S.open)}</p>}
          {burnt.map((b, i) => b && <p key={i} className="refr-note is-tir">💥 {L(S.burnt, { x: name(i) })}</p>)}
          <table className="cir-table">
            <thead>
              <tr>
                <th>{L(S.table)}</th>
                <th>R</th>
                <th>U</th>
                <th>I</th>
                <th>P</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {loads.map((l, i) => (
                <tr key={i} className={sel === i ? 'is-sel' : ''} onClick={() => setSel(i)}>
                  <td>
                    <button type="button" className="cir-kind" onClick={() => update(i, { kind: l.kind === 'bulb' ? 'resistor' : 'bulb', r: l.kind === 'bulb' ? 6 : BULB_R })} title={L(l.kind === 'bulb' ? S.resistor : S.bulb)}>
                      {l.kind === 'bulb' ? '💡' : '▭'} {name(i)}
                    </button>
                  </td>
                  <td className="cir-r">
                    {l.kind === 'resistor' ? (
                      <>
                        <button type="button" onClick={() => stepR(i, -1)} aria-label="−">
                          −
                        </button>
                        {f(l.r)}
                        <button type="button" onClick={() => stepR(i, 1)} aria-label="+">
                          +
                        </button>
                      </>
                    ) : (
                      f(l.r)
                    )}
                  </td>
                  <td>{f(final.parts[i].u)}</td>
                  <td>{f(final.parts[i].i)}</td>
                  <td>{f(final.parts[i].p)}</td>
                  <td>
                    {n > 1 && !(layout === 'mixed' && n <= 3) && (
                      <button type="button" className="cir-x" onClick={() => (setLoads((ls) => ls.filter((_, j) => j !== i)), setSel(0))} aria-label={L(S.remove)}>
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {n < 3 && (
            <button type="button" className="btn btn--small" onClick={() => setLoads((ls) => [...ls, { kind: 'bulb', r: BULB_R }])}>
              {L(S.add)} 💡
            </button>
          )}
          <p className="muted">{L(S.rule[eff])}</p>
          <p className="muted">{L(S.ohm)}</p>
        </aside>
      </div>
    </div>
  )
}

/** Re-solves the circuit with burnt bulbs as open circuits (their branch carries nothing). */
function solveBroken(layout: Layout, u: number, loads: Load[], burnt: boolean[], closed: boolean) {
  const zero = { i: 0, u: 0, p: 0 }
  if (!closed) return solveCircuit(layout, u, loads.map((l) => l.r), false)
  if (layout === 'series' || loads.length === 1) {
    // One break stops everything; the broken bulb gets the full voltage across it.
    return { rTotal: Infinity, i: 0, parts: loads.map((_, i) => (burnt[i] ? { i: 0, u, p: 0 } : zero)) }
  }
  if (layout === 'parallel') {
    const alive = loads.map((l, i) => (burnt[i] ? null : l.r))
    const r = alive.filter((x): x is number => x !== null)
    if (!r.length) return { rTotal: Infinity, i: 0, parts: loads.map(() => ({ i: 0, u, p: 0 })) }
    const sol = solveCircuit('parallel', u, r, true)
    let k = 0
    return { ...sol, parts: alive.map((x) => (x === null ? { i: 0, u, p: 0 } : sol.parts[k++])) }
  }
  // mixed: R1 burnt → nothing flows; a branch burnt → solve with the rest.
  if (burnt[0]) return { rTotal: Infinity, i: 0, parts: loads.map((_, i) => (i === 0 ? { i: 0, u, p: 0 } : zero)) }
  const branches = loads.slice(1).map((l, i) => (burnt[i + 1] ? null : l.r))
  const alive = branches.filter((x): x is number => x !== null)
  if (!alive.length) return { rTotal: Infinity, i: 0, parts: loads.map((_, i) => (i === 0 ? zero : { i: 0, u, p: 0 })) }
  const sol = solveCircuit(alive.length > 1 ? 'mixed' : 'series', u, [loads[0].r, ...alive], true)
  let k = 1
  const up = sol.parts[1].u
  return { ...sol, parts: [sol.parts[0], ...branches.map((x) => (x === null ? { i: 0, u: up, p: 0 } : sol.parts[k++]))] }
}
