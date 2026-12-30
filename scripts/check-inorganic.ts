// Checks the "Lab vô cơ" lessons: molecules (formula = atoms), balanced equations, scenes, quiz answers.
// Run: npx tsx scripts/check-inorganic.ts
import { parseFormula, splitCoef } from '../src/chem/formula'
import { ELEMENTS } from '../src/data/elements'
import { INORGANIC_LESSONS, INORGANIC_MOLECULES } from '../src/data/inorganic'
import { MOLECULES, type Scene, type Txt } from '../src/data/organic'

let failed = 0
let skipped = 0
let quiet = false
const fail = (where: string, msg: string) => {
  failed++
  if (!quiet) console.log(`FAIL ${where}: ${msg}`)
}

/* ---------- molecules ---------- */
for (const m of Object.values(INORGANIC_MOLECULES)) {
  const ids = new Set<string>()
  for (const a of m.atoms) {
    if (ids.has(a.id)) fail(m.id, `duplicate atom ${a.id}`)
    ids.add(a.id)
  }
  for (const [a, b] of m.bonds) if (!ids.has(a) || !ids.has(b)) fail(m.id, `bond to unknown atom ${a}–${b}`)
  for (const id of m.group?.atoms ?? []) if (!ids.has(id)) fail(m.id, `group atom ${id} missing`)
  if (m.lattice) continue
  const counts: Record<string, number> = {}
  for (const a of m.atoms) counts[a.kind] = (counts[a.kind] ?? 0) + 1
  const want = parseFormula(m.formula)
  for (const k of new Set([...Object.keys(counts), ...Object.keys(want)])) if ((counts[k] ?? 0) !== (want[k] ?? 0)) fail(m.id, `formula ${m.formula} but atoms give ${k}${counts[k] ?? 0}`)
}

/* ---------- equations ---------- */
const KNOWN = new Set(ELEMENTS.map((e) => e.symbol))
/** Element counts of one side, or null when a species is words ("phân bón", "đá vôi"). */
function sideCounts(text: string): Record<string, number> | null {
  const out: Record<string, number> = {}
  for (const raw of text.split(' + ')) {
    const { coef, formula } = splitCoef(raw.trim())
    if (!/^[A-Za-z0-9()]+$/.test(formula)) return null
    let c: Record<string, number>
    try {
      c = parseFormula(formula)
    } catch {
      return null
    }
    if (!Object.keys(c).every((e) => KNOWN.has(e))) return null
    for (const [e, n] of Object.entries(c)) out[e] = (out[e] ?? 0) + n * coef
  }
  return out
}
function balanced(where: string, left: string, right: string) {
  if (!left || !right) return
  const L = sideCounts(left)
  const R = sideCounts(right)
  if (!L || !R) {
    skipped++
    return console.log(`  (skipped ${where}: ${left} → ${right})`)
  }
  for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) if ((L[k] ?? 0) !== (R[k] ?? 0)) fail(where, `not balanced: ${left} → ${right} (${k}: ${L[k] ?? 0} vs ${R[k] ?? 0})`)
  // coefficients in lowest terms
  const coefs = [...left.split(' + '), ...right.split(' + ')].map((s) => splitCoef(s.trim()).coef)
  const g = coefs.reduce((a, b) => (b ? gcd(a, b) : a), 0)
  if (g > 1) fail(where, `coefficients can be divided by ${g}: ${left} → ${right}`)
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/* ---------- scenes ---------- */
const CSS = /^(#[0-9a-f]{3,8}|rgba?\([^)]*\))$/i
function sceneOk(where: string, s: Scene) {
  const colours: string[] = []
  const walk = (o: unknown, path: string) => {
    if (!o || typeof o !== 'object') return
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string' && /color|after|from|to|coat|flame|smoke|indicator|precipitate|mix/.test(k) && k !== 'after' + 'Label') colours.push(`${path}.${k}=${v}`)
      else if (typeof v === 'object') walk(v, `${path}.${k}`)
    }
  }
  walk(s, s.kind)
  for (const c of colours) {
    const v = c.split('=')[1]
    if (s.kind === 'scale' && /\.(before|after)=/.test(c)) continue
    if (!CSS.test(v)) fail(where, `not a colour: ${c}`)
  }
  if (s.kind === 'race' && (s.tubes.length < 2 || s.tubes.length > 3)) fail(where, `race needs 2–3 tubes, has ${s.tubes.length}`)
  if (s.kind === 'race') for (const t of s.tubes) if (t.rate < 0 || t.rate > 1) fail(where, `rate ${t.rate} out of 0–1`)
  if (s.kind === 'balloons' && (s.gases.length < 2 || s.gases.length > 5)) fail(where, 'balloons need 2–5 gases')
  if (s.kind === 'samples' && (s.items.length < 2 || s.items.length > 5)) fail(where, 'samples need 2–5 items')
  if (s.kind === 'tube' && s.pipe && s.paper) fail(where, 'a tube with a delivery tube cannot also hold paper')
  if (s.kind === 'tube' && s.thermo && s.thermo.some((t) => t < 0 || t > 100)) fail(where, 'thermometer reads 0–100 °C')
}

