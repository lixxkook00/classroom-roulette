import { useMemo, useState } from 'react'
import { ANIONS, ION_PAIRS, NAME_TWINS, solubility, type Solubility } from './data'
import { chargeText, ionFormula, type Ion } from './formula'
import { COMMON, pick, sfx, shuffle, useL, useScore } from './kit'
import { F, LevelSeg, ScoreChip, Verdict } from './ui'

const S = {
  intro: {
    vi: 'Ghép ion thành hợp chất trung hoà điện: chọn số ion mỗi loại sao cho tổng điện tích bằng 0, rồi chọn tên đúng.',
    en: 'Combine the ions into a neutral compound: pick how many of each ion so the charges add up to zero, then pick its name.',
  },
  step1: { vi: '1. Công thức', en: '1. Formula' },
  step2: { vi: '2. Tên gọi', en: '2. Name' },
  howMany: { vi: 'Số ion', en: 'How many' },
  charge: { vi: 'Tổng điện tích: {c}', en: 'Total charge: {c}' },
  neutral: { vi: 'Trung hoà điện ✓', en: 'Neutral ✓' },
  notMin: { vi: 'Trung hoà, nhưng chưa phải tỉ lệ tối giản.', en: 'Neutral, but not the simplest ratio.' },
  notNeutral: { vi: 'Tổng điện tích phải bằng 0.', en: 'The charges must add up to 0.' },
  formulaOk: { vi: 'Đúng! Công thức là', en: 'Right! The formula is' },
  why: { vi: 'Vì {a} × ({ca}) + {b} × ({cb}) = 0', en: 'Because {a} × ({ca}) + {b} × ({cb}) = 0' },
  pickName: { vi: 'Chất này tên là gì?', en: 'What is it called?' },
  solubility: { vi: 'Tính tan trong nước', en: 'In water' },
  sol: {
    soluble: { vi: 'Tan (T)', en: 'Soluble' },
    slight: { vi: 'Ít tan (I)', en: 'Slightly soluble' },
    insoluble: { vi: 'Không tan (K) — kết tủa', en: 'Insoluble — a precipitate' },
    oxide: { vi: 'Oxide (oxit)', en: 'An oxide' },
  } satisfies Record<Solubility, { vi: string; en: string }>,
  modeMix: { vi: 'Ngẫu nhiên', en: 'Random' },
  modeHard: { vi: 'Ion đa nguyên tử', en: 'Polyatomic ions' },
  cation: { vi: 'Cation', en: 'Cation' },
  anion: { vi: 'Anion', en: 'Anion' },
} as const

const polyatomic = (i: Ion) => /[A-Z].*[A-Z]|\d/.test(i.f)

function IonCard({ ion, kind, label }: { ion: Ion; kind: 'cat' | 'an'; label: string }) {
  return (
    <div className={`ion-card ion-card--${kind}`}>
      <span className="ion-card__kind">{label}</span>
      <span className="ion-card__f">
        <F f={ion.f} />
        <sup>{chargeText(ion.charge)}</sup>
      </span>
      <span className="ion-card__name">{ion.name}</span>
    </div>
  )
}

/** Builds 4 name options: the right one plus easy-to-confuse twins. */
function nameOptions(cat: Ion, an: Ion): string[] {
  const right = `${cat.name} ${an.name}`
  const opts = new Set([right])
  for (const t of NAME_TWINS[an.name] ?? []) opts.add(`${cat.name} ${t}`)
  for (const t of NAME_TWINS[cat.name] ?? []) opts.add(`${t} ${an.name}`)
  while (opts.size < 4) {
    const other = pick(ANIONS).name
    opts.add(`${cat.name} ${other}`)
  }
  const wrongs = [...opts].filter((o) => o !== right)
  return shuffle([right, ...shuffle(wrongs).slice(0, 3)])
}

