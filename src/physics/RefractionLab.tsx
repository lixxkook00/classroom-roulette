import { useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useI18n } from '../i18n'
import { useL, type Txt } from '../chem/kit'
import { LevelSeg } from '../chem/ui'
import { MEDIA, SPECTRUM, criticalAngle, nOf, refractAngle, type MediumId } from './math'
import { BoundaryScene3D, PrismScene3D } from './scenes/RefractionScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Refraction lab. "Mặt phân cách": a laser hits the boundary between two media; drag the laser to change
 * the angle of incidence. "Lăng kính": white light (or one colour) through a 60° glass prism, each colour
 * traced with its own refractive index so the spectrum fans out for real.
 */

const W = 1000
const H = 560
const CY = 280
const CX = 500
const R = 230
const DISPLAY_SPREAD = 7
/** Real glass spreads the colours by only ~1°, so the drawing widens the gaps, as textbook diagrams do. */
const shown = (n: number) => 1.517 + (n - 1.517) * DISPLAY_SPREAD

const S = {
  mode: { vi: 'Thí nghiệm', en: 'Experiment' },
  boundary: { vi: 'Mặt phân cách', en: 'Boundary' },
  prism: { vi: 'Lăng kính', en: 'Prism' },
  top: { vi: 'Môi trường tới', en: 'From' },
  bottom: { vi: 'Môi trường khúc xạ', en: 'Into' },
  swap: { vi: '⇅ Đổi chiều', en: '⇅ Swap' },
  angle: { vi: 'Góc tới i = {a}°', en: 'Angle of incidence i = {a}°' },
  drag: { vi: 'Kéo đèn laser để đổi góc tới.', en: 'Drag the laser to change the angle.' },
  medium: { air: { vi: 'Không khí', en: 'Air' }, water: { vi: 'Nước', en: 'Water' }, glass: { vi: 'Thuỷ tinh', en: 'Glass' }, diamond: { vi: 'Kim cương', en: 'Diamond' } } satisfies Record<MediumId, Txt>,
  i: { vi: 'Góc tới i', en: 'Angle of incidence i' },
  r: { vi: 'Góc khúc xạ r', en: 'Angle of refraction r' },
  ratio: { vi: 'sin i / sin r', en: 'sin i / sin r' },
  law: { vi: 'Định luật khúc xạ: n₁·sin i = n₂·sin r', en: 'Law of refraction: n₁·sin i = n₂·sin r' },
  tir: { vi: 'Phản xạ toàn phần! Góc tới lớn hơn góc giới hạn {c}°.', en: 'Total internal reflection! The angle is past the critical angle {c}°.' },
  critical: { vi: 'Góc giới hạn: {c}° (chỉ xảy ra khi đi từ môi trường chiết quang hơn sang kém hơn)', en: 'Critical angle: {c}° (only when going into a less dense medium)' },
  towards: { vi: 'Tia khúc xạ lệch lại gần pháp tuyến (r < i).', en: 'The ray bends towards the normal (r < i).' },
  away: { vi: 'Tia khúc xạ lệch xa pháp tuyến (r > i).', en: 'The ray bends away from the normal (r > i).' },
  straight: { vi: 'i = 0°: tia sáng đi thẳng, không bị lệch.', en: 'i = 0°: the ray goes straight through.' },
  same: { vi: 'Cùng một môi trường: tia sáng truyền thẳng.', en: 'Same medium: the light goes straight on.' },
  white: { vi: 'Ánh sáng trắng', en: 'White light' },
  laser: { vi: 'Laser đỏ', en: 'Red laser' },
  light: { vi: 'Nguồn sáng', en: 'Light' },
  prismAngle: { vi: 'Góc chiếu vào lăng kính: {a}°', en: 'Angle onto the prism: {a}°' },
  prismNote: {
    vi: 'Lăng kính tách ánh sáng trắng thành dải màu cầu vồng (sự tán sắc): tia tím lệch nhiều nhất, tia đỏ lệch ít nhất.',
    en: 'A prism splits white light into a rainbow (dispersion): violet bends the most, red the least.',
  },
  enlarged: { vi: '(Khoảng cách giữa các màu được vẽ phóng to cho dễ nhìn.)', en: '(The gaps between the colours are drawn wider so they are easy to see.)' },
  prismLaser: { vi: 'Ánh sáng một màu (laser) đi qua lăng kính chỉ bị lệch, không bị tách màu.', en: 'Light of one colour (a laser) is only bent by the prism, not split.' },
  normal: { vi: 'pháp tuyến', en: 'normal' },
  colors: { red: { vi: 'đỏ', en: 'red' }, orange: { vi: 'cam', en: 'orange' }, yellow: { vi: 'vàng', en: 'yellow' }, green: { vi: 'lục', en: 'green' }, blue: { vi: 'lam', en: 'blue' }, indigo: { vi: 'chàm', en: 'indigo' }, violet: { vi: 'tím', en: 'violet' } },
} satisfies Record<string, Txt | Record<string, Txt>>