/* ---------- lessons ---------- */
const lessonIds = new Set<string>()
const txt = (where: string, t: Txt | undefined) => {
  if (t && (!t.vi.trim() || !t.en.trim())) fail(where, `empty text ${JSON.stringify(t)}`)
}
for (const l of INORGANIC_LESSONS) {
  const w = `KHTN ${l.id}`
  if (lessonIds.has(l.id)) fail(w, 'duplicate lesson id')
  lessonIds.add(l.id)
  if (!/^[89]-\d+$/.test(l.id)) fail(w, 'lesson id should look like 8-10 or 9-19')
  if (!MOLECULES[l.molecule]) fail(w, `molecule ${l.molecule} missing`)
  for (const c of l.compare ?? []) if (!MOLECULES[c]) fail(w, `compare molecule ${c} missing`)
  if (l.compare && !l.compare.includes(l.molecule)) fail(w, 'compare does not include the lesson molecule')
  for (const r of l.compareRows ?? []) {
    txt(w, r.label)
    for (const c of l.compare ?? []) if (r.values[c] === undefined) fail(w, `row "${r.label.vi}" has no value for ${c}`)
    for (const k of Object.keys(r.values)) if (!(l.compare ?? []).includes(k)) fail(w, `row "${r.label.vi}" names ${k}, which is not compared`)
  }
  for (const f of l.facts) {
    txt(w, f.label)
    txt(w, f.value)
  }
  const rids = new Set<string>()
  if (l.reactions.length < 2) fail(w, 'needs at least 2 experiments')
  for (const r of l.reactions) {
    const rw = `${w}/${r.id}`
    if (rids.has(r.id)) fail(w, `duplicate reaction ${r.id}`)
    rids.add(r.id)
    for (const t of [r.title, r.start, r.hint, r.observe, r.meaning, r.cond]) txt(rw, t)
    balanced(rw, r.left, r.right)
    if (r.extra) balanced(`${rw}/extra`, r.extra.left, r.extra.right)
    sceneOk(rw, r.scene)
  }
  for (const g of l.whoReacts ?? []) {
    txt(w, g.question)
    if (!g.items.some((i) => i.reacts) || g.items.every((i) => i.reacts)) fail(w, `game "${g.question.vi}" needs both answers`)
    for (const it of g.items) {
      if (it.left && it.right) balanced(`${w}/who`, it.left, it.right)
      if (!it.reacts && it.left) fail(w, 'non-reacting item has an equation')
      if (typeof it.label !== 'string') txt(w, it.label)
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

/* ---------- the checker itself catches mistakes ---------- */
const before = failed
quiet = true
balanced('self-test', 'Zn + HCl', 'ZnCl2 + H2')
quiet = false
if (failed === before) {
  console.log('FAIL the balance check did not catch an unbalanced equation')
  process.exit(1)
}
failed = before

const n = (f: (l: (typeof INORGANIC_LESSONS)[number]) => number) => INORGANIC_LESSONS.reduce((s, l) => s + f(l), 0)
console.log(`${INORGANIC_LESSONS.length} lessons, ${Object.keys(INORGANIC_MOLECULES).length} molecules, ${n((l) => l.reactions.length)} experiments, ${n((l) => l.quiz.length)} questions, ${skipped} word equations skipped`)
if (failed) {
  console.log(`${failed} inorganic checks failed`)
  process.exit(1)
}
console.log('All inorganic checks OK')
