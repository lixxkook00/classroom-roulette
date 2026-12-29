import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { useL, type Txt } from '../chem/kit'
import { LevelSeg } from '../chem/ui'
import { SYNODIC_DAYS, moonPhase, phaseName, type PhaseName } from './math'
import { SkyScene3D } from './scenes/SkyScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Sun & Moon. "Ngày và đêm": Earth seen from above the North Pole, sunlight from the left; it spins
 * west → east, so a spot in Việt Nam turns into the light at sunrise (east) and out of it at sunset (west).
 * "Mặt Trăng": the Moon goes round the Earth once every 29.5 days; half of it is always lit, and how much of
 * that half we see gives its shape. Day 1 of the lunar month is the new moon, day 15 the full moon.
 */

const S = {
  mode: { vi: 'Hiện tượng', en: 'Topic' },
  day: { vi: 'Ngày và đêm', en: 'Day and night' },
  moon: { vi: 'Mặt Trăng', en: 'The Moon' },
  play: { vi: '▶ Chạy', en: '▶ Play' },
  pause: { vi: '❚❚ Dừng', en: '❚❚ Pause' },
  time: { vi: '{h} giờ', en: '{h}:00' },
  sunlight: { vi: 'Ánh sáng Mặt Trời', en: 'Sunlight' },
  you: { vi: 'Việt Nam', en: 'Việt Nam' },
  northPole: { vi: 'Cực Bắc', en: 'North Pole' },
  sky: { vi: 'Bầu trời nhìn từ Việt Nam', en: 'The sky from Việt Nam' },
  east: { vi: 'Đông', en: 'East' },
  west: { vi: 'Tây', en: 'West' },
  south: { vi: 'Nam', en: 'South' },
  dayTime: { vi: 'Ban ngày', en: 'Daytime' },
  night: { vi: 'Ban đêm', en: 'Night' },
  sunrise: { vi: 'Mặt Trời mọc ở phía Đông', en: 'The Sun rises in the east' },
  sunset: { vi: 'Mặt Trời lặn ở phía Tây', en: 'The Sun sets in the west' },
  noon: { vi: 'Giữa trưa: Mặt Trời lên cao nhất', en: 'Noon: the Sun is highest' },
  why: {
    vi: 'Trái Đất tự quay quanh trục từ Tây sang Đông, một vòng mất 24 giờ. Vì vậy ta thấy Mặt Trời mọc ở đằng Đông, lặn ở đằng Tây. Nửa Trái Đất hướng về Mặt Trời là ban ngày, nửa kia là ban đêm.',
    en: 'The Earth spins from west to east, once every 24 hours. That is why the Sun seems to rise in the east and set in the west. The half facing the Sun has day, the other half night.',
  },
  lunarDay: { vi: 'Ngày âm lịch ≈ {d}', en: 'Lunar day ≈ {d}' },
  dayOf: { vi: 'Ngày thứ {d} sau trăng mới', en: 'Day {d} after the new moon' },
  seen: { vi: 'Nhìn từ Trái Đất', en: 'Seen from Earth' },
  lit: { vi: 'Phần được chiếu sáng nhìn thấy: {p}%', en: 'Lit part we can see: {p}%' },
  moonWhy: {
    vi: 'Mặt Trăng không tự phát sáng, nó phản chiếu ánh sáng Mặt Trời. Khi Mặt Trăng quay quanh Trái Đất (khoảng 29,5 ngày), ta nhìn thấy phần được chiếu sáng lúc nhiều lúc ít — đó là các hình dạng của Mặt Trăng.',
    en: 'The Moon makes no light of its own; it reflects sunlight. As it goes round the Earth (about 29.5 days), we see more or less of its lit half — those are the Moon’s shapes.',
  },
  festival: { vi: '🏮 Rằm (15 âm lịch) trăng tròn — như Tết Trung thu!', en: '🏮 Day 15 of the lunar month is the full moon — like the Mid-Autumn Festival!' },
  dark: { vi: '🌑 Đầu tháng âm lịch: không nhìn thấy trăng.', en: '🌑 Start of the lunar month: no moon to see.' },
  phase: {
    new: { vi: 'Trăng mới (không trăng)', en: 'New moon' },
    waxingCrescent: { vi: 'Trăng lưỡi liềm đầu tháng', en: 'Waxing crescent' },
    firstQuarter: { vi: 'Trăng bán nguyệt đầu tháng (thượng huyền)', en: 'First quarter' },
    waxingGibbous: { vi: 'Trăng khuyết đầu tháng (gần tròn)', en: 'Waxing gibbous' },
    full: { vi: 'Trăng tròn', en: 'Full moon' },
    waningGibbous: { vi: 'Trăng khuyết cuối tháng', en: 'Waning gibbous' },
    lastQuarter: { vi: 'Trăng bán nguyệt cuối tháng (hạ huyền)', en: 'Last quarter' },
    waningCrescent: { vi: 'Trăng lưỡi liềm cuối tháng', en: 'Waning crescent' },
  } satisfies Record<PhaseName, Txt>,
} satisfies Record<string, Txt | Record<string, Txt>>

