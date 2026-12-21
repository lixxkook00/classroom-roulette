import { useMemo, useState } from 'react'
import { MOLECULES, type Molecule } from '../data/organic'
import { Molecule3D } from '../components/organic/Molecule3D'
import { COMMON, sfx, useL, useScore } from './kit'
import { F, ScoreChip, Verdict } from './ui'

/*
 * Molecule builder: put atoms on a grid, tap the line between two neighbours to change the bond
 * (single → double → triple → none). Every atom must use exactly its valence (C 4, O 2, H 1).
 * The build is compared with the real molecule's structure, so an isomer (e.g. CH3–O–CH3 for
 * C2H6O) is spotted and explained. Getting it right reveals the 3-D model.
 */

type Kind = 'C' | 'H' | 'O'
const VALENCE: Record<Kind, number> = { C: 4, O: 2, H: 1 }
const COLS = 7
const ROWS = 5
const TARGETS = ['methane', 'ethane', 'ethylene', 'acetylene', 'methanol', 'ethanol', 'aceticAcid']

const S = {
  intro: {
    vi: 'Chọn nguyên tử rồi bấm vào ô để đặt. Bấm vào vạch nối giữa hai nguyên tử để đổi liên kết: đơn → đôi → ba → bỏ. Mỗi nguyên tử phải dùng đủ hoá trị: C (IV), O (II), H (I).',
    en: 'Pick an atom, then tap a square to place it. Tap the line between two atoms to change the bond: single → double → triple → none. Every atom must use its exact valence: C 4, O 2, H 1.',
  },
  build: { vi: 'Hãy lắp phân tử', en: 'Build' },
  erase: { vi: 'Xoá', en: 'Erase' },
  fillH: { vi: 'Thêm H vào chỗ trống', en: 'Fill in the H' },
  clear: { vi: 'Xoá hết', en: 'Clear all' },
  need: { vi: 'Cần', en: 'Needs' },
  have: { vi: 'Bạn đã lắp', en: 'You built' },
  freeBonds: { vi: '{a} còn thiếu liên kết (còn {n}).', en: '{a} still has {n} free bond(s).' },
  tooMany: { vi: '{a} có quá nhiều liên kết (hoá trị chỉ {v}).', en: '{a} has too many bonds (valence is only {v}).' },
  wrongFormula: { vi: 'Công thức chưa đúng: bạn lắp {have}, cần {need}.', en: 'Wrong formula: you built {have}, the target is {need}.' },
  apart: { vi: 'Các nguyên tử phải nối thành một phân tử.', en: 'All the atoms must be joined into one molecule.' },
  isomer: {
    vi: 'Đúng công thức phân tử {f} và đủ hoá trị — nhưng đây là một chất KHÁC (đồng phân)! Các nguyên tử phải liên kết theo thứ tự khác.',
    en: 'Right formula {f} and every valence is used — but this is a DIFFERENT substance (an isomer)! The atoms must be joined in another order.',
  },
  done: { vi: 'Tuyệt vời! Đây chính là {n}.', en: 'Brilliant! That is {n}.' },
  empty: { vi: 'Bắt đầu bằng một nguyên tử C.', en: 'Start with a C atom.' },
  bondAria: { vi: 'Liên kết, bấm để đổi', en: 'Bond — tap to change' },
  cellAria: { vi: 'Ô {r},{c}', en: 'Square {r},{c}' },
} as const

type Cell = Kind | null
const bkey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)
const rc = (i: number) => [Math.floor(i / COLS), i % COLS] as const
const neighbours = (i: number) => {
  const [r, c] = rc(i)
  const out: number[] = []
  if (r > 0) out.push(i - COLS)
  if (r < ROWS - 1) out.push(i + COLS)
  if (c > 0) out.push(i - 1)
  if (c < COLS - 1) out.push(i + 1)
  return out
}

