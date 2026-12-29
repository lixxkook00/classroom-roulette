import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useI18n } from '../i18n'
import { useL, type Txt } from '../chem/kit'
import { LevelSeg } from '../chem/ui'
import { lensImage, type LensKind } from './math'
import { LensScene3D } from './scenes/LensScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Lens lab: drag the object (an arrow) along the axis. The three key rays are drawn from the
 * thin-lens equation, so the image is always exactly where the rays meet (or seem to come from).
 * 10 px on screen = 1 cm.
 */

const W = 1000
const H = 520
const AXIS = 260
const LX = 500
const PX_PER_CM = 10
const LENS_HALF = 200

const S = {
  converging: { vi: 'Thấu kính hội tụ', en: 'Converging lens' },
  diverging: { vi: 'Thấu kính phân kì', en: 'Diverging lens' },
  kind: { vi: 'Loại thấu kính', en: 'Lens' },
  focal: { vi: 'Tiêu cự f = {f} cm', en: 'Focal length f = {f} cm' },
  height: { vi: 'Chiều cao vật h = {h} cm', en: 'Object height h = {h} cm' },
  drag: { vi: 'Kéo mũi tên (vật) sang trái / phải.', en: 'Drag the arrow (the object) left or right.' },
  place: { vi: 'Đặt vật:', en: 'Place the object:' },
  beyond2f: { vi: 'ngoài 2f', en: 'beyond 2f' },
  at2f: { vi: 'tại 2f', en: 'at 2f' },
  between: { vi: 'giữa f và 2f', en: 'between f and 2f' },
  atF: { vi: 'tại F', en: 'at F' },
  inside: { vi: 'trong f', en: 'inside f' },
  real: { vi: 'Ảnh thật', en: 'Real image' },
  virtual: { vi: 'Ảnh ảo', en: 'Virtual image' },
  upright: { vi: 'cùng chiều vật', en: 'upright' },
  inverted: { vi: 'ngược chiều vật', en: 'inverted' },
  bigger: { vi: 'lớn hơn vật', en: 'bigger than the object' },
  smaller: { vi: 'nhỏ hơn vật', en: 'smaller than the object' },
  same: { vi: 'bằng vật', en: 'same size as the object' },
  noImage: { vi: 'Không có ảnh: các tia ló song song (vật ở tiêu điểm).', en: 'No image: the rays come out parallel (object at the focal point).' },
  d: { vi: 'Khoảng cách vật d', en: 'Object distance d' },
  dImg: { vi: 'Khoảng cách ảnh d′', en: 'Image distance d′' },
  hImg: { vi: 'Chiều cao ảnh h′', en: 'Image height h′' },
  rays: { vi: 'Ba tia đặc biệt', en: 'The three key rays' },
  r1: { vi: 'Tia song song trục chính → ló qua F′', en: 'Parallel to the axis → through F′' },
  r1d: { vi: 'Tia song song trục chính → ló ra như đi từ F', en: 'Parallel to the axis → spreads out as if from F' },
  r2: { vi: 'Tia qua quang tâm O → truyền thẳng', en: 'Through the centre O → goes straight on' },
  r3: { vi: 'Tia qua F → ló song song trục chính', en: 'Through F → comes out parallel to the axis' },
  r3d: { vi: 'Tia hướng tới F′ → ló song song trục chính', en: 'Aimed at F′ → comes out parallel to the axis' },
  magnifier: { vi: 'Đây là cách kính lúp hoạt động!', en: 'This is how a magnifying glass works!' },
  camera: { vi: 'Như máy ảnh và mắt: ảnh thật, nhỏ, ngược chiều.', en: 'Like a camera or the eye: real, small and inverted.' },
  projector: { vi: 'Như máy chiếu: ảnh thật, phóng to, ngược chiều.', en: 'Like a projector: real, enlarged and inverted.' },
  dOnly: { vi: 'Thấu kính phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật.', en: 'A diverging lens always gives a virtual, upright, smaller image.' },
} satisfies Record<string, Txt>