/** Moon disc as seen from Earth (northern hemisphere): lit part on the right while waxing. */
function MoonFace({ age, r }: { age: number; r: number }) {
  const { lit, waxing } = moonPhase(age)
  // Terminator: an ellipse with x-radius r·|1 − 2·lit|.
  const rx = r * Math.abs(1 - 2 * lit)
  const right = waxing
  const gibbous = lit > 0.5
  // Lit outline: the half-circle on the lit side, closed by the terminator.
  const d = `M0 ${-r} A${r} ${r} 0 0 ${right ? 1 : 0} 0 ${r} A${rx} ${r} 0 0 ${right === gibbous ? 1 : 0} 0 ${-r} Z`
  return (
    <g className="sky-face">
      <circle r={r} className="sky-face__dark" />
      {lit > 0.003 && <path d={d} className="sky-face__lit" />}
      <circle r={r} className="sky-face__rim" />
    </g>
  )
}

export function SkyLab() {
  const L = useL()
  const { locale } = useI18n()
  const [mode, setMode] = useState<'day' | 'moon'>('day')
  const [hour, setHour] = useState(6)
  const [age, setAge] = useState(7.4)
  const [playing, setPlaying] = useState(false)
  const raf = useRef(0)
  const [view, setView] = usePhysView()
  const f = (x: number, d = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      if (mode === 'day') setHour((h) => (h + dt * 2) % 24)
      else setAge((a) => (a + dt * 2.4) % SYNODIC_DAYS)
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, mode])

  /* ---------- Day & night ---------- */
  const a = (2 * Math.PI * hour) / 24 // 0 = midnight (away from the Sun), π = noon
  const E: [number, number] = [430, 260]
  const ER = 120
  const you: [number, number] = [E[0] + ER * Math.cos(a), E[1] - ER * Math.sin(a)]
  // Sun height in the local sky (equinox, near the equator): rises at 6 h, highest at 12 h, sets at 18 h.
  const elev = Math.sin((2 * Math.PI * (hour - 6)) / 24)
  const daylight = elev > -0.03
  const skyT = Math.max(0, Math.min(1, (elev + 0.15) / 0.5))
  const skyCol = `rgb(${Math.round(16 + 90 * skyT)}, ${Math.round(24 + 140 * skyT)}, ${Math.round(48 + 190 * skyT)})`
  const sunX = 640 + 300 * ((hour - 6) / 12)
  const sunY = 400 - 300 * Math.max(-0.2, elev)
  const tip = hour > 5.3 && hour < 7 ? S.sunrise : hour > 17 && hour < 18.7 ? S.sunset : hour > 11.3 && hour < 12.7 ? S.noon : null

  /* ---------- Moon ---------- */
  const ph = moonPhase(age)
  const name = phaseName(age)
  const mA = Math.PI + ph.angle // new moon on the Sun's side (left), then anticlockwise
  const M0: [number, number] = [420, 270]
  const MR = 175
  const lunar = Math.min(30, Math.floor(ph.age) + 1)

  const localSky = (
    <>
      <defs>
        <radialGradient id="sunG">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.5" stopColor="#ffd24d" />
          <stop offset="1" stopColor="#ff9e3d" stopOpacity="0" />
        </radialGradient>
        <clipPath id="skyClip">
          <rect x={620} y={70} width={350} height={330} rx={14} />
        </clipPath>
      </defs>
      {/* the local sky */}
      <g clipPath="url(#skyClip)">
        <rect x={620} y={70} width={350} height={330} style={{ fill: skyCol }} />
        {elev < 0.05 && Array.from({ length: 18 }, (_, i) => <circle key={i} cx={640 + ((i * 97) % 320)} cy={90 + ((i * 53) % 200)} r={1.6} className="sky-star" style={{ opacity: Math.min(1, -elev * 5 + 0.2) }} />)}
        <path d={`M640 400 Q795 ${400 - 300 * 1.02} 950 400`} className="sky-path" />
        <circle cx={sunX} cy={sunY} r={22} fill="url(#sunG)" />
        <circle cx={sunX} cy={sunY} r={13} className="sky-sun" />
        <rect x={620} y={400} width={350} height={60} className="sky-ground" />
      </g>
      <rect x={620} y={70} width={350} height={390} rx={14} className="sky-frame" />
      <text className="sky-dir" x={640} y={430}>
        {L(S.east)}
      </text>
      <text className="sky-dir" x={950} y={430} textAnchor="end">
        {L(S.west)}
      </text>
      <text className="sky-dir" x={795} y={430} textAnchor="middle">
        {L(S.south)}
      </text>
      <text className="sky-label" x={795} y={56} textAnchor="middle">
        {L(S.sky)}
      </text>
    </>
  )
  const moonSeen = (
    <>
      <g transform="translate(830 230)">
        <circle r={110} className="sky-window" />
        <MoonFace age={age} r={90} />
      </g>
      <text className="sky-label" x={830} y={380} textAnchor="middle">
        {L(S.seen)}
      </text>
    </>
  )

  return (
    <div className="cx-game sky">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.mode)}
          value={mode}
          onChange={(m) => {
            setMode(m)
            setPlaying(false)
          }}
          options={[
            { v: 'day' as const, label: `☀️ ${L(S.day)}` },
            { v: 'moon' as const, label: `🌙 ${L(S.moon)}` },
          ]}
        />
        <button type="button" className="btn btn--small" onClick={() => setPlaying((p) => !p)}>
          {playing ? L(S.pause) : L(S.play)}
        </button>
        {mode === 'day' ? (
          <label className="phys-slider">
            <span>{L(S.time, { h: f(Math.floor(hour)) })}</span>
            <input type="range" min={0} max={23.9} step={0.1} value={hour} onChange={(e) => (setPlaying(false), setHour(Number(e.target.value)))} />
          </label>
        ) : (
          <label className="phys-slider">
            <span>{L(S.lunarDay, { d: lunar })}</span>
            <input type="range" min={0} max={SYNODIC_DAYS - 0.01} step={0.05} value={age} onChange={(e) => (setPlaying(false), setAge(Number(e.target.value)))} />
          </label>
        )}
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="sky-main">
        {view === '3d' ? (
          <div className="sky-3d-wrap">
            <SkyScene3D
              mode={mode}
              hour={hour}
              moonAngle={mA}
              labels={{ you: L(S.you), sunlight: L(S.sunlight), north: L(S.northPole) }}
              label={mode === 'day' ? L(daylight ? S.dayTime : S.night) : L(S.phase[name])}
              fallback={null}
            />
            {mode === 'day' ? (
              <svg className="sky-inset" viewBox="610 40 370 410" aria-hidden="true">
                {localSky}
              </svg>
            ) : (
              <svg className="sky-inset sky-inset--moon" viewBox="710 110 240 290" aria-hidden="true">
                {moonSeen}
              </svg>
            )}
          </div>
        ) : mode === 'day' ? (
          <svg className="sky-svg" viewBox="0 0 1000 520" role="img" aria-label={L(daylight ? S.dayTime : S.night)}>
            {/* sunlight from the left */}
            <circle cx={-40} cy={260} r={150} fill="url(#sunG)" />
            {[-120, -60, 0, 60, 120].map((dy) => (
              <line key={dy} className="sky-ray" x1={90} y1={260 + dy} x2={290} y2={260 + dy} />
            ))}
            <text className="sky-label" x={20} y={40}>
              ☀️ {L(S.sunlight)}
            </text>
            {/* Earth from above the North Pole */}
            <g className="sky-earth">
              <circle cx={E[0]} cy={E[1]} r={ER} className="sky-earth__land" />
              <path d={`M${E[0]} ${E[1] - ER} A${ER} ${ER} 0 0 1 ${E[0]} ${E[1] + ER} Z`} className="sky-earth__night" />
              <circle cx={E[0]} cy={E[1]} r={5} className="sky-earth__pole" />
              <path d={`M${E[0] + 150} ${E[1] - 60} A160 160 0 0 0 ${E[0] + 60} ${E[1] - 150}`} className="sky-spin" />
              <circle cx={you[0]} cy={you[1]} r={11} className={`sky-you${daylight ? ' is-day' : ''}`} />
              <text x={you[0] + 16 * Math.cos(a)} y={you[1] - 18 * Math.sin(a) + 5} textAnchor={Math.cos(a) > 0 ? 'start' : 'end'} className="sky-label">
                {L(S.you)}
              </text>
            </g>
            {localSky}
          </svg>
        ) : (
          <svg className="sky-svg" viewBox="0 0 1000 540" role="img" aria-label={L(S.phase[name])}>
            {[-180, -90, 0, 90, 180].map((dy) => (
              <line key={dy} className="sky-ray" x1={10} y1={270 + dy} x2={150} y2={270 + dy} />
            ))}
            <text className="sky-label" x={20} y={40}>
              ☀️ {L(S.sunlight)}
            </text>
            <circle cx={M0[0]} cy={M0[1]} r={MR} className="sky-orbit" />
            {/* the 8 named positions */}
            {Array.from({ length: 8 }, (_, k) => {
              const t = (k / 8) * 2 * Math.PI + Math.PI
              return <circle key={k} cx={M0[0] + MR * Math.cos(t)} cy={M0[1] - MR * Math.sin(t)} r={4} className="sky-tick" />
            })}
            <circle cx={M0[0]} cy={M0[1]} r={46} className="sky-earth__land" />
            <path d={`M${M0[0]} ${M0[1] - 46} A46 46 0 0 1 ${M0[0]} ${M0[1] + 46} Z`} className="sky-earth__night" />
            {/* Moon in orbit: the half facing the Sun is always lit */}
            <g transform={`translate(${M0[0] + MR * Math.cos(mA)} ${M0[1] - MR * Math.sin(mA)})`}>
              <circle r={22} className="sky-face__dark" />
              <path d="M0 -22 A22 22 0 0 0 0 22 Z" className="sky-face__lit" />
              <circle r={22} className="sky-face__rim" />
            </g>
            <line className="sky-sight" x1={M0[0]} y1={M0[1]} x2={M0[0] + (MR - 26) * Math.cos(mA)} y2={M0[1] - (MR - 26) * Math.sin(mA)} />
            {/* as seen from Earth */}
            {moonSeen}
          </svg>
        )}

        <aside className="sky-side">
          {mode === 'day' ? (
            <>
              <div className={`sky-badge${daylight ? ' is-day' : ''}`}>{daylight ? `☀️ ${L(S.dayTime)}` : `🌙 ${L(S.night)}`}</div>
              {tip && <p className="refr-note">{L(tip)}</p>}
              <p>{L(S.why)}</p>
            </>
          ) : (
            <>
              <div className="sky-badge is-day">{L(S.phase[name])}</div>
              <dl className="lens-nums">
                <div>
                  <dt>{L(S.dayOf, { d: f(ph.age, 1) })}</dt>
                  <dd>{L(S.lunarDay, { d: lunar })}</dd>
                </div>
                <div>
                  <dt>{L(S.lit, { p: f(ph.lit * 100) })}</dt>
                  <dd>{f(ph.lit * 100)}%</dd>
                </div>
              </dl>
              {name === 'full' && <p className="refr-note">{L(S.festival)}</p>}
              {name === 'new' && <p className="refr-note">{L(S.dark)}</p>}
              <p>{L(S.moonWhy)}</p>
              <div className="sky-strip">
                {[0, 3.7, 7.4, 11.1, 14.8, 18.5, 22.1, 25.8].map((d) => (
                  <button key={d} type="button" className={`sky-mini${phaseName(d) === name ? ' is-on' : ''}`} onClick={() => (setPlaying(false), setAge(d))} title={L(S.phase[phaseName(d)])}>
                    <svg viewBox="-24 -24 48 48" width="40" height="40" aria-hidden="true">
                      <MoonFace age={d} r={20} />
                    </svg>
                  </button>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
