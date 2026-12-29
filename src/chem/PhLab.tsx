import { useMemo, useState } from 'react'
import { Chem } from '../components/organic/shared'
import { COMMON, sfx, useL, type Txt } from './kit'
import { F, Verdict } from './ui'
import { fmt } from './formula'
import { liquidColor, solvePH, type Indicator } from './ph'
import { PhScene3D } from './PhScene3D'
import { useI18n } from '../i18n'

/*
 * Acid–base lab: a beaker of acid, base or water, an indicator, and a burette of NaOH or HCl.
 * pH is worked out properly from the charge balance (strong acid/base + acetic acid, Ka = 1.8·10⁻⁵),
 * so the curve has the real jump at the equivalence point.
 */

const START_ML = 20
const MAX_ADDED = 60

type StartId = 'HCl' | 'CH3COOH' | 'NaOH' | 'NaCl' | 'H2O'
type Titrant = 'NaOH' | 'HCl'

const STARTS: { id: StartId; f: string; name: Txt }[] = [
  { id: 'HCl', f: 'HCl', name: { vi: 'HCl 0,1 M', en: 'HCl 0.1 M' } },
  { id: 'CH3COOH', f: 'CH3COOH', name: { vi: 'Giấm (CH3COOH 0,1 M)', en: 'Vinegar (CH3COOH 0.1 M)' } },
  { id: 'NaOH', f: 'NaOH', name: { vi: 'NaOH 0,1 M', en: 'NaOH 0.1 M' } },
  { id: 'NaCl', f: 'NaCl', name: { vi: 'Nước muối NaCl', en: 'Salt water NaCl' } },
  { id: 'H2O', f: 'H2O', name: { vi: 'Nước cất', en: 'Pure water' } },
]

const S = {
  intro: { vi: 'Chọn dung dịch trong cốc và chất chỉ thị, rồi nhỏ thêm acid hoặc base. Theo dõi màu và pH thay đổi.', en: 'Pick what is in the beaker and an indicator, then add acid or base. Watch the colour and the pH change.' },
  beaker: { vi: 'Trong cốc (20 mL)', en: 'In the beaker (20 mL)' },
  indicator: { vi: 'Chất chỉ thị', en: 'Indicator' },
  ind: {
    litmus: { vi: 'Quỳ tím', en: 'Litmus' },
    phenol: { vi: 'Phenolphthalein', en: 'Phenolphthalein' },
    universal: { vi: 'Chỉ thị vạn năng', en: 'Universal' },
    none: { vi: 'Không', en: 'None' },
  },
  add: { vi: 'Nhỏ thêm', en: 'Add' },
  drop: { vi: '1 giọt', en: '1 drop' },
  added: { vi: 'Đã thêm {v} mL {t}', en: 'Added {v} mL {t}' },
  acidic: { vi: 'Môi trường acid', en: 'Acidic' },
  neutral: { vi: 'Trung tính', en: 'Neutral' },
  basic: { vi: 'Môi trường base', en: 'Basic' },
  curve: { vi: 'Đồ thị pH theo thể tích thêm vào', en: 'pH against volume added' },
  goal: { vi: 'Thử thách: trung hoà dung dịch (pH từ 6,5 đến 7,5)!', en: 'Challenge: neutralise it (pH between 6.5 and 7.5)!' },
  goalDone: { vi: 'Trung hoà rồi! pH = {p} sau {v} mL.', en: 'Neutralised! pH = {p} after {v} mL.' },
  litmusRule: { vi: 'Quỳ tím: acid → đỏ, base → xanh.', en: 'Litmus: acid → red, base → blue.' },
  phenolRule: { vi: 'Phenolphthalein: không màu trong acid và nước, hồng trong base (pH > 8,2).', en: 'Phenolphthalein: colourless in acid and water, pink in base (pH > 8.2).' },
  universalRule: { vi: 'Chỉ thị vạn năng: đỏ (pH 1) → vàng → lục (pH 7) → lam → tím (pH 14).', en: 'Universal indicator: red (pH 1) → yellow → green (pH 7) → blue → violet (pH 14).' },
  reaction: { vi: 'Phản ứng trung hoà', en: 'Neutralisation' },
} satisfies Record<string, Txt | Record<string, Txt>>

