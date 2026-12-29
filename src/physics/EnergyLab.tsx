import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useI18n } from '../i18n'
import { useL, type Txt } from '../chem/kit'
import { G, energies } from './math'
import { EnergyScene3D } from './scenes/EnergyScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Energy half-pipe: a ball rolls in a U-shaped track h = A·s² (8 m wide, 4 m deep at the rims).
 * Simulated along the track (g = 10 m/s²): potential energy Wt = P·h = 10·m·h, kinetic energy
 * Wđ = ½·m·v². Without friction the total (cơ năng) never changes; with friction the lost part
 * becomes heat. Drag the ball to choose where it starts.
 */

const A = 0.25 // h = A·s², s in metres
const S_MAX = 4
const PX = 95 // px per metre
const ORIGIN: [number, number] = [430, 470] // bottom of the track on screen
const MU = 0.06

const S = {
  play: { vi: '▶ Thả bóng', en: '▶ Release' },
  pause: { vi: '❚❚ Dừng', en: '❚❚ Pause' },
  reset: { vi: '↺ Đặt lại', en: '↺ Reset' },
  mass: { vi: 'Khối lượng m = {m} kg', en: 'Mass m = {m} kg' },
  friction: { vi: 'Có ma sát', en: 'Friction' },
  drag: { vi: 'Kéo quả bóng lên cao rồi thả.', en: 'Drag the ball up, then release it.' },
  pe: { vi: 'Thế năng Wt', en: 'Potential Wt' },
  ke: { vi: 'Động năng Wđ', en: 'Kinetic Wđ' },
  heat: { vi: 'Nhiệt năng (do ma sát)', en: 'Heat (friction)' },
  total: { vi: 'Cơ năng W = Wt + Wđ', en: 'Mechanical W = Wt + Wđ' },
  height: { vi: 'Độ cao h', en: 'Height h' },
  speed: { vi: 'Tốc độ v', en: 'Speed v' },
  conserve: { vi: 'Không có ma sát: cơ năng được bảo toàn — thế năng giảm bao nhiêu thì động năng tăng bấy nhiêu.', en: 'No friction: mechanical energy is conserved — whatever potential energy is lost becomes kinetic.' },
  lose: { vi: 'Có ma sát: cơ năng giảm dần, phần mất đi chuyển thành nhiệt năng. Tổng năng lượng vẫn không đổi.', en: 'With friction: mechanical energy falls; the lost part turns into heat. The total energy stays the same.' },
  formulas: { vi: 'Wt = P·h = 10·m·h   ·   Wđ = ½·m·v²', en: 'Wt = P·h = 10·m·h   ·   Wđ = ½·m·v²' },
} satisfies Record<string, Txt>

const hOf = (s: number) => A * s * s
const toScreen = (s: number): [number, number] => [ORIGIN[0] + s * PX, ORIGIN[1] - hOf(s) * PX]