/** Order-independent description of a structure: each atom with its bonded neighbours. */
function signature(atoms: { kind: string; nb: { kind: string; order: number }[] }[]): string {
  return atoms
    .map((a) => `${a.kind}[${a.nb.map((n) => `${n.order}${n.kind}`).sort().join(',')}]`)
    .sort()
    .join(';')
}

function targetSignature(m: Molecule): string {
  return signature(
    m.atoms.map((a) => ({
      kind: a.kind,
      nb: m.bonds
        .filter(([x, y]) => x === a.id || y === a.id)
        .map(([x, y, o]) => ({ kind: m.atoms.find((b) => b.id === (x === a.id ? y : x))!.kind, order: o ?? 1 })),
    })),
  )
}

const formulaOf = (count: Record<string, number>) =>
  (['C', 'H', 'O'] as const).map((k) => (count[k] ? `${k}${count[k] > 1 ? count[k] : ''}` : '')).join('')

export function MoleculeBuilder() {
  const L = useL()
  const score = useScore()
  const [targetId, setTargetId] = useState(TARGETS[0])
  const target = MOLECULES[targetId]
  const [cells, setCells] = useState<Cell[]>(() => Array.from({ length: COLS * ROWS }, () => null))
  const [bonds, setBonds] = useState<Record<string, number>>({})
  const [tool, setTool] = useState<Kind | 'erase'>('C')
  const [result, setResult] = useState<null | { ok: boolean | 'almost'; text: string }>(null)
  const [solved, setSolved] = useState<Set<string>>(new Set())

  const used = (i: number, b = bonds) => neighbours(i).reduce((s, j) => s + (b[bkey(i, j)] ?? 0), 0)

  const reset = () => {
    setCells(Array.from({ length: COLS * ROWS }, () => null))
    setBonds({})
    setResult(null)
  }

  const choose = (id: string) => {
    setTargetId(id)
    reset()
  }

  const tapCell = (i: number) => {
    if (result?.ok === true) return
    setResult(null)
    if (tool === 'erase') {
      if (!cells[i]) return
      sfx.tick()
      setCells((c) => c.map((x, j) => (j === i ? null : x)))
      setBonds((b) => Object.fromEntries(Object.entries(b).filter(([k]) => !k.split('-').map(Number).includes(i))))
      return
    }
    if (cells[i]) return
    sfx.tick()
    const nextCells = cells.map((x, j) => (j === i ? tool : x))
    // Join the new atom to neighbours that still have room, one single bond each.
    const nb = { ...bonds }
    let free = VALENCE[tool]
    for (const j of neighbours(i)) {
      const k = nextCells[j]
      if (!k || free === 0) continue
      if (used(j, nb) < VALENCE[k]) {
        nb[bkey(i, j)] = 1
        free--
      }
    }
    setCells(nextCells)
    setBonds(nb)
  }

  const tapBond = (a: number, b: number) => {
    if (result?.ok === true) return
    sfx.tick()
    setResult(null)
    const k = bkey(a, b)
    setBonds((x) => ({ ...x, [k]: ((x[k] ?? 0) + 1) % 4 }))
  }

  const fillH = () => {
    if (result?.ok === true) return
    const c = cells.slice()
    const b = { ...bonds }
    c.forEach((kind, i) => {
      if (!kind || kind === 'H') return
      let free = VALENCE[kind] - used(i, b)
      for (const j of neighbours(i)) {
        if (free <= 0) break
        if (c[j]) continue
        c[j] = 'H'
        b[bkey(i, j)] = 1
        free--
      }
    })
    sfx.lock()
    setCells(c)
    setBonds(b)
    setResult(null)
  }

  const counts = useMemo(() => {
    const out: Record<string, number> = {}
    for (const k of cells) if (k) out[k] = (out[k] ?? 0) + 1
    return out
  }, [cells])

  const check = () => {
    const idx = cells.map((k, i) => (k ? i : -1)).filter((i) => i >= 0)
    if (!idx.length) return setResult({ ok: false, text: L(S.empty) })
    for (const i of idx) {
      const k = cells[i] as Kind
      const u = used(i)
      if (u > VALENCE[k]) return fail(L(S.tooMany, { a: k, v: VALENCE[k] }))
      if (u < VALENCE[k]) return fail(L(S.freeBonds, { a: k, n: VALENCE[k] - u }))
    }
    // Connected?
    const seen = new Set([idx[0]])
    const stack = [idx[0]]
    while (stack.length) {
      const i = stack.pop()!
      for (const j of neighbours(i)) {
        if (cells[j] && (bonds[bkey(i, j)] ?? 0) > 0 && !seen.has(j)) {
          seen.add(j)
          stack.push(j)
        }
      }
    }
    if (seen.size !== idx.length) return fail(L(S.apart))
    const have = formulaOf(counts)
    const need = formulaOf(Object.fromEntries(['C', 'H', 'O'].map((k) => [k, target.atoms.filter((a) => a.kind === k).length])))
    if (have !== need) return fail(L(S.wrongFormula, { have, need }))
    const sig = signature(
      idx.map((i) => ({
        kind: cells[i]!,
        nb: neighbours(i)
          .filter((j) => cells[j] && (bonds[bkey(i, j)] ?? 0) > 0)
          .map((j) => ({ kind: cells[j]!, order: bonds[bkey(i, j)] })),
      })),
    )
    if (sig !== targetSignature(target)) {
      sfx.lock()
      return setResult({ ok: 'almost', text: L(S.isomer, { f: need }) })
    }
    sfx.right()
    if (!solved.has(targetId)) score.right(10)
    setSolved((s) => new Set(s).add(targetId))
    setResult({ ok: true, text: L(S.done, { n: L(target.name) }) })
  }

  function fail(text: string) {
    sfx.wrong()
    score.wrong()
    setResult({ ok: false, text })
  }

  const cellSize = 100
  const W = COLS * cellSize
  const H = ROWS * cellSize
  const centre = (i: number) => {
    const [r, c] = rc(i)
    return { x: c * cellSize + cellSize / 2, y: r * cellSize + cellSize / 2 }
  }
  const pairs: [number, number][] = []
  cells.forEach((k, i) => {
    if (!k) return
    for (const j of neighbours(i)) if (j > i && cells[j]) pairs.push([i, j])
  })

  return (
    <div className="cx-game mb">
      <div className="cx-bar">
        <div className="mb-targets" role="group" aria-label={L(S.build)}>
          {TARGETS.map((id) => (
            <button key={id} type="button" className={`mb-target${id === targetId ? ' is-on' : ''}${solved.has(id) ? ' is-solved' : ''}`} aria-pressed={id === targetId} onClick={() => choose(id)}>
              <span>{L(MOLECULES[id].name)}</span>
              <F f={MOLECULES[id].formula} />
            </button>
          ))}
        </div>
        <ScoreChip label={L(COMMON.score)} points={score.points} streak={score.streak} />
      </div>

      <div className="mb-main">
        <div className="mb-left">
          <p className="cx-intro">{L(S.intro)}</p>
          <div className="mb-tools" role="group">
            {(['C', 'H', 'O'] as const).map((k) => (
              <button key={k} type="button" className={`mb-tool mb-tool--${k}${tool === k ? ' is-on' : ''}`} aria-pressed={tool === k} onClick={() => setTool(k)}>
                {k}
                <small>{['', 'I', 'II', '', 'IV'][VALENCE[k]]}</small>
              </button>
            ))}
            <button type="button" className={`mb-tool mb-tool--erase${tool === 'erase' ? ' is-on' : ''}`} aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>
              ⌫<small>{L(S.erase)}</small>
            </button>
          </div>
          <div className="mb-goal">
            <span>
              {L(S.need)}: <b>{L(target.name)}</b> <F f={target.formula} />
            </span>
            <span>
              {L(S.have)}: <b>{formulaOf(counts) ? <F f={formulaOf(counts)} /> : '—'}</b>
            </span>
          </div>
          <div className="cx-feedback">{result && <Verdict ok={result.ok}>{result.text}</Verdict>}</div>
          <div className="cx-actions">
            <button type="button" className="btn btn--link btn--small" onClick={reset}>
              {L(S.clear)}
            </button>
            <button type="button" className="btn btn--small" onClick={fillH} disabled={result?.ok === true}>
              + H
            </button>
            {result?.ok === true ? (
              <button type="button" className="btn btn--solid" onClick={() => choose(TARGETS[(TARGETS.indexOf(targetId) + 1) % TARGETS.length])}>
                {L(COMMON.next)}
              </button>
            ) : (
              <button type="button" className="btn btn--solid" onClick={check}>
                {L(COMMON.check)}
              </button>
            )}
          </div>
        </div>

        <div className="mb-stage">
          {result?.ok === true ? (
            <div className="mb-3d">
              <Molecule3D mol={target} label={`${L(target.name)} — ${target.condensed}`} />
              <p className="lab-caption">
                <F f={target.condensed} />
              </p>
            </div>
          ) : (
            <svg className="mb-board" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={L(S.build)}>
              {cells.map((_, i) => {
                const { x, y } = centre(i)
                return (
                  <rect
                    key={i}
                    className="mb-cell"
                    x={x - cellSize / 2 + 3}
                    y={y - cellSize / 2 + 3}
                    width={cellSize - 6}
                    height={cellSize - 6}
                    rx={12}
                    onClick={() => tapCell(i)}
                    role="button"
                    aria-label={L(S.cellAria, { r: rc(i)[0] + 1, c: rc(i)[1] + 1 })}
                  />
                )
              })}
              {pairs.map(([a, b]) => {
                const p = centre(a)
                const q = centre(b)
                const order = bonds[bkey(a, b)] ?? 0
                const horiz = p.y === q.y
                const lines = order === 0 ? [0] : order === 1 ? [0] : order === 2 ? [-7, 7] : [-11, 0, 11]
                return (
                  <g key={`${a}-${b}`} className={`mb-bond mb-bond--${order}`} onClick={() => tapBond(a, b)} role="button" aria-label={`${L(S.bondAria)} (${order})`}>
                    <rect x={Math.min(p.x, q.x) + (horiz ? 26 : -18)} y={Math.min(p.y, q.y) + (horiz ? -18 : 26)} width={horiz ? cellSize - 52 : 36} height={horiz ? 36 : cellSize - 52} className="mb-bond__hit" />
                    {lines.map((d) => (
                      <line key={d} x1={p.x + (horiz ? 28 : d)} y1={p.y + (horiz ? d : 28)} x2={q.x - (horiz ? 28 : -d)} y2={q.y - (horiz ? -d : 28)} />
                    ))}
                  </g>
                )
              })}
              {cells.map((k, i) => {
                if (!k) return null
                const { x, y } = centre(i)
                const free = VALENCE[k] - used(i)
                return (
                  <g key={`a${i}`} className={`mb-atom mb-atom--${k}${free === 0 ? ' is-full' : free < 0 ? ' is-over' : ''}`} onClick={() => tapCell(i)}>
                    <circle cx={x} cy={y} r={k === 'H' ? 20 : 27} />
                    <text x={x} y={y + 1} dominantBaseline="middle" textAnchor="middle">
                      {k}
                    </text>
                    {free > 0 &&
                      Array.from({ length: free }, (_, d) => <circle key={d} className="mb-free" cx={x - (free - 1) * 6 + d * 12} cy={y + (k === 'H' ? 31 : 38)} r={4} />)}
                  </g>
                )
              })}
            </svg>
          )}
        </div>
      </div>
    </div>
  )
}
