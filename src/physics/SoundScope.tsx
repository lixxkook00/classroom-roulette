import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { useL, type Txt } from '../chem/kit'
import { LevelSeg } from '../chem/ui'
import { perfFlags } from '../perf'
import { SoundScene3D } from './scenes/SoundScene3D'
import { usePhysView } from './physView'
import { ViewToggle } from './ViewToggle'

/*
 * Sound scope: plays a real tone (Web Audio) and draws its wave over a fixed 20 ms window, so a higher
 * frequency packs in more waves and a bigger amplitude makes them taller. Volume is capped and every
 * change fades, so there are no clicks.
 */

const WINDOW_MS = 20
const MAX_GAIN = 0.25

const PRESETS: { id: string; hz: number; label: Txt }[] = [
  { id: 'drum', hz: 80, label: { vi: 'Trống ≈ 80 Hz', en: 'Drum ≈ 80 Hz' } },
  { id: 'voice', hz: 150, label: { vi: 'Giọng nói ≈ 150 Hz', en: 'Voice ≈ 150 Hz' } },
  { id: 'la', hz: 440, label: { vi: 'Âm La (A4) 440 Hz', en: 'Note A4 440 Hz' } },
  { id: 'mosquito', hz: 600, label: { vi: 'Muỗi vo ve ≈ 600 Hz', en: 'Mosquito ≈ 600 Hz' } },
  { id: 'whistle', hz: 1500, label: { vi: 'Còi ≈ 1500 Hz', en: 'Whistle ≈ 1500 Hz' } },
]

const S = {
  play: { vi: '▶ Phát âm', en: '▶ Play' },
  stop: { vi: '■ Dừng', en: '■ Stop' },
  freq: { vi: 'Tần số f = {f} Hz', en: 'Frequency f = {f} Hz' },
  amp: { vi: 'Biên độ: {a}%', en: 'Amplitude: {a}%' },
  timbre: { vi: 'Nguồn âm', en: 'Source' },
  tone: { vi: 'Âm thoa (âm đơn)', en: 'Tuning fork (pure)' },
  guitar: { vi: 'Đàn (có hoạ âm)', en: 'Instrument (overtones)' },
  period: { vi: 'Chu kì T = 1/f = {t} ms', en: 'Period T = 1/f = {t} ms' },
  perSec: { vi: 'Vật dao động {f} lần mỗi giây', en: 'It vibrates {f} times a second' },
  high: { vi: 'Âm cao (thanh)', en: 'High pitch' },
  mid: { vi: 'Âm trung', en: 'Middle pitch' },
  low: { vi: 'Âm thấp (trầm)', en: 'Low pitch' },
  loud: { vi: 'Âm to', en: 'Loud' },
  quiet: { vi: 'Âm nhỏ', en: 'Quiet' },
  window: { vi: 'Khung hình: 20 ms', en: 'Window: 20 ms' },
  rule: { vi: 'Tần số càng lớn, âm càng cao. Biên độ càng lớn, âm càng to.', en: 'Higher frequency → higher pitch. Bigger amplitude → louder sound.' },
  range: { vi: 'Tai người nghe được từ 20 Hz đến 20 000 Hz', en: 'People hear from 20 Hz to 20,000 Hz' },
  infra: { vi: 'Hạ âm', en: 'Infrasound' },
  ultra: { vi: 'Siêu âm', en: 'Ultrasound' },
  human: { vi: 'Người', en: 'Humans' },
  dog: { vi: 'Chó', en: 'Dogs' },
  bat: { vi: 'Dơi', en: 'Bats' },
  elephant: { vi: 'Voi', en: 'Elephants' },
  care: { vi: 'Âm thanh đang phát — chỉnh âm lượng máy vừa phải nhé.', en: 'Sound is playing — keep the device volume comfortable.' },
} satisfies Record<string, Txt>

