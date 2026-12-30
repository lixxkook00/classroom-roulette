// Checks the "Lab hữu cơ" lessons: molecules (valence, groups), balanced equations, quiz answers.
// Run: npx tsx scripts/check-organic.ts
import { LESSONS, MOLECULES, ORGANIC_MOLECULES, type Txt } from '../src/data/organic'

let failed = 0
const fail = (where: string, msg: string) => {
  failed++
  console.log(`FAIL ${where}: ${msg}`)
}

/* ---------- molecules ---------- */
const VALENCE = { C: 4, H: 1, O: 2, N: 3, Cl: 1, R: 1 } as const
const ELEMENTS = new Set(['C', 'H', 'O', 'N', 'Cl', 'R'])
for (const m of Object.values(ORGANIC_MOLECULES)) {
  const deg = new Map(m.atoms.map((a) => [a.id, 0]))
  const ids = new Set<string>()
  for (const a of m.atoms) {
    if (ids.has(a.id)) fail(m.id, `duplicate atom ${a.id}`)
    ids.add(a.id)
  }
  for (const [a, b, o = 1] of m.bonds) {
    if (!deg.has(a) || !deg.has(b)) fail(m.id, `bond to unknown atom ${a}–${b}`)
    deg.set(a, (deg.get(a) ?? 0) + o)
    deg.set(b, (deg.get(b) ?? 0) + o)
  }
  for (const a of m.atoms) if (deg.get(a.id) !== VALENCE[a.kind as keyof typeof VALENCE]) fail(m.id, `${a.id} has ${deg.get(a.id)} bonds, needs ${VALENCE[a.kind]}`)
  for (const id of m.group?.atoms ?? []) if (!ids.has(id)) fail(m.id, `group atom ${id} missing`)
  // the molecular formula must match the atoms (skip general formulas with R)
  if (!m.atoms.some((a) => a.kind === 'R')) {
    const counts: Record<string, number> = {}
    for (const a of m.atoms) counts[a.kind] = (counts[a.kind] ?? 0) + 1
    const want = parse(m.formula)
    for (const k of new Set([...Object.keys(counts), ...Object.keys(want)])) if ((counts[k] ?? 0) !== (want[k] ?? 0)) fail(m.id, `formula ${m.formula} but atoms give ${k}${counts[k] ?? 0}`)
  }
}

/* ---------- formula parsing & balancing ---------- */
function parse(f: string): Record<string, number> {
  // strip bond marks and "n" multipliers of polymers are handled by the caller
  const s = f.replace(/[–=≡-]/g, '')
  let i = 0
  function group(): Record<string, number> {
    const out: Record<string, number> = {}
    while (i < s.length && s[i] !== ')') {
      let part: Record<string, number>
      if (s[i] === '(') {
        i++
        part = group()
        i++ // ')'
      } else {
        const m = /^(Cl|[A-Z])/.exec(s.slice(i))
        if (!m) throw new Error(`bad formula ${f} at ${s.slice(i)}`)
        i += m[0].length
        part = { [m[0]]: 1 }
      }
      const n = /^\d+/.exec(s.slice(i))
      const k = n ? Number(n[0]) : 1
      if (n) i += n[0].length
      for (const [e, c] of Object.entries(part)) out[e] = (out[e] ?? 0) + c * k
    }
    return out
  }
  return group()
}

function side(text: string): Record<string, number> | null {
  const out: Record<string, number> = {}
  for (const raw of text.split(' + ')) {
    const t = raw.trim()
    const m = /^(\d*)(n?)(.*)$/.exec(t)!
    let coef = m[1] ? Number(m[1]) : 1
    let body = m[3]
    // polymer: (unit)n → count one unit per n, and nX on the other side likewise
    const poly = /^\((.+)\)n$/.exec(body)
    if (poly) body = poly[1]
    if (!/^[A-Za-z0-9()–=≡-]+$/.test(body) || /[a-z]{2,}/.test(body.replace(/Cl/g, ''))) return null // words, e.g. "amino acid"
    if (!body.replace(/Cl/g, '').split('').every((ch) => !/[a-z]/.test(ch))) return null
    for (const [e, c] of Object.entries(parse(body))) {
      if (!ELEMENTS.has(e) && e !== 'Na' && e !== 'Ag' && e !== 'Br' && e !== 'Ca' && e !== 'K') return null
      out[e] = (out[e] ?? 0) + c * coef
    }
    coef = 1
  }
  return out
}

