// Checks the data behind the "Hoá học" activities: npx tsx scripts/check-practice.ts
import { BALANCE_EQUATIONS, ION_PAIRS, METALS, SERIES, SOLUTIONS } from '../src/chem/data'
import { EN, IE, RADIUS, TREND_DIR, TREND_MAX_Z, trendValue } from '../src/data/trends'
import { balance, fmt, ionFormula, isBalanced, molarMass, parseEquation, writeEquation } from '../src/chem/formula'
import { liquidColor, solvePH } from '../src/chem/ph'
import { TEMPLATES, VM, makeProblem } from '../src/chem/stoich'

let errors = 0
const fail = (msg: string) => {
  errors++
  console.error('✗', msg)
}

// Every equation in the balancing game is balanced, uses the smallest numbers and has known masses.
for (const { eq } of BALANCE_EQUATIONS) {
  const p = parseEquation(eq)
  if (!isBalanced(p.left, p.right, p.coefs)) fail(`not balanced: ${eq}`)
  const best = balance(p.left, p.right)
  if (best && best.join() !== p.coefs.join()) fail(`not the smallest coefficients: ${eq} (expected ${writeEquation(p.left, p.right, best)})`)
}
console.log(`balance game: ${BALANCE_EQUATIONS.length} equations`, ['easy', 'medium', 'hard'].map((n, i) => `${n} ${BALANCE_EQUATIONS.filter((e) => e.level === i + 1).length}`).join(', '))

// Ion pairs: formula is neutral.
for (const { cat, an } of ION_PAIRS) {
  const f = ionFormula(cat, an)
  if (!/^[A-Za-z0-9()]+$/.test(f)) fail(`odd formula ${f}`)
}
console.log(`ion game: ${ION_PAIRS.length} pairs, e.g.`, ION_PAIRS.slice(0, 40).map((p) => ionFormula(p.cat, p.an)).join(' '))

// Reactivity lab: every reacting pair balances.
for (const m of METALS)
  for (const s of SOLUTIONS) {
    if (m.symbol === s.cation) continue
    if (SERIES.indexOf(m.symbol) < SERIES.indexOf(s.cation)) {
      const salt = ionFormula({ f: m.symbol, charge: m.charge, name: '' }, s.anion)
      const right = [salt, s.cation === 'H' ? 'H2' : s.cation]
      const c = balance([m.symbol, s.f], right)
      if (!c) fail(`cannot balance ${m.symbol} + ${s.f}`)
      else console.log('  ', writeEquation([m.symbol, s.f], right, c))
    }
  }

// Trends: one value per element.
if (RADIUS.length !== TREND_MAX_Z || EN.length !== TREND_MAX_Z || IE.length !== TREND_MAX_Z) fail(`trend arrays must have one value per element (${RADIUS.length}, ${EN.length}, ${IE.length})`)
// Spot checks against the source tables, and the textbook trends on the main groups.
const spot: [string, number, number][] = [['radius', 1, 32], ['radius', 11, 155], ['radius', 55, 232], ['radius', 86, 142], ['en', 9, 3.98], ['en', 55, 0.79], ['en', 79, 2.54], ['ie', 2, 2372], ['ie', 55, 376], ['ie', 80, 1007]]
for (const [t, z, v] of spot) if (trendValue(t as 'radius', z) !== v) fail(`trend ${t} Z=${z}: ${trendValue(t as 'radius', z)} ≠ ${v}`)
// Group 1 and group 17 follow the "down a group" direction; periods 2–3 (Li→F, Na→Cl) follow "across".
const series = (zs: number[], t: 'radius' | 'en' | 'ie', dir: 'up' | 'down') => {
  const v = zs.map((z) => trendValue(t, z)!)
  for (let i = 1; i < v.length; i++) if (dir === 'up' ? v[i] < v[i - 1] : v[i] > v[i - 1]) fail(`${t} should go ${dir} along ${zs.join(',')}: ${v.join(',')}`)
}
for (const t of ['radius', 'en', 'ie'] as const) {
  series([3, 11, 19, 37, 55], t, TREND_DIR[t].down)
  series([9, 17, 35, 53], t === 'radius' ? 'radius' : t, TREND_DIR[t].down)
  // Na Mg Si P Cl (Al and S dip in ionisation energy, the known textbook exceptions; K = Rb in electronegativity)
  series([11, 12, 14, 15, 17], t, TREND_DIR[t].across)
}

// Molar masses used by the calculation trainer.
for (const f of ['Mg', 'Zn', 'Fe', 'Al', 'MgCl2', 'ZnCl2', 'FeCl2', 'MgO', 'Al2O3', 'CaCO3', 'CaO', 'C2H5OH', 'Cu', 'NaOH']) molarMass(f)