export function PhLab() {
  const L = useL()
  const { locale } = useI18n()
  const [start, setStart] = useState<StartId>('HCl')
  const [ind, setInd] = useState<Indicator>('universal')
  const [titrant, setTitrant] = useState<Titrant>('NaOH')
  const [added, setAdded] = useState<{ NaOH: number; HCl: number }>({ NaOH: 0, HCl: 0 })
  const [drops, setDrops] = useState(0)

  const total = added.NaOH + added.HCl
  const ph = useMemo(() => {
    const c = 0.1
    const v = (START_ML + total) / 1000
    const sa = (start === 'HCl' ? c * START_ML : 0) / 1000 + (c * added.HCl) / 1000
    const sb = (start === 'NaOH' ? c * START_ML : 0) / 1000 + (c * added.NaOH) / 1000
    const wa = (start === 'CH3COOH' ? c * START_ML : 0) / 1000
    return solvePH(sa, sb, wa, v)
  }, [start, added, total])

  const [curve, setCurve] = useState<{ v: number; ph: number }[]>([])
  const points = curve.length ? curve : [{ v: 0, ph }]

  const choose = (id: StartId) => {
    setStart(id)
    setAdded({ NaOH: 0, HCl: 0 })
    setCurve([])
    // Sensible titrant: acid in the beaker → add base, and the other way round.
    setTitrant(id === 'NaOH' ? 'HCl' : 'NaOH')
  }

  const add = (ml: number) => {
    if (total + ml > MAX_ADDED) return
    sfx.tick()
    setDrops((d) => d + 1)
    const next = { ...added, [titrant]: Math.round((added[titrant] + ml) * 100) / 100 }
    setAdded(next)
    // Record the curve point with the new pH.
    const c = 0.1
    const vol = (START_ML + next.NaOH + next.HCl) / 1000
    const p = solvePH(
      (start === 'HCl' ? c * START_ML : 0) / 1000 + (c * next.HCl) / 1000,
      (start === 'NaOH' ? c * START_ML : 0) / 1000 + (c * next.NaOH) / 1000,
      (start === 'CH3COOH' ? c * START_ML : 0) / 1000,
      vol,
    )
    setCurve((cv) => [...(cv.length ? cv : [{ v: 0, ph }]), { v: next.NaOH + next.HCl, ph: p }])
    if (Math.abs(p - 7) <= 0.5 && Math.abs(ph - 7) > 0.5 && (start === 'HCl' || start === 'NaOH' || start === 'CH3COOH')) sfx.right()
  }

  const reset = () => {
    setAdded({ NaOH: 0, HCl: 0 })
    setCurve([])
  }

  const kind = ph < 6.5 ? 'acidic' : ph > 7.5 ? 'basic' : 'neutral'
  const level = Math.min(1, (START_ML + total) / (START_ML + MAX_ADDED))
  const liquidTop = 300 - 40 - level * 200
  const challenge = start === 'HCl' || start === 'NaOH' || start === 'CH3COOH'
  const neutralised = challenge && total > 0 && Math.abs(ph - 7) <= 0.5
  const rule = ind === 'litmus' ? S.litmusRule : ind === 'phenol' ? S.phenolRule : ind === 'universal' ? S.universalRule : null
  const reaction =
    start === 'CH3COOH' ? ['CH3COOH + NaOH', 'CH3COONa + H2O'] : start === 'HCl' || start === 'NaOH' ? ['HCl + NaOH', 'NaCl + H2O'] : null

  // Curve chart
  const CW = 320
  const CH = 160
  const maxV = Math.max(30, ...points.map((p) => p.v))
  const px = (v: number) => 30 + (v / maxV) * (CW - 40)
  const py = (p: number) => 10 + (1 - p / 14) * (CH - 30)

  return (
    <div className="cx-game ph">
      <div className="cx-bar">
        <p className="cx-intro">{L(S.intro)}</p>
      </div>
      <div className="ph-main">
        <div className="ph-controls">
          <span className="chalk-label">{L(S.beaker)}</span>
          <div className="rx-chips">
            {STARTS.map((s) => (
              <button key={s.id} type="button" className={`rx-chip${start === s.id ? ' is-on' : ''}`} aria-pressed={start === s.id} onClick={() => choose(s.id)}>
                <Chem text={L(s.name)} />
              </button>
            ))}
          </div>
          <span className="chalk-label">{L(S.indicator)}</span>
          <div className="rx-chips">
            {(['litmus', 'phenol', 'universal', 'none'] as const).map((k) => (
              <button key={k} type="button" className={`rx-chip${ind === k ? ' is-on' : ''}`} aria-pressed={ind === k} onClick={() => setInd(k)}>
                {L(S.ind[k])}
              </button>
            ))}
          </div>
          {rule && <p className="muted">{L(rule)}</p>}
          <span className="chalk-label">{L(S.add)}</span>
          <div className="rx-chips">
            {(['NaOH', 'HCl'] as const).map((k) => (
              <button key={k} type="button" className={`rx-chip${titrant === k ? ' is-on' : ''}`} aria-pressed={titrant === k} onClick={() => setTitrant(k)}>
                <F f={k} /> 0,1 M
              </button>
            ))}
          </div>
          <div className="ph-add">
            <button type="button" className="btn btn--small" onClick={() => add(0.05)}>
              💧 {L(S.drop)}
            </button>
            <button type="button" className="btn btn--small" onClick={() => add(1)}>
              +1 mL
            </button>
            <button type="button" className="btn btn--small" onClick={() => add(5)}>
              +5 mL
            </button>
            <button type="button" className="btn btn--link btn--small" onClick={reset}>
              {L(COMMON.reset)}
            </button>
          </div>
          {challenge && (
            <div className="cx-feedback">
              {neutralised ? <Verdict ok>🎉 {L(S.goalDone, { p: fmt(ph, locale, 2), v: fmt(total, locale, 2) })}</Verdict> : <Verdict ok="almost">{L(S.goal)}</Verdict>}
            </div>
          )}
          {neutralised && reaction && (
            <p className="ph-eq">
              {L(S.reaction)}: <F f={reaction[0]} /> ⟶ <F f={reaction[1]} />
            </p>
          )}
        </div>

        <div className="ph-stage">
          <PhScene3D
            color={liquidColor(ind, ph)}
            inFlask={START_ML + total}
            used={total}
            drops={drops}
            titrantColor="rgba(214, 232, 242, 0.35)"
            label={L(S.added, { v: fmt(total, locale, 2), t: titrant })}
            fallback={
              <svg viewBox="0 0 300 320" className="ph-beaker" aria-hidden="true">
                {/* dropper */}
                <g className="ph-dropper">
                  <rect x={138} y={0} width={24} height={46} rx={6} />
                  <path d="M144 46 L150 70 L156 46 Z" />
                </g>
                <circle key={drops} className="ph-drop" cx={150} cy={74} r={5} style={{ fill: titrant === 'NaOH' ? '#cfe6ff' : '#ffd9cf' }} />
                {/* liquid */}
                <path d={`M66 ${liquidTop} L234 ${liquidTop} L234 278 Q234 290 222 290 L78 290 Q66 290 66 278 Z`} style={{ fill: liquidColor(ind, ph), transition: 'fill 0.6s ease, d 0.4s ease' }} />
                <ellipse cx={150} cy={liquidTop} rx={84} ry={6} style={{ fill: liquidColor(ind, ph), opacity: 0.7 }} />
                {/* glass */}
                <path className="ph-glass" d="M60 90 L60 280 Q60 296 76 296 L224 296 Q240 296 240 280 L240 90" />
                <path className="ph-glass" d="M54 90 L68 90 M232 90 L246 90" />
                {[20, 40, 60, 80].map((ml) => {
                  const y = 300 - 40 - ((ml - 0) / (START_ML + MAX_ADDED)) * 200 - 0
                  return (
                    <g key={ml} className="ph-mark">
                      <line x1={226} x2={238} y1={y} y2={y} />
                      <text x={222} y={y + 4} textAnchor="end">
                        {ml}
                      </text>
                    </g>
                  )
                })}
              </svg>
            }
          />
          <p className="muted">{L(S.added, { v: fmt(total, locale, 2), t: total ? (added.NaOH && added.HCl ? 'NaOH/HCl' : added.NaOH ? 'NaOH' : 'HCl') : titrant })}</p>
        </div>

        <div className="ph-side">
          <div className={`ph-meter ph-meter--${kind}`}>
            <span className="ph-meter__label">pH</span>
            <b className="ph-meter__val">{fmt(ph, locale, 2)}</b>
            <span className="ph-meter__kind">{L(S[kind])}</span>
            <div className="ph-scale" aria-hidden="true">
              <i style={{ left: `${(Math.max(0, Math.min(14, ph)) / 14) * 100}%` }} />
              <span>0</span>
              <span>7</span>
              <span>14</span>
            </div>
          </div>
          <div className="ph-curve">
            <span className="chalk-label">{L(S.curve)}</span>
            <svg viewBox={`0 0 ${CW} ${CH}`}>
              <line className="ph-axis" x1={30} y1={py(7)} x2={CW - 10} y2={py(7)} strokeDasharray="4 4" />
              <line className="ph-axis" x1={30} y1={10} x2={30} y2={CH - 20} />
              <line className="ph-axis" x1={30} y1={CH - 20} x2={CW - 10} y2={CH - 20} />
              {[0, 7, 14].map((p) => (
                <text key={p} className="ph-tick" x={24} y={py(p) + 4} textAnchor="end">
                  {p}
                </text>
              ))}
              <text className="ph-tick" x={CW - 10} y={CH - 6} textAnchor="end">
                {Math.round(maxV)} mL
              </text>
              <polyline className="ph-line" points={points.map((p) => `${px(p.v)},${py(p.ph)}`).join(' ')} />
              {points.length > 0 && <circle className="ph-dot" cx={px(points[points.length - 1].v)} cy={py(points[points.length - 1].ph)} r={4} />}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