const LOG_MIN = 0 // 1 Hz
const LOG_MAX = 5 // 100 kHz
const logPos = (hz: number) => ((Math.log10(hz) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100

export function SoundScope() {
  const L = useL()
  const { locale } = useI18n()
  const [hz, setHz] = useState(440)
  const [amp, setAmp] = useState(60)
  const [timbre, setTimbre] = useState<'tone' | 'guitar'>('tone')
  const [playing, setPlaying] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [view, setView] = usePhysView()
  const audio = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null)
  const f = (x: number, d = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)

  // Audio graph follows the controls.
  useEffect(() => {
    const a = audio.current
    if (!a) return
    const t = a.ctx.currentTime
    a.osc.frequency.setTargetAtTime(hz, t, 0.03)
    a.gain.gain.setTargetAtTime(playing ? (amp / 100) * MAX_GAIN : 0, t, 0.05)
    if (timbre === 'guitar') {
      const real = new Float32Array([0, 1, 0.55, 0.35, 0.22, 0.12, 0.08])
      a.osc.setPeriodicWave(a.ctx.createPeriodicWave(real, new Float32Array(real.length)))
    } else a.osc.type = 'sine'
  }, [hz, amp, timbre, playing])

  useEffect(
    () => () => {
      const a = audio.current
      if (!a) return
      a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, 0.03)
      window.setTimeout(() => a.ctx.close().catch(() => {}), 200)
      audio.current = null
    },
    [],
  )

  const toggle = () => {
    if (!audio.current) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      const ctx = new Ctx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      gain.gain.value = 0
      osc.frequency.value = hz
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      audio.current = { ctx, osc, gain }
    }
    void audio.current.ctx.resume()
    setPlaying((p) => !p)
  }

  // Wave drawing: scrolls while playing, still otherwise.
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = perfFlags(2).dpr
    let raf = 0
    let phase = 0
    let last = performance.now()
    const draw = (now: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      // grid
      ctx.strokeStyle = 'rgba(241,245,238,0.12)'
      ctx.lineWidth = 1
      for (let i = 1; i < 10; i++) {
        ctx.beginPath()
        ctx.moveTo((w * i) / 10, 0)
        ctx.lineTo((w * i) / 10, h)
        ctx.stroke()
      }
      for (let i = 1; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(0, (h * i) / 4)
        ctx.lineTo(w, (h * i) / 4)
        ctx.stroke()
      }
      // wave (the display slows the motion down so it can be followed)
      if (playing) phase += ((now - last) / 1000) * 2.2
      last = now
      const A = (amp / 100) * h * 0.42
      const cycles = (hz * WINDOW_MS) / 1000
      ctx.strokeStyle = '#7fe0e8'
      ctx.shadowColor = '#7fe0e8'
      ctx.shadowBlur = 10
      ctx.lineWidth = 3
      ctx.beginPath()
      const steps = Math.min(4000, Math.max(400, cycles * 40))
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * w
        const th = 2 * Math.PI * (cycles * (i / steps) - phase)
        let y = Math.sin(th)
        if (timbre === 'guitar') y = (Math.sin(th) + 0.55 * Math.sin(2 * th) + 0.35 * Math.sin(3 * th) + 0.22 * Math.sin(4 * th) + 0.12 * Math.sin(5 * th) + 0.08 * Math.sin(6 * th)) / 1.7
        const py = h / 2 - y * A
        if (i === 0) ctx.moveTo(x, py)
        else ctx.lineTo(x, py)
      }
      ctx.stroke()
      ctx.shadowBlur = 0
      if (playing) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    const onResize = () => requestAnimationFrame(draw)
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [hz, amp, timbre, playing, view])

  // Slider is logarithmic so low notes get as much room as high ones.
  const sliderVal = Math.log10(hz)
  const pitch = hz < 250 ? S.low : hz > 1000 ? S.high : S.mid

  return (
    <div className="cx-game snd">
      <div className="cx-bar">
        <button type="button" className={`btn btn--solid snd-play${playing ? ' is-on' : ''}`} onClick={toggle}>
          {playing ? L(S.stop) : L(S.play)}
        </button>
        <LevelSeg
          label={L(S.timbre)}
          value={timbre}
          onChange={setTimbre}
          options={[
            { v: 'tone' as const, label: L(S.tone) },
            { v: 'guitar' as const, label: L(S.guitar) },
          ]}
        />
        {playing && <span className="muted">🔊 {L(S.care)}</span>}
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="snd-main">
        {view === '3d' ? (
          <SoundScene3D hz={hz} amp={amp} guitar={timbre === 'guitar'} playing={playing} hzLabel={`${f(hz, 0)} Hz`} label={`${f(hz, 0)} Hz, ${amp}%`} fallback={null} />
        ) : (
          <div className="snd-scope">
            <canvas ref={canvasRef} className="snd-canvas" aria-label={`${f(hz, 0)} Hz, ${amp}%`} role="img" />
            <span className="snd-window">{L(S.window)}</span>
          </div>
        )}

        <aside className="snd-side">
          <label className="phys-slider">
            <span>{L(S.freq, { f: f(hz, 0) })}</span>
            <input type="range" min={Math.log10(40)} max={Math.log10(2000)} step={0.005} value={sliderVal} onChange={(e) => setHz(Math.round(10 ** Number(e.target.value)))} />
          </label>
          <div className="rx-chips">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" className={`rx-chip${hz === p.hz ? ' is-on' : ''}`} onClick={() => setHz(p.hz)}>
                {L(p.label)}
              </button>
            ))}
          </div>
          <label className="phys-slider">
            <span>{L(S.amp, { a: amp })}</span>
            <input type="range" min={5} max={100} step={1} value={amp} onChange={(e) => setAmp(Number(e.target.value))} />
          </label>
          <div className="snd-tags">
            <b className={`snd-tag snd-tag--${hz < 250 ? 'low' : hz > 1000 ? 'high' : 'mid'}`}>{L(pitch)}</b>
            <b className="snd-tag">{L(amp >= 50 ? S.loud : S.quiet)}</b>
          </div>
          <dl className="lens-nums">
            <div>
              <dt>{L(S.perSec, { f: f(hz, 0) })}</dt>
              <dd>{L(S.period, { t: f(1000 / hz, 2) })}</dd>
            </div>
          </dl>
          <p className="refr-note">{L(S.rule)}</p>
          <div className="snd-range" aria-label={L(S.range)}>
            <span className="snd-range__title">{L(S.range)}</span>
            <div className="snd-range__bar">
              <i className="snd-zone snd-zone--infra" style={{ left: 0, width: `${logPos(20)}%` }}>
                {L(S.infra)}
              </i>
              <i className="snd-zone snd-zone--human" style={{ left: `${logPos(20)}%`, width: `${logPos(20000) - logPos(20)}%` }}>
                {L(S.human)}
              </i>
              <i className="snd-zone snd-zone--ultra" style={{ left: `${logPos(20000)}%`, right: 0 }}>
                {L(S.ultra)}
              </i>
              <b className="snd-marker" style={{ left: `${logPos(hz)}%` }} />
            </div>
            <div className="snd-animals">
              {[
                ['elephant', 5, 12000],
                ['dog', 67, 45000],
                ['bat', 2000, 100000],
              ].map(([k, a, b]) => (
                <span key={k as string} style={{ left: `${logPos(a as number)}%`, width: `${logPos(b as number) - logPos(a as number)}%` }}>
                  {L(S[k as 'dog'])}
                </span>
              ))}
            </div>
            <div className="snd-ticks">
              {[1, 10, 100, 1000, 10000, 100000].map((t) => (
                <span key={t} style={{ left: `${logPos(t)}%` }}>
                  {t >= 1000 ? `${t / 1000}k` : t}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