function balanced(where: string, left: string, right: string) {
  if (!left || !right) return
  const fix = (s: string) => s.replace(/Na/g, 'Q').replace(/Ag/g, 'J').replace(/Br/g, 'X').replace(/Ca/g, 'Z').replace(/Mg/g, 'M').replace(/Cu/g, 'U').replace(/Zn/g, 'Y')
  const unfix = (o: Record<string, number> | null) => o
  const L = unfix(side2(fix(left)))
  const R = unfix(side2(fix(right)))
  if (!L || !R) return console.log(`  (skipped ${where}: ${left} → ${right})`)
  for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) if ((L[k] ?? 0) !== (R[k] ?? 0)) fail(where, `not balanced: ${left} → ${right} (${k}: ${L[k] ?? 0} vs ${R[k] ?? 0})`)
}
// same as side() but treats the substituted one-letter symbols as elements
function side2(text: string) {
  const out: Record<string, number> = {}
  for (const raw of text.split(' + ')) {
    const m = /^(\d*)(n?)(.*)$/.exec(raw.trim())!
    const coef = m[1] ? Number(m[1]) : 1
    let body = m[3]
    const poly = /^\((.+)\)n$/.exec(body)
    if (poly) body = poly[1]
    if (/[a-z]/.test(body.replace(/Cl/g, ''))) return null
    for (const [e, c] of Object.entries(parse(body))) out[e] = (out[e] ?? 0) + c * coef
  }
  return out
}
void side

/* ---------- lessons ---------- */
const lessonIds = new Set<string>()
const txt = (where: string, t: Txt | undefined) => {
  if (t && (!t.vi.trim() || !t.en.trim())) fail(where, `empty text ${JSON.stringify(t)}`)
}
for (const l of LESSONS) {
  const w = `Bài ${l.id}`
  if (lessonIds.has(l.id)) fail(w, 'duplicate lesson id')
  lessonIds.add(l.id)
  if (!MOLECULES[l.molecule]) fail(w, `molecule ${l.molecule} missing`)
  for (const c of l.compare ?? []) if (!MOLECULES[c]) fail(w, `compare molecule ${c} missing`)
  if (l.compare && !l.compare.includes(l.molecule)) fail(w, 'compare does not include the lesson molecule')
  const rids = new Set<string>()
  for (const r of l.reactions) {
    if (rids.has(r.id)) fail(w, `duplicate reaction ${r.id}`)
    rids.add(r.id)
    for (const t of [r.title, r.start, r.hint, r.observe, r.meaning, r.cond]) txt(`${w}/${r.id}`, t)
    balanced(`${w}/${r.id}`, r.left, r.right)
    if (r.extra) balanced(`${w}/${r.id}/extra`, r.extra.left, r.extra.right)
  }
  for (const g of l.whoReacts ?? []) {
    txt(w, g.question)
    if (!g.items.some((i) => i.reacts) || g.items.every((i) => i.reacts)) fail(w, `game "${g.question.vi}" needs both answers`)
    for (const it of g.items) {
      if (it.left && it.right) balanced(`${w}/who`, it.left, it.right)
      if (!it.reacts && it.left) fail(w, 'non-reacting item has an equation')
    }
  }
  const periods = l.periods?.length ?? 0
  for (const [i, q] of l.quiz.entries()) {
    const qw = `${w}/quiz ${i + 1}`
    txt(qw, q.text)
    txt(qw, q.why)
    if (q.period && (q.period < 1 || q.period > periods)) fail(qw, `period ${q.period} but the lesson has ${periods}`)
    if (q.kind === 'mcq') {
      if (q.answer < 0 || q.answer >= q.options.length) fail(qw, 'answer out of range')
      if (new Set(q.options.map((o) => o.vi)).size !== q.options.length) fail(qw, 'duplicate options')
      q.options.forEach((o) => txt(qw, o))
    }
  }
  for (let p = 1; p <= periods; p++) if (!l.quiz.some((q) => q.period === p)) fail(w, `no questions for period ${p}`)
}

console.log(`${LESSONS.length} lessons, ${Object.keys(ORGANIC_MOLECULES).length} molecules, ${LESSONS.reduce((n, l) => n + l.reactions.length, 0)} experiments, ${LESSONS.reduce((n, l) => n + l.quiz.length, 0)} questions`)
if (failed) {
  console.log(`${failed} organic checks failed`)
  process.exit(1)
}
console.log('All organic checks OK')
