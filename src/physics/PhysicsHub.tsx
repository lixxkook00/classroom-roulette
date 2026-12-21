import { Suspense, lazy, useState, type CSSProperties } from 'react'
import { QrIcon } from '../components/chemText'
import { studentUrl } from '../util'
import { useL, type Txt } from '../chem/kit'
import { PhysicsIcon, type PhysIcon } from './icons'

/*
 * "Vật lí" tab: physics activities from KHTN 6–9 for the projector or students' phones.
 * Each activity is its own chunk; #/physics?tool=lens opens one directly.
 */

const QrDialog = lazy(() => import('../components/QrDialog').then((m) => ({ default: m.QrDialog })))
const LensLab = lazy(() => import('./LensLab').then((m) => ({ default: m.LensLab })))
const RefractionLab = lazy(() => import('./RefractionLab').then((m) => ({ default: m.RefractionLab })))
const CircuitLab = lazy(() => import('./CircuitLab').then((m) => ({ default: m.CircuitLab })))
const SoundScope = lazy(() => import('./SoundScope').then((m) => ({ default: m.SoundScope })))
const FloatLab = lazy(() => import('./FloatLab').then((m) => ({ default: m.FloatLab })))
const LeverGame = lazy(() => import('./LeverGame').then((m) => ({ default: m.LeverGame })))
const SkyLab = lazy(() => import('./SkyLab').then((m) => ({ default: m.SkyLab })))
const EnergyLab = lazy(() => import('./EnergyLab').then((m) => ({ default: m.EnergyLab })))
const PhysicsTrainer = lazy(() => import('./PhysicsTrainer').then((m) => ({ default: m.PhysicsTrainer })))

const TOOLS = ['lens', 'refraction', 'sound', 'circuit', 'energy', 'float', 'lever', 'sky', 'calc'] as const
type Tool = (typeof TOOLS)[number]
type Group = 'light' | 'power' | 'force' | 'more'

const GROUP_COLOR: Record<Group, string> = { light: '#7fe0e8', power: '#f6e27a', force: '#d3b3ff', more: '#ffb38f' }

const INFO: Record<Tool, { group: Group; grade: string; title: Txt; sub: Txt }> = {
  lens: { group: 'light', grade: '9', title: { vi: 'Thấu kính & ảnh', en: 'Lenses & images' }, sub: { vi: 'Kéo vật trước thấu kính hội tụ / phân kì — 3 tia đặc biệt tự vẽ, ảnh hiện ra.', en: 'Drag an object in front of a converging or diverging lens — the 3 key rays draw themselves.' } },
  refraction: { group: 'light', grade: '9', title: { vi: 'Khúc xạ & lăng kính', en: 'Refraction & prisms' }, sub: { vi: 'Chiếu tia laser qua nước, thuỷ tinh; phản xạ toàn phần; lăng kính tách ánh sáng trắng.', en: 'Shine a laser into water or glass; total internal reflection; a prism splits white light.' } },
  sound: { group: 'light', grade: '7', title: { vi: 'Sóng âm', en: 'Sound waves' }, sub: { vi: 'Nghe và nhìn âm thanh: tần số cao → âm cao, biên độ lớn → âm to.', en: 'Hear and see sound: higher frequency → higher pitch, bigger amplitude → louder.' } },
  circuit: { group: 'power', grade: '8–9', title: { vi: 'Mạch điện', en: 'Circuits' }, sub: { vi: 'Mắc nối tiếp, song song; đèn sáng mạnh yếu, ampe kế, vôn kế, định luật Ohm.', en: 'Series and parallel; bulbs glow brighter or dimmer; ammeter, voltmeter, Ohm’s law.' } },
  energy: { group: 'power', grade: '9', title: { vi: 'Động năng & thế năng', en: 'Kinetic & potential energy' }, sub: { vi: 'Con lắc và đường trượt: động năng, thế năng đổi chỗ, cơ năng được bảo toàn.', en: 'Pendulum and slide: kinetic and potential energy trade places, the total stays.' } },
  float: { group: 'force', grade: '8', title: { vi: 'Nổi hay chìm?', en: 'Sink or float?' }, sub: { vi: 'Thả gỗ, sắt, đá… vào nước, dầu, nước muối — khối lượng riêng và lực đẩy Archimedes.', en: 'Drop wood, iron, ice… into water, oil, salt water — density and buoyancy.' } },
  lever: { group: 'force', grade: '8', title: { vi: 'Cân bằng đòn bẩy', en: 'Balance the seesaw' }, sub: { vi: 'Đặt quả nặng cho đòn bẩy thăng bằng — moment lực F·d.', en: 'Place weights until the lever balances — moments F·d.' } },
  sky: { group: 'more', grade: '6', title: { vi: 'Mặt Trời & Mặt Trăng', en: 'Sun & Moon' }, sub: { vi: 'Ngày đêm, mọc lặn; Mặt Trăng quay quanh Trái Đất và các hình dạng nhìn thấy.', en: 'Day and night, sunrise and sunset; the Moon’s orbit and its shapes.' } },
  calc: { group: 'more', grade: '7–9', title: { vi: 'Luyện tính toán', en: 'Calculation practice' }, sub: { vi: 'Tốc độ, áp suất, lực đẩy, moment, định luật Ohm, công suất, máy biến áp… lời giải từng bước.', en: 'Speed, pressure, buoyancy, moments, Ohm’s law, power, transformers… step by step.' } },
}