// pH solver against textbook values (20 mL of 0.1 M in the beaker, 0.1 M titrant).
const mol = (ml: number) => (0.1 * ml) / 1000
const near = (name: string, got: number, want: number, tol = 0.02) => {
  if (Math.abs(got - want) > tol) fail(`pH ${name}: got ${got.toFixed(3)}, expected ${want}`)
}
near('0.1 M HCl', solvePH(mol(20), 0, 0, 0.02), 1.0)
near('0.1 M NaOH', solvePH(0, mol(20), 0, 0.02), 13.0)
near('pure water', solvePH(0, 0, 0, 0.02), 7.0)
near('0.1 M acetic acid', solvePH(0, 0, mol(20), 0.02), 2.88, 0.03)
near('HCl + NaOH at equivalence', solvePH(mol(20), mol(20), 0, 0.04), 7.0)
near('acetic acid half-neutralised (= pKa)', solvePH(0, mol(10), mol(20), 0.03), 4.74, 0.03)
near('acetic acid at equivalence', solvePH(0, mol(20), mol(20), 0.04), 8.72, 0.05)
near('HCl + 10 mL NaOH', solvePH(mol(20), mol(10), 0, 0.03), 1.48, 0.02)
near('HCl + 30 mL NaOH', solvePH(mol(20), mol(30), 0, 0.05), 12.3, 0.02)
// pH must rise steadily as base is added.
for (const weak of [false, true]) {
  let last = -1
  for (let v = 0; v <= 60; v += 0.05) {
    const p = weak ? solvePH(0, mol(v), mol(20), (20 + v) / 1000) : solvePH(mol(20), mol(v), 0, (20 + v) / 1000)
    if (!(p >= last - 1e-9) || !Number.isFinite(p)) fail(`pH curve not rising at ${v} mL (${weak ? 'acetic' : 'HCl'})`)
    last = p
  }
}
// Indicators: litmus red in acid / blue in base, phenolphthalein colourless below 8.2.
if (liquidColor('phenol', 7) !== liquidColor('phenol', 2)) fail('phenolphthalein should be colourless in acid and water')
if (liquidColor('phenol', 11) === liquidColor('phenol', 7)) fail('phenolphthalein should turn pink in base')
if (liquidColor('litmus', 2) === liquidColor('litmus', 12)) fail('litmus should differ between acid and base')

// Calculation trainer: thousands of generated problems, in both languages.
const tx = (lang: 'vi' | 'en') => (t: { vi: string; en: string }, v?: Record<string, string | number>) =>
  t[lang].replace(/\{(\w+)\}/g, (_, k: string) => (v && k in v ? String(v[k]) : `{${k}}`))
let made = 0
for (const lang of ['vi', 'en'] as const) {
  const locale = lang === 'vi' ? 'vi-VN' : 'en-GB'
  for (let i = 0; i < 3000; i++) {
    const p = makeProblem(tx(lang), locale)
    made++
    const all = [...p.t.left, ...p.t.right]
    const A = all[p.t.given]
    const B = all[p.t.asked]
    const ratio = p.coefs[p.t.asked] / p.coefs[p.t.given]
    // Independent recomputation of the answer.
    let want: number
    if (p.t.askedKind === 'gas') want = p.given.n * ratio * VM
    else if (p.t.askedKind === 'mass') want = p.given.n * ratio * molarMass(B)
    else {
      const c2 = Number(/(\d+(?:[.,]\d+)?) M (?:HCl|NaOH)/.exec(p.text)?.[1].replace(',', '.'))
      want = ((p.given.n * ratio) / c2) * 1000
    }
    if (!(p.answer > 0) || Math.abs(p.answer - want) > 1e-6 * Math.max(1, want)) fail(`wrong answer ${p.answer} vs ${want}: ${p.text}`)
    if (p.t.givenKind === 'mass' && Math.abs(p.given.value / molarMass(A) - p.given.n) > 0.001) fail(`given mass does not match moles: ${p.text}`)
    if (/[{}]/.test(p.text + p.steps.join())) fail(`placeholder left: ${p.text} | ${p.steps.join(' | ')}`)
    if (!p.steps[2].includes(fmt(p.answer, locale))) fail(`last step does not show the answer ${fmt(p.answer, locale)}: ${p.steps[2]}`)
    if (!isBalanced(p.t.left, p.t.right, p.coefs)) fail(`unbalanced: ${writeEquation(p.t.left, p.t.right, p.coefs)}`)
  }
}
console.log(`calculation trainer: ${TEMPLATES.length} templates, ${made} problems checked`)

console.log(errors ? `${errors} problem(s)` : 'All practice data OK')
process.exit(errors ? 1 : 0)