type V = [number, number]
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]]
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1]
const norm = (a: V): V => mul(a, 1 / Math.hypot(a[0], a[1]))

/** Refracts direction d at a surface with unit normal nrm (pointing back towards the incoming side). */
function refract(d: V, nrm: V, n1: number, n2: number): V | null {
  const cosi = -dot(nrm, d)
  const eta = n1 / n2
  const k = 1 - eta * eta * (1 - cosi * cosi)
  if (k < 0) return null
  return norm(add(mul(d, eta), mul(nrm, eta * cosi - Math.sqrt(k))))
}

/** Where ray p + t·d first meets segment a–b (t > tiny), or null. */
function hit(p: V, d: V, a: V, b: V): { t: number; pt: V } | null {
  const e: V = [b[0] - a[0], b[1] - a[1]]
  const den = d[0] * e[1] - d[1] * e[0]
  if (Math.abs(den) < 1e-9) return null
  const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den
  const u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den
  return t > 1e-6 && u >= 0 && u <= 1 ? { t, pt: add(p, mul(d, t)) } : null
}

// 60° prism, apex up.
const PA: V = [500, 120]
const PB: V = [330, 120 + 170 * Math.sqrt(3)]
const PC: V = [670, 120 + 170 * Math.sqrt(3)]
const EDGES: [V, V][] = [
  [PA, PB],
  [PB, PC],
  [PC, PA],
]
const outward = (a: V, b: V): V => {
  const n = norm([b[1] - a[1], a[0] - b[0]])
  const mid = mul(add(a, b), 0.5)
  const c = mul(add(add(PA, PB), PC), 1 / 3)
  return dot(n, [mid[0] - c[0], mid[1] - c[1]]) > 0 ? n : mul(n, -1)
}

function tracePrism(n: number, incidenceDeg: number) {
  // Entry point: middle of the left face; incoming direction set by the angle to that face's normal.
  const [a, b] = EDGES[0]
  const entry = add(a, mul([b[0] - a[0], b[1] - a[1]], 0.5))
  const nOut = outward(a, b)
  const th = (incidenceDeg * Math.PI) / 180
  // Rotate the inward normal by the incidence angle (light comes from lower left, heading up-right).
  const inward = mul(nOut, -1)
  const d0 = norm([inward[0] * Math.cos(th) - inward[1] * Math.sin(-th), inward[0] * Math.sin(-th) + inward[1] * Math.cos(th)])
  const start = add(entry, mul(d0, -420))
  const d1 = refract(d0, nOut, 1, n)
  if (!d1) return { pts: [start, entry] as V[], out: null }
  let best: { t: number; pt: V; e: number } | null = null
  EDGES.forEach(([p, q], i) => {
    if (i === 0) return
    const h = hit(entry, d1, p, q)
    if (h && (!best || h.t < best.t)) best = { ...h, e: i }
  })
  if (!best) return { pts: [start, entry] as V[], out: null }
  const b2 = best as { t: number; pt: V; e: number }
  const [p, q] = EDGES[b2.e]
  // Leaving the glass: the normal must point back into the prism (against the ray).
  const d2 = refract(d1, mul(outward(p, q), -1), n, 1)
  const end = d2 ? add(b2.pt, mul(d2, 600)) : null
  return { pts: [start, entry, b2.pt] as V[], out: end }
}

