import { Suspense, lazy, useEffect, useState } from 'react'
import { QrIcon } from '../components/chemText'
import { studentUrl, viewTransition } from '../util'
import { ChemIcon } from './icons'
import { useL, type Txt } from './kit'

/*
 * "Hoá học" tab: a menu of chemistry activities for the projector or students' phones.
 * Each activity is its own chunk, so opening the menu stays light; #/chem?tool=balance opens one directly.
 */

const QrDialog = lazy(() => import('../components/QrDialog').then((m) => ({ default: m.QrDialog })))
const BalanceGame = lazy(() => import('./BalanceGame').then((m) => ({ default: m.BalanceGame })))
const IonGame = lazy(() => import('./IonGame').then((m) => ({ default: m.IonGame })))
const MoleculeBuilder = lazy(() => import('./MoleculeBuilder').then((m) => ({ default: m.MoleculeBuilder })))
const ReactivityLab = lazy(() => import('./ReactivityLab').then((m) => ({ default: m.ReactivityLab })))
const PhLab = lazy(() => import('./PhLab').then((m) => ({ default: m.PhLab })))
const StoichTrainer = lazy(() => import('./StoichTrainer').then((m) => ({ default: m.StoichTrainer })))

const TOOLS = ['balance', 'ions', 'molecule', 'reactivity', 'ph', 'stoich', 'trends'] as const
type Tool = (typeof TOOLS)[number]

const INFO: Record<Tool, { title: Txt; sub: Txt; group: 'game' | 'lab' | 'calc' }> = {
  balance: { group: 'game', title: { vi: 'Cân bằng phương trình', en: 'Balance the equation' }, sub: { vi: 'Chỉnh hệ số, đếm nguyên tử hai vế — 3 mức độ.', en: 'Set the coefficients and count atoms on both sides — 3 levels.' } },
  ions: { group: 'game', title: { vi: 'Ghép ion', en: 'Ion matching' }, sub: { vi: 'Lập công thức từ cation và anion, gọi tên và xem tính tan.', en: 'Build the formula from a cation and an anion, name it, check if it dissolves.' } },
  molecule: { group: 'game', title: { vi: 'Lắp ráp phân tử', en: 'Molecule builder' }, sub: { vi: 'Lắp CH4, C2H4, C2H5OH… đúng hoá trị, rồi xem mô hình 3D.', en: 'Build CH4, C2H4, C2H5OH… with the right valences, then see it in 3-D.' } },
  reactivity: { group: 'lab', title: { vi: 'Dãy hoạt động kim loại', en: 'Metal reactivity series' }, sub: { vi: 'Thả kim loại vào acid hay dung dịch muối — đoán trước, rồi quan sát.', en: 'Drop a metal into acid or a salt solution — predict, then watch.' } },
  ph: { group: 'lab', title: { vi: 'Acid – base & pH', en: 'Acids, bases & pH' }, sub: { vi: 'Quỳ tím, phenolphthalein, chỉ thị vạn năng và máy đo pH. Thử thách trung hoà!', en: 'Litmus, phenolphthalein, universal indicator and a pH meter. Neutralisation challenge!' } },
  stoich: { group: 'calc', title: { vi: 'Tính theo phương trình', en: 'Reaction calculations' }, sub: { vi: 'Bài tập mới mỗi lần, lời giải 3 bước hiện dần.', en: 'A new problem every time, with a 3-step worked solution.' } },
  trends: { group: 'calc', title: { vi: 'Xu hướng bảng tuần hoàn', en: 'Periodic trends' }, sub: { vi: 'Mở bảng tuần hoàn tô màu theo bán kính, độ âm điện, năng lượng ion hoá.', en: 'Opens the periodic table coloured by radius, electronegativity or ionisation energy.' } },
}

const S = {
  title: { vi: 'Góc Hoá học', en: 'Chemistry corner' },
  sub: { vi: 'Trò chơi, phòng thí nghiệm ảo và luyện tính toán — dùng trên máy chiếu hoặc điện thoại.', en: 'Games, virtual labs and calculation practice — on the projector or on phones.' },
  back: { vi: '← Tất cả hoạt động', en: '← All activities' },
  share: { vi: 'Chia sẻ', en: 'Share' },
  game: { vi: 'Trò chơi', en: 'Games' },
  lab: { vi: 'Thí nghiệm ảo', en: 'Virtual labs' },
  calc: { vi: 'Tính toán & lí thuyết', en: 'Calculations & theory' },
  loading: { vi: 'Đang tải…', en: 'Loading…' },
} satisfies Record<string, Txt>

const isTool = (x: string | null): x is Tool => !!x && (TOOLS as readonly string[]).includes(x)

export function ChemHub({ tool: fromLink, canShare }: { tool: string | null; canShare: boolean }) {
  const L = useL()
  const [tool, setToolState] = useState<Tool | null>(isTool(fromLink) && fromLink !== 'trends' ? fromLink : null)
  const [qr, setQr] = useState(false)
  // Old links to the trends page open the periodic table in trend mode.
  useEffect(() => {
    if (fromLink === 'trends') window.location.replace('#/table?trend=radius')
  }, [fromLink])

  const setTool = (t: Tool | null) => {
    // Trends live on the periodic table itself now.
    if (t === 'trends') {
      window.location.hash = '#/table?trend=radius'
      return
    }
    window.history.replaceState(null, '', t ? `#/chem?tool=${t}` : '#/chem')
    viewTransition(t ? 'forward' : 'back', () => setToolState(t))
  }

  const info = tool ? INFO[tool] : null

  return (
    <div className="board lab chem">
      <header className="topbar">
        <div className="topbar__title">
          <h1 className={`chalk-title chem-title chem-title--${info ? info.group : 'hub'}`}>
            <ChemIcon name={tool ?? 'hub'} size={46} />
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
            {(['game', 'lab', 'calc'] as const).map((g) => (
              <section key={g} className="chem-group">
                <h2 className="chem-group__title">{L(S[g])}</h2>
                <div className="chem-cards">
                  {TOOLS.filter((t) => INFO[t].group === g).map((t, i) => (
                    <button key={t} type="button" className={`chem-card chem-card--${g}`} style={{ animationDelay: `${i * 60}ms` }} onClick={() => setTool(t)}>
                      <span className="chem-card__icon">
                        <ChemIcon name={t} size={52} />
                      </span>
                      <span className="chem-card__title">{L(INFO[t].title)}</span>
                      <span className="chem-card__sub">{L(INFO[t].sub)}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <Suspense fallback={<p className="muted">{L(S.loading)}</p>}>
            {tool === 'balance' ? (
              <BalanceGame />
            ) : tool === 'ions' ? (
              <IonGame />
            ) : tool === 'molecule' ? (
              <MoleculeBuilder />
            ) : tool === 'reactivity' ? (
              <ReactivityLab />
            ) : tool === 'ph' ? (
              <PhLab />
            ) : (
              <StoichTrainer />
            )}
          </Suspense>
        )}
      </main>

      {qr && (
        <Suspense fallback={null}>
          <QrDialog title={info ? L(info.title) : L(S.title)} url={studentUrl(tool ? `chem?tool=${tool}` : 'chem')} onClose={() => setQr(false)} />
        </Suspense>
      )}
    </div>
  )
}