export function IonGame() {
  const L = useL()
  const score = useScore()
  const [mode, setMode] = useState<'mix' | 'poly'>('mix')
  const draw = (m = mode) => {
    const pool = m === 'poly' ? ION_PAIRS.filter((p) => polyatomic(p.an) || polyatomic(p.cat)) : ION_PAIRS
    return pick(pool)
  }
  const [pair, setPair] = useState(draw)
  const [x, setX] = useState(1)
  const [y, setY] = useState(1)
  const [stage, setStage] = useState<'formula' | 'name' | 'done'>('formula')
  const [msg, setMsg] = useState<null | 'notMin' | 'notNeutral'>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const options = useMemo(() => nameOptions(pair.cat, pair.an), [pair])

  const { cat, an } = pair
  const total = x * cat.charge + y * an.charge
  const right = `${cat.name} ${an.name}`
  const formula = ionFormula(cat, an)

  const next = (m = mode) => {
    setPair(draw(m))
    setX(1)
    setY(1)
    setStage('formula')
    setMsg(null)
    setChosen(null)
    setMistakes(0)
  }

  const checkFormula = () => {
    if (total !== 0) {
      setMsg('notNeutral')
      setMistakes((k) => k + 1)
      sfx.wrong()
      return
    }
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
    if (g(x, y) > 1) {
      setMsg('notMin')
      sfx.lock()
      return
    }
    setMsg(null)
    setStage('name')
    sfx.lock()
  }

  const chooseName = (n: string) => {
    if (stage !== 'name') return
    setChosen(n)
    if (n === right) {
      setStage('done')
      sfx.right()
      score.right(mistakes ? 5 : 10)
    } else {
      setMistakes((k) => k + 1)
      sfx.wrong()
      score.wrong()
    }
  }

  const stepper = (v: number, set: (n: number) => void, label: string) => (
    <div className="ion-step">
      <span className="ion-step__label">{label}</span>
      <button type="button" className="bal-coef__btn" onClick={() => (sfx.tick(), set(Math.min(6, v + 1)), setMsg(null))} disabled={stage !== 'formula'} aria-label={`${label} +1`}>
        ▲
      </button>
      <span key={v} className="bal-coef__n">
        {v}
      </span>
      <button type="button" className="bal-coef__btn" onClick={() => (sfx.tick(), set(Math.max(1, v - 1)), setMsg(null))} disabled={stage !== 'formula' || v === 1} aria-label={`${label} −1`}>
        ▼
      </button>
    </div>
  )

  const sol = solubility(cat, an)

  return (
    <div className="cx-game">
      <div className="cx-bar">
        <LevelSeg
          label={L(COMMON.level)}
          value={mode}
          onChange={(m) => {
            setMode(m)
            next(m)
          }}
          options={[
            { v: 'mix' as const, label: L(S.modeMix) },
            { v: 'poly' as const, label: L(S.modeHard) },
          ]}
        />
        <p className="cx-intro">{L(S.intro)}</p>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>

      <div className="ion-board">
        <div className="ion-side">
          <IonCard ion={cat} kind="cat" label={L(S.cation)} />
          {stepper(x, setX, `${L(S.howMany)} ${cat.f}`)}
          <div className="ion-stack" aria-hidden="true">
            {Array.from({ length: x }, (_, i) => (
              <span key={i} className="ion-ball ion-ball--cat">
                {chargeText(cat.charge)}
              </span>
            ))}
          </div>
        </div>
        <div className="ion-mid">
          <span className="ion-plus">+</span>
          <div className={`ion-total${total === 0 ? ' is-zero' : ''}`}>{total === 0 ? L(S.neutral) : L(S.charge, { c: total > 0 ? `+${total}` : total })}</div>
          {stage !== 'formula' && (
            <div className="ion-result">
              <span className="ion-result__label">{L(S.formulaOk)}</span>
              <span className="ion-result__f">
                <F f={formula} />
              </span>
              <span className="ion-result__why">{L(S.why, { a: x, ca: cat.charge > 0 ? `+${cat.charge}` : cat.charge, b: y, cb: an.charge })}</span>
            </div>
          )}
        </div>
        <div className="ion-side">
          <IonCard ion={an} kind="an" label={L(S.anion)} />
          {stepper(y, setY, `${L(S.howMany)} ${an.f}`)}
          <div className="ion-stack" aria-hidden="true">
            {Array.from({ length: y }, (_, i) => (
              <span key={i} className="ion-ball ion-ball--an">
                {chargeText(an.charge)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {stage === 'formula' ? (
        <>
          <div className="cx-feedback">{msg && <Verdict ok={msg === 'notMin' ? 'almost' : false}>{L(S[msg])}</Verdict>}</div>
          <div className="cx-actions">
            <button type="button" className="btn btn--solid" onClick={checkFormula}>
              {L(COMMON.check)}
            </button>
          </div>
        </>
      ) : (
        <div className="ion-names">
          <span className="chalk-label">
            {L(S.step2)} — {L(S.pickName)}
          </span>
          <div className="ion-names__grid">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                className={`ion-name${chosen === o ? (o === right ? ' is-right' : ' is-wrong') : ''}${stage === 'done' && o === right ? ' is-right' : ''}`}
                onClick={() => chooseName(o)}
                disabled={stage === 'done'}
              >
                {o}
              </button>
            ))}
          </div>
          {stage === 'done' && (
            <div className="cx-actions">
              <span className={`ion-sol ion-sol--${sol}`}>
                {L(S.solubility)}: <b>{L(S.sol[sol])}</b>
              </span>
              <button type="button" className="btn btn--solid" onClick={() => next()}>
                {L(COMMON.next)}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