export function RefractionLab() {
  const L = useL()
  const { locale } = useI18n()
  const [mode, setMode] = useState<'boundary' | 'prism'>('boundary')
  const [top, setTop] = useState<MediumId>('air')
  const [bottom, setBottom] = useState<MediumId>('water')
  const [iDeg, setIDeg] = useState(40)
  const [white, setWhite] = useState(true)
  const [prismDeg, setPrismDeg] = useState(48)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const [view, setView] = usePhysView()
  const f = (x: number, d = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  const n1 = nOf(top)
  const n2 = nOf(bottom)
  const r = refractAngle(n1, n2, iDeg)
  const crit = criticalAngle(n1, n2)
  const rad = (x: number) => (x * Math.PI) / 180
  const src: V = [CX - R * Math.sin(rad(iDeg)), CY - R * Math.cos(rad(iDeg))]
  const refl: V = [CX + R * Math.sin(rad(iDeg)), CY - R * Math.cos(rad(iDeg))]
  const refr: V | null = r === null ? null : [CX + R * Math.sin(rad(r)), CY + R * Math.cos(rad(r))]
  // Simple Fresnel-like brightness of the reflected ray: faint, stronger near grazing, full at TIR.
  const reflOpacity = r === null ? 1 : Math.min(0.85, 0.15 + Math.pow(iDeg / 90, 4) * 0.7)

  const onMove = (e: RPointerEvent) => {
    if (!dragging.current || !svgRef.current) return
    const pt = svgRef.current.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = svgRef.current.getScreenCTM()
    if (!m) return
    const p = pt.matrixTransform(m.inverse())
    const a = (Math.atan2(CX - p.x, CY - p.y) * 180) / Math.PI
    setIDeg(Math.round(Math.max(0, Math.min(85, a))))
  }

  const prismRays = useMemo(() => (white ? SPECTRUM.map((c) => ({ ...c, ...tracePrism(shown(c.n), prismDeg) })) : [{ ...SPECTRUM[0], ...tracePrism(SPECTRUM[0].n, prismDeg) }]), [white, prismDeg])

  const arc = (from: number, to: number, radius: number, down: boolean) => {
    // Angles measured from the normal; draw a small arc for the label.
    const p = (a: number) => [CX + radius * Math.sin(rad(a)), down ? CY + radius * Math.cos(rad(a)) : CY - radius * Math.cos(rad(a))]
    const [x1, y1] = p(from)
    const [x2, y2] = p(to)
    return `M${x1} ${y1} A${radius} ${radius} 0 0 ${down ? 0 : 1} ${x2} ${y2}`
  }

  const mediaSeg = (value: MediumId, set: (m: MediumId) => void, label: string) => (
    <div className="phys-field">
      <span className="chalk-label">{label}</span>
      <div className="rx-chips">
        {MEDIA.map((m) => (
          <button key={m.id} type="button" className={`rx-chip${value === m.id ? ' is-on' : ''}`} aria-pressed={value === m.id} onClick={() => set(m.id)}>
            {L(S.medium[m.id])} <small>n = {f(m.n, 2)}</small>
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="cx-game refr">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.mode)}
          value={mode}
          onChange={setMode}
          options={[
            { v: 'boundary' as const, label: L(S.boundary) },
            { v: 'prism' as const, label: L(S.prism) },
          ]}
        />
        {mode === 'boundary' ? (
          <label className="phys-slider">
            <span>{L(S.angle, { a: iDeg })}</span>
            <input type="range" min={0} max={85} value={iDeg} onChange={(e) => setIDeg(Number(e.target.value))} />
          </label>
        ) : (
          <>
            <LevelSeg
              label={L(S.light)}
              value={white ? 'w' : 'r'}
              onChange={(v) => setWhite(v === 'w')}
              options={[
                { v: 'w', label: L(S.white) },
                { v: 'r', label: L(S.laser) },
              ]}
            />
            <label className="phys-slider">
              <span>{L(S.prismAngle, { a: prismDeg })}</span>
              <input type="range" min={30} max={70} value={prismDeg} onChange={(e) => setPrismDeg(Number(e.target.value))} />
            </label>
          </>
        )}
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="refr-main">
        {view === '3d' ? (
          mode === 'boundary' ? (
            <BoundaryScene3D
              top={top}
              bottom={bottom}
              iDeg={iDeg}
              rDeg={r}
              reflOpacity={reflOpacity}
              onAngle={setIDeg}
              labels={{
                top: `${L(S.medium[top])} · n₁ = ${f(n1, 2)}`,
                bottom: `${L(S.medium[bottom])} · n₂ = ${f(n2, 2)}`,
                normal: L(S.normal),
                i: `i = ${iDeg}°`,
                r: r === null ? '' : `r = ${f(r)}°`,
              }}
              label={`i = ${iDeg}°, r = ${r === null ? '—' : f(r)}°`}
              fallback={null}
            />
          ) : (
            <PrismScene3D rays={prismRays.map((x) => ({ color: x.color, pts: x.pts, out: x.out }))} white={white} label={L(S.prism)} fallback={null} />
          )
        ) : (
          <svg ref={svgRef} className="refr-svg" viewBox={`0 0 ${W} ${H}`} onPointerMove={onMove} onPointerUp={() => (dragging.current = false)} onPointerLeave={() => (dragging.current = false)} role="img" aria-label={mode === 'boundary' ? `i = ${iDeg}°, r = ${r === null ? '—' : f(r)}°` : L(S.prism)}>
            <defs>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {mode === 'boundary' ? (
              <>
                <rect x={0} y={0} width={W} height={CY} className={`refr-medium refr-medium--${top}`} />
                <rect x={0} y={CY} width={W} height={H - CY} className={`refr-medium refr-medium--${bottom}`} />
                <text className="refr-mlabel" x={24} y={40}>
                  {L(S.medium[top])} · n₁ = {f(n1, 2)}
                </text>
                <text className="refr-mlabel" x={24} y={H - 24}>
                  {L(S.medium[bottom])} · n₂ = {f(n2, 2)}
                </text>
                <line className="refr-boundary" x1={0} y1={CY} x2={W} y2={CY} />
                <line className="refr-normal" x1={CX} y1={CY - R - 20} x2={CX} y2={CY + R + 20} />
                <text className="refr-nlabel" x={CX + 8} y={CY - R - 6}>
                  {L(S.normal)}
                </text>
                <line className="refr-ray" x1={src[0]} y1={src[1]} x2={CX} y2={CY} filter="url(#glow)" />
                <line className="refr-ray refr-ray--refl" x1={CX} y1={CY} x2={refl[0]} y2={refl[1]} style={{ opacity: reflOpacity }} filter="url(#glow)" />
                {refr && <line key={`${top}${bottom}`} className="refr-ray refr-ray--out" x1={CX} y1={CY} x2={refr[0]} y2={refr[1]} filter="url(#glow)" />}
                {iDeg > 2 && <path className="refr-arc" d={arc(-iDeg, 0, 70, false)} />}
                {iDeg > 2 && (
                  <text className="refr-alabel" x={CX - 40 * Math.sin(rad(iDeg / 2)) - 18} y={CY - 92 * Math.cos(rad(iDeg / 2))}>
                    i
                  </text>
                )}
                {refr && r !== null && r > 2 && <path className="refr-arc refr-arc--r" d={arc(0, r, 70, true)} />}
                {refr && r !== null && r > 2 && (
                  <text className="refr-alabel refr-alabel--r" x={CX + 40 * Math.sin(rad(r / 2)) + 8} y={CY + 100 * Math.cos(rad(r / 2))}>
                    r
                  </text>
                )}
                <g className="refr-laser" transform={`translate(${src[0]} ${src[1]}) rotate(${-iDeg + 90 + 0})`} onPointerDown={(e) => { dragging.current = true; (e.target as Element).setPointerCapture?.(e.pointerId) }}>
                  <rect x={-44} y={-14} width={56} height={28} rx={6} />
                  <circle cx={12} cy={0} r={5} className="refr-laser__dot" />
                  <circle cx={-16} cy={0} r={34} className="refr-laser__hit" />
                </g>
              </>
            ) : (
              <>
                <polygon className="refr-prism" points={`${PA.join(',')} ${PB.join(',')} ${PC.join(',')}`} />
                {prismRays.map((ray, k) => (
                  <g key={ray.id} className="refr-spec" style={{ animationDelay: `${k * 0.05}s` }}>
                    {k === 0 && <line className="refr-ray refr-ray--white" x1={ray.pts[0][0]} y1={ray.pts[0][1]} x2={ray.pts[1][0]} y2={ray.pts[1][1]} style={{ stroke: white ? '#fff' : ray.color }} filter="url(#glow)" />}
                    {ray.pts[2] && <line className="refr-ray refr-ray--inside" x1={ray.pts[1][0]} y1={ray.pts[1][1]} x2={ray.pts[2][0]} y2={ray.pts[2][1]} style={{ stroke: ray.color }} />}
                    {ray.out && ray.pts[2] && <line className="refr-ray refr-ray--spec" x1={ray.pts[2][0]} y1={ray.pts[2][1]} x2={ray.out[0]} y2={ray.out[1]} style={{ stroke: ray.color }} filter="url(#glow)" />}
                  </g>
                ))}
              </>
            )}
          </svg>
        )}

        <aside className="refr-side">
          {mode === 'boundary' ? (
            <>
              {mediaSeg(top, setTop, L(S.top))}
              {mediaSeg(bottom, setBottom, L(S.bottom))}
              <button type="button" className="btn btn--small" onClick={() => (setTop(bottom), setBottom(top))}>
                {L(S.swap)}
              </button>
              <dl className="lens-nums">
                <div>
                  <dt>{L(S.i)}</dt>
                  <dd>{iDeg}°</dd>
                </div>
                <div>
                  <dt>{L(S.r)}</dt>
                  <dd>{r === null ? '—' : `${f(r)}°`}</dd>
                </div>
                <div>
                  <dt>{L(S.ratio)}</dt>
                  <dd>{r === null || iDeg === 0 ? '—' : f(Math.sin(rad(iDeg)) / Math.sin(rad(r)), 2)}</dd>
                </div>
              </dl>
              <p className="refr-note">
                {r === null ? (
                  <b className="is-tir">{L(S.tir, { c: f(crit ?? 0) })}</b>
                ) : top === bottom ? (
                  L(S.same)
                ) : iDeg === 0 ? (
                  L(S.straight)
                ) : (
                  L(r < iDeg ? S.towards : S.away)
                )}
              </p>
              {crit !== null && r !== null && <p className="muted">{L(S.critical, { c: f(crit) })}</p>}
              <p className="muted">{L(S.law)}</p>
              <p className="muted">{L(S.drag)}</p>
            </>
          ) : (
            <>
              <p className="refr-note">{L(white ? S.prismNote : S.prismLaser)}</p>
              {white && <p className="muted">{L(S.enlarged)}</p>}
              {white && (
                <ul className="refr-colors">
                  {SPECTRUM.map((c) => (
                    <li key={c.id} style={{ color: c.color }}>
                      {L(S.colors[c.id])} · n = {f(c.n, 3)}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