const RAY_COLORS = ['#ffd84d', '#7fe0e8', '#ff9e8a']

/** Where the line through p and q meets the vertical x = X. */
const yAt = (p: [number, number], q: [number, number], X: number) => p[1] + ((q[1] - p[1]) * (X - p[0])) / (q[0] - p[0])

/** Extends the ray from p through q to the edge of the drawing. */
function toEdge(p: [number, number], q: [number, number]): [number, number] {
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const len = Math.hypot(dx, dy) || 1
  let t = 4000
  if (dx > 0) t = Math.min(t, (W - p[0]) / (dx / len))
  if (dx < 0) t = Math.min(t, -p[0] / (dx / len))
  if (dy > 0) t = Math.min(t, (H - p[1]) / (dy / len))
  if (dy < 0) t = Math.min(t, -p[1] / (dy / len))
  return [p[0] + (dx / len) * t, p[1] + (dy / len) * t]
}

export function LensLab() {
  const L = useL()
  const { locale } = useI18n()
  const [kind, setKind] = useState<LensKind>('converging')
  const [fCm, setFCm] = useState(12)
  const [hCm, setHCm] = useState(6)
  const [dCm, setDCm] = useState(30)
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const [view, setView] = usePhysView()

  const f = (kind === 'converging' ? 1 : -1) * fCm
  const img = lensImage(dCm, f, hCm)
  const n = (x: number, digits = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(x)

  // Screen geometry
  const ox = LX - dCm * PX_PER_CM
  const tip: [number, number] = [ox, AXIS - hCm * PX_PER_CM]
  const O: [number, number] = [LX, AXIS]
  const fPx = fCm * PX_PER_CM
  const F: [number, number] = [LX - fPx, AXIS]
  const F2: [number, number] = [LX + fPx, AXIS]
  const imgPt: [number, number] | null = img.atInfinity ? null : [LX + img.dImg * PX_PER_CM, AXIS - img.hImg * PX_PER_CM]

  // Incoming rays hit the lens at these heights.
  const hits: (number | null)[] = [
    tip[1],
    AXIS,
    kind === 'converging' ? (Math.abs(dCm - fCm) < 0.05 ? null : yAt(tip, F, LX)) : yAt(tip, F2, LX),
  ].map((y) => (y !== null && Math.abs(y - AXIS) <= LENS_HALF ? y : null))

  const rays = hits.map((y, k) => {
    if (y === null) return null
    const P: [number, number] = [LX, y]
    let out: [number, number]
    if (k === 1) out = toEdge(tip, P)
    else if (k === 2) out = [W, y] // leaves parallel to the axis
    else if (img.atInfinity) out = toEdge(P, [LX + 100, y + (O[1] - tip[1]) * (100 / (LX - tip[0]))])
    else if (img.real) out = toEdge(P, imgPt!)
    else out = toEdge(imgPt!, P)
    // Virtual image: every outgoing ray is traced back (dashed) to where it seems to come from.
    const back = !img.atInfinity && !img.real ? imgPt : null
    return { incoming: [tip, P] as [number, number][], out: [P, out] as [number, number][], back: back ? ([P, back] as [number, number][]) : null }
  })

  const toSvgX = (e: RPointerEvent) => {
    const svg = svgRef.current
    if (!svg) return null
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = svg.getScreenCTM()
    return m ? pt.matrixTransform(m.inverse()).x : null
  }
  const onMove = (e: RPointerEvent) => {
    if (!dragging.current) return
    const x = toSvgX(e)
    if (x === null) return
    setDCm(Math.round(Math.max(2, Math.min(48, (LX - x) / PX_PER_CM)) * 2) / 2)
  }

  const placeAt = (d: number) => setDCm(Math.max(2, Math.min(48, d)))
  const presets = kind === 'converging' ? [['beyond2f', 2.6 * fCm], ['at2f', 2 * fCm], ['between', 1.5 * fCm], ['atF', fCm], ['inside', 0.55 * fCm]] : [['beyond2f', 2.6 * fCm], ['between', 1.5 * fCm], ['inside', 0.55 * fCm]]

  const sizeWord = img.atInfinity ? '' : Math.abs(img.scale - 1) < 0.02 ? L(S.same) : img.scale > 1 ? L(S.bigger) : L(S.smaller)
  const use = kind === 'diverging' ? L(S.dOnly) : img.atInfinity ? '' : !img.real ? L(S.magnifier) : img.scale < 0.98 ? L(S.camera) : img.scale > 1.02 ? L(S.projector) : ''

  const line = (pts: [number, number][], cls: string, color: string, key: string) => (
    <line key={key} className={cls} x1={pts[0][0]} y1={pts[0][1]} x2={pts[1][0]} y2={pts[1][1]} style={{ stroke: color }} />
  )
  const arrow = (x: number, yTop: number, cls: string, label: string) => {
    const up = yTop < AXIS
    const head = up ? 14 : -14
    return (
      <g className={cls}>
        <line x1={x} y1={AXIS} x2={x} y2={yTop} />
        <path d={`M${x - 9} ${yTop + head} L${x} ${yTop} L${x + 9} ${yTop + head}`} />
        <text x={x} y={up ? yTop - 12 : yTop + 26} textAnchor="middle">
          {label}
        </text>
      </g>
    )
  }

  return (
    <div className="cx-game lens">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.kind)}
          value={kind}
          onChange={setKind}
          options={[
            { v: 'converging' as const, label: L(S.converging) },
            { v: 'diverging' as const, label: L(S.diverging) },
          ]}
        />
        <label className="phys-slider">
          <span>{L(S.focal, { f: fCm })}</span>
          <input type="range" min={6} max={18} step={1} value={fCm} onChange={(e) => setFCm(Number(e.target.value))} />
        </label>
        <label className="phys-slider">
          <span>{L(S.height, { h: hCm })}</span>
          <input type="range" min={2} max={12} step={1} value={hCm} onChange={(e) => setHCm(Number(e.target.value))} />
        </label>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="lens-presets">
        <span className="chalk-label">{L(S.place)}</span>
        {presets.map(([k, d]) => (
          <button key={k} type="button" className={`rx-chip${Math.abs(dCm - (d as number)) < 0.3 ? ' is-on' : ''}`} onClick={() => placeAt(d as number)}>
            {L(S[k as 'at2f'])}
          </button>
        ))}
        <span className="muted">{L(S.drag)}</span>
      </div>

      <div className="lens-main">
        {view === '3d' ? (
          <LensScene3D
            converging={kind === 'converging'}
            fCm={fCm}
            hCm={hCm}
            dCm={dCm}
            img={img}
            rays={rays}
            colors={RAY_COLORS}
            onDrag={setDCm}
            imageLabel={img.atInfinity ? '' : `${L(img.real ? S.real : S.virtual)}`}
            label={`${L(kind === 'converging' ? S.converging : S.diverging)}, d = ${n(dCm)} cm`}
            fallback={null}
          />
        ) : (
          <svg
            ref={svgRef}
            className="lens-svg"
            viewBox={`0 0 ${W} ${H}`}
            onPointerMove={onMove}
            onPointerUp={() => (dragging.current = false)}
            onPointerLeave={() => (dragging.current = false)}
            role="img"
            aria-label={`${L(kind === 'converging' ? S.converging : S.diverging)}, d = ${n(dCm)} cm`}
          >
            <line className="lens-axis" x1={0} y1={AXIS} x2={W} y2={AXIS} />
            {[F, F2].map((p, i) => (
              <g key={i} className="lens-focus">
                <circle cx={p[0]} cy={p[1]} r={5} />
                <text x={p[0]} y={AXIS + 26} textAnchor="middle">
                  {i === 0 ? 'F' : 'F′'}
                </text>
              </g>
            ))}
            {kind === 'converging' &&
              [LX - 2 * fPx, LX + 2 * fPx].map((x, i) => (
                <g key={i} className="lens-2f">
                  <line x1={x} y1={AXIS - 6} x2={x} y2={AXIS + 6} />
                  <text x={x} y={AXIS + 26} textAnchor="middle">
                    2f
                  </text>
                </g>
              ))}
            <text className="lens-o" x={LX + 10} y={AXIS + 22}>
              O
            </text>
            {/* the lens */}
            <g className="lens-glass">
              <line x1={LX} y1={AXIS - LENS_HALF} x2={LX} y2={AXIS + LENS_HALF} />
              {kind === 'converging' ? (
                <path d={`M${LX - 12} ${AXIS - LENS_HALF + 16} L${LX} ${AXIS - LENS_HALF} L${LX + 12} ${AXIS - LENS_HALF + 16} M${LX - 12} ${AXIS + LENS_HALF - 16} L${LX} ${AXIS + LENS_HALF} L${LX + 12} ${AXIS + LENS_HALF - 16}`} />
              ) : (
                <path d={`M${LX - 12} ${AXIS - LENS_HALF - 16} L${LX} ${AXIS - LENS_HALF} L${LX + 12} ${AXIS - LENS_HALF - 16} M${LX - 12} ${AXIS + LENS_HALF + 16} L${LX} ${AXIS + LENS_HALF} L${LX + 12} ${AXIS + LENS_HALF + 16}`} />
              )}
            </g>
            {/* rays */}
            {rays.map(
              (r, k) =>
                r && (
                  <g key={`${k}-${kind}`} className="lens-ray" style={{ animationDelay: `${k * 0.12}s` }}>
                    {line(r.incoming, 'lens-ray__in', RAY_COLORS[k], 'i')}
                    {line(r.out, 'lens-ray__out', RAY_COLORS[k], 'o')}
                    {r.back && line(r.back, 'lens-ray__back', RAY_COLORS[k], 'b')}
                  </g>
                ),
            )}
            {/* image */}
            {imgPt && Math.abs(imgPt[0]) < W * 3 && arrow(imgPt[0], imgPt[1], `lens-image${img.real ? '' : ' lens-image--virtual'}`, "A′B′")}
            {/* object */}
            <g
              className="lens-object"
              onPointerDown={(e) => {
                dragging.current = true
                ;(e.target as Element).setPointerCapture?.(e.pointerId)
              }}
            >
              <rect x={ox - 22} y={tip[1] - 20} width={44} height={AXIS - tip[1] + 30} className="lens-object__hit" />
              {arrow(ox, tip[1], 'lens-object__arrow', 'AB')}
              <circle cx={ox} cy={AXIS} r={7} className="lens-object__grip" />
            </g>
          </svg>
        )}

        <aside className="lens-side">
          <div className="lens-verdict">
            {img.atInfinity ? (
              <b>{L(S.noImage)}</b>
            ) : (
              <>
                <b className={img.real ? 'is-real' : 'is-virtual'}>{L(img.real ? S.real : S.virtual)}</b>
                <span>
                  {L(img.upright ? S.upright : S.inverted)}, {sizeWord}
                </span>
              </>
            )}
          </div>
          <dl className="lens-nums">
            <div>
              <dt>{L(S.d)}</dt>
              <dd>{n(dCm)} cm</dd>
            </div>
            <div>
              <dt>{L(S.dImg)}</dt>
              <dd>{img.atInfinity ? '∞' : `${n(Math.abs(img.dImg))} cm`}</dd>
            </div>
            <div>
              <dt>{L(S.hImg)}</dt>
              <dd>{img.atInfinity ? '∞' : `${n(Math.abs(img.hImg))} cm`}</dd>
            </div>
          </dl>
          {use && <p className="lens-use">{use}</p>}
          <h3 className="lboard__h">{L(S.rays)}</h3>
          <ul className="lens-legend">
            <li style={{ color: RAY_COLORS[0] }}>{L(kind === 'converging' ? S.r1 : S.r1d)}</li>
            <li style={{ color: RAY_COLORS[1] }}>{L(S.r2)}</li>
            <li style={{ color: RAY_COLORS[2] }}>{L(kind === 'converging' ? S.r3 : S.r3d)}</li>
          </ul>
        </aside>
      </div>
    </div>
  )
}