export function EnergyLab() {
  const L = useL()
  const { locale } = useI18n()
  const [m, setM] = useState(2)
  const [friction, setFriction] = useState(false)
  const [running, setRunning] = useState(false)
  const [start, setStart] = useState(-3.2)
  const [state, setState] = useState({ s: -3.2, v: 0, heat: 0 })
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const [view, setView] = usePhysView()
  const f = (x: number, d = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  // Physics step: integrate along the track in small sub-steps.
  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setState((st) => {
        let { s, v, heat } = st
        const sub = 8
        for (let k = 0; k < sub; k++) {
          const h = dt / sub
          const slope = 2 * A * s
          const cos = 1 / Math.sqrt(1 + slope * slope)
          const sin = slope * cos
          let a = -G * sin
          if (friction && Math.abs(v) > 1e-4) a -= Math.sign(v) * MU * G * cos
          const vNew = v + a * h
          // Friction can stop the ball, never push it back.
          const vFinal = friction && Math.sign(vNew) !== Math.sign(v) && Math.abs(v) > 1e-4 && Math.abs(slope) < MU ? 0 : vNew
          const ds = vFinal * cos * h
          if (friction) heat += MU * G * cos * m * Math.abs(vFinal) * h
          v = vFinal
          s = Math.max(-S_MAX, Math.min(S_MAX, s + ds))
        }
        // Keep the books exact: without friction the total is the starting energy.
        const e0 = G * m * hOf(start)
        const pe = G * m * hOf(s)
        if (!friction) {
          const ke = Math.max(0, e0 - pe)
          v = Math.sign(v || 1) * Math.sqrt((2 * ke) / m)
        } else if (pe + 0.5 * m * v * v + heat > e0) {
          const ke = Math.max(0, e0 - pe - heat)
          v = Math.sign(v) * Math.sqrt((2 * ke) / m)
        }
        return { s, v, heat }
      })
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [running, friction, m, start])

  const e = energies(m, hOf(state.s), state.v)
  const e0 = G * m * hOf(start)
  const scale = (x: number) => (e0 > 0 ? (x / e0) * 100 : 0)

  const reset = (s0 = start) => {
    setRunning(false)
    setState({ s: s0, v: 0, heat: 0 })
  }

  const onMove = (ev: RPointerEvent) => {
    if (!dragging.current || !svgRef.current) return
    const pt = svgRef.current.createSVGPoint()
    pt.x = ev.clientX
    pt.y = ev.clientY
    const mtx = svgRef.current.getScreenCTM()
    if (!mtx) return
    const p = pt.matrixTransform(mtx.inverse())
    const s = Math.max(-S_MAX * 0.95, Math.min(S_MAX * 0.95, (p.x - ORIGIN[0]) / PX))
    setStart(s)
    setState({ s, v: 0, heat: 0 })
  }

  const track = Array.from({ length: 81 }, (_, i) => toScreen(-S_MAX + (i / 80) * 2 * S_MAX))
  const ball = toScreen(state.s)
  const bars: [string, number, string][] = [
    [L(S.pe), e.pe, '#7fe0e8'],
    [L(S.ke), e.ke, '#ffb38f'],
    ...(friction ? ([[L(S.heat), state.heat, '#ff6b7a']] as [string, number, string][]) : []),
    [L(S.total), e.total, '#f6e27a'],
  ]

  return (
    <div className="cx-game nrg">
      <div className="cx-bar">
        <button type="button" className="btn btn--solid" onClick={() => setRunning((r) => !r)}>
          {running ? L(S.pause) : L(S.play)}
        </button>
        <button type="button" className="btn btn--small" onClick={() => reset()}>
          {L(S.reset)}
        </button>
        <label className="phys-slider">
          <span>{L(S.mass, { m })}</span>
          <input type="range" min={1} max={5} step={1} value={m} onChange={(ev) => (setM(Number(ev.target.value)), reset())} />
        </label>
        <label className="phys-check">
          <input type="checkbox" checked={friction} onChange={(ev) => (setFriction(ev.target.checked), reset())} /> {L(S.friction)}
        </label>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="nrg-main">
        {view === '3d' ? (
          <EnergyScene3D
            s={state.s}
            running={running}
            a={A}
            sMax={S_MAX}
            onDrag={(s) => {
              setStart(s)
              setState({ s, v: 0, heat: 0 })
            }}
            hLabel={`h = ${f(hOf(state.s), 2)} m`}
            hint={!running && state.v === 0 ? L(S.drag) : null}
            label={`h = ${f(hOf(state.s))} m, v = ${f(Math.abs(state.v))} m/s`}
            fallback={null}
          />
        ) : (
          <svg ref={svgRef} className="nrg-svg" viewBox="0 0 860 520" onPointerMove={onMove} onPointerUp={() => (dragging.current = false)} onPointerLeave={() => (dragging.current = false)} role="img" aria-label={`h = ${f(hOf(state.s))} m, v = ${f(Math.abs(state.v))} m/s`}>
            {[1, 2, 3, 4].map((h) => (
              <g key={h} className="nrg-grid">
                <line x1={20} y1={ORIGIN[1] - h * PX} x2={840} y2={ORIGIN[1] - h * PX} />
                <text x={24} y={ORIGIN[1] - h * PX - 6}>
                  {h} m
                </text>
              </g>
            ))}
            <path className="nrg-track" d={track.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')} />
            <line className="nrg-hline" x1={ball[0]} y1={ball[1]} x2={ball[0]} y2={ORIGIN[1]} />
            <text className="nrg-hlabel" x={ball[0] + 8} y={(ball[1] + ORIGIN[1]) / 2}>
              h = {f(hOf(state.s), 2)} m
            </text>
            <g
              className={`nrg-ball${running ? '' : ' is-grab'}`}
              onPointerDown={(ev) => {
                if (running) return
                dragging.current = true
                ;(ev.target as Element).setPointerCapture?.(ev.pointerId)
              }}
            >
              <circle cx={ball[0]} cy={ball[1] - 18} r={34} className="nrg-ball__hit" />
              <circle cx={ball[0]} cy={ball[1] - 18} r={18} className="nrg-ball__body" />
            </g>
            {!running && state.v === 0 && (
              <text className="nrg-hint" x={430} y={60} textAnchor="middle">
                {L(S.drag)}
              </text>
            )}
          </svg>
        )}

        <aside className="nrg-side">
          <div className="nrg-bars">
            {bars.map(([label, val, color]) => (
              <div key={label} className="nrg-bar">
                <div className="nrg-bar__track">
                  <i style={{ height: `${Math.min(100, scale(val))}%`, background: color }} />
                </div>
                <b>{f(val, 0)} J</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <dl className="lens-nums">
            <div>
              <dt>{L(S.height)}</dt>
              <dd>{f(hOf(state.s), 2)} m</dd>
            </div>
            <div>
              <dt>{L(S.speed)}</dt>
              <dd>{f(Math.abs(state.v), 1)} m/s</dd>
            </div>
          </dl>
          <p className="refr-note">{L(friction ? S.lose : S.conserve)}</p>
          <p className="muted">{L(S.formulas)}</p>
        </aside>
      </div>
    </div>
  )
}