const S = {
  title: { vi: 'Góc Vật lí', en: 'Physics corner' },
  sub: { vi: 'Thí nghiệm ảo và luyện tập cho phần Vật lí của KHTN 6–9 — dùng trên máy chiếu hoặc điện thoại.', en: 'Virtual experiments and practice for the physics in KHTN 6–9 — on the projector or on phones.' },
  back: { vi: '← Tất cả hoạt động', en: '← All activities' },
  share: { vi: 'Chia sẻ', en: 'Share' },
  light: { vi: 'Ánh sáng & âm thanh', en: 'Light & sound' },
  power: { vi: 'Điện & năng lượng', en: 'Electricity & energy' },
  force: { vi: 'Lực & chất lỏng', en: 'Forces & liquids' },
  more: { vi: 'Bầu trời & luyện tập', en: 'Sky & practice' },
  grade: { vi: 'Lớp {g}', en: 'Grade {g}' },
  loading: { vi: 'Đang tải…', en: 'Loading…' },
} satisfies Record<string, Txt>

const isTool = (x: string | null): x is Tool => !!x && (TOOLS as readonly string[]).includes(x)

export function PhysicsHub({ tool: fromLink, canShare }: { tool: string | null; canShare: boolean }) {
  const L = useL()
  // The open activity lives in the link, so the tab, the back button and shared links all agree.
  const tool: Tool | null = isTool(fromLink) ? fromLink : null
  const [qr, setQr] = useState(false)

  const setTool = (t: Tool | null) => {
    window.location.hash = t ? `#/physics?tool=${t}` : '#/physics'
  }

  const info = tool ? INFO[tool] : null
  const color = info ? GROUP_COLOR[info.group] : '#f6e27a'

  return (
    <div className="board lab chem phys">
      <header className="topbar">
        <div className="topbar__title">
          <h1 className="chalk-title chem-title" style={{ '--c': color } as CSSProperties}>
            <PhysicsIcon name={(tool ?? 'hub') as PhysIcon} size={46} />
            {info ? L(info.title) : L(S.title)}
          </h1>
          <span className="chalk-sub">{info ? L(info.sub) : L(S.sub)}</span>
        </div>
        <div className="topbar__controls">
          {tool && (
            <button type="button" className="btn btn--small" onClick={() => setTool(null)}>
              {L(S.back)}
            </button>
          )}
          {canShare && (
            <button type="button" className="btn btn--small qr-btn" onClick={() => setQr(true)}>
              <QrIcon /> {L(S.share)}
            </button>
          )}
        </div>
      </header>

      <main key={tool ?? 'home'} className="lab__main chem__main">
        {!tool ? (
          <div className="chem-home">
            {(['light', 'power', 'force', 'more'] as const).map((g) => (
              <section key={g} className="chem-group" style={{ '--c': GROUP_COLOR[g] } as CSSProperties}>
                <h2 className="chem-group__title" style={{ color: GROUP_COLOR[g] }}>
                  {L(S[g])}
                </h2>
                <div className="chem-cards">
                  {TOOLS.filter((t) => INFO[t].group === g).map((t, i) => (
                    <button key={t} type="button" className="chem-card" style={{ '--c': GROUP_COLOR[g], animationDelay: `${i * 60}ms` } as CSSProperties} onClick={() => setTool(t)}>
                      <span className="chem-card__icon">
                        <PhysicsIcon name={t} size={52} />
                      </span>
                      <span className="chem-card__title">
                        {L(INFO[t].title)} <span className="phys-grade">{L(S.grade, { g: INFO[t].grade })}</span>
                      </span>
                      <span className="chem-card__sub">{L(INFO[t].sub)}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <Suspense fallback={<p className="muted">{L(S.loading)}</p>}>
            {tool === 'lens' ? (
              <LensLab />
            ) : tool === 'refraction' ? (
              <RefractionLab />
            ) : tool === 'circuit' ? (
              <CircuitLab />
            ) : tool === 'sound' ? (
              <SoundScope />
            ) : tool === 'float' ? (
              <FloatLab />
            ) : tool === 'lever' ? (
              <LeverGame />
            ) : tool === 'sky' ? (
              <SkyLab />
            ) : tool === 'energy' ? (
              <EnergyLab />
            ) : (
              <PhysicsTrainer />
            )}
          </Suspense>
        )}
      </main>

      {qr && (
        <Suspense fallback={null}>
          <QrDialog title={info ? L(info.title) : L(S.title)} url={studentUrl(tool ? `physics?tool=${tool}` : 'physics')} onClose={() => setQr(false)} />
        </Suspense>
      )}
    </div>
  )
}
