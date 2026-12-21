// Checks the physics behind the "Vật lí" activities: npx tsx scripts/check-physics.ts
import { criticalAngle, energies, forces, lensImage, moonPhase, netMoment, phaseName, refractAngle, solveCircuit, speedAt, SYNODIC_DAYS } from '../src/physics/math'
import { PHYS_TEMPLATES, makePhysProblem } from '../src/physics/problems'

let errors = 0
const fail = (m: string) => (errors++, console.error('✗', m))
const near = (name: string, got: number, want: number, tol = 1e-6) => Math.abs(got - want) > tol && fail(`${name}: got ${got}, expected ${want}`)

// Lenses: the textbook cases for a converging lens (f = 10) and a diverging one.
const f = 10
let im = lensImage(30, f, 2) // beyond 2f: real, inverted, smaller, between f and 2f
if (!(im.real && !im.upright && im.scale < 1 && im.dImg > f && im.dImg < 2 * f)) fail('beyond 2f case')
near('d′ for d = 30, f = 10', im.dImg, 15)
im = lensImage(20, f, 2) // at 2f: real, inverted, same size at 2f
if (!(im.real && !im.upright)) fail('at 2f case')
near('at 2f size', im.scale, 1)
near('at 2f position', im.dImg, 20)
im = lensImage(15, f, 2) // between f and 2f: real, inverted, bigger, beyond 2f
if (!(im.real && !im.upright && im.scale > 1 && im.dImg > 2 * f)) fail('between f and 2f case')
im = lensImage(5, f, 2) // inside f: virtual, upright, bigger (magnifier)
if (!(!im.real && im.upright && im.scale > 1)) fail('inside f case')
near('magnifier d′', im.dImg, -10)
if (!lensImage(10, f, 2).atInfinity) fail('object at F should give no image')
for (const d of [3, 8, 10, 25, 40]) {
  const g = lensImage(d, -f, 2) // diverging: always virtual, upright, smaller
  if (!(!g.real && g.upright && g.scale < 1)) fail(`diverging lens at d = ${d}`)
}

// Refraction.
near('air → water at 40°', refractAngle(1, 1.33, 40)!, 28.9, 0.05)
near('air → glass at 30°', refractAngle(1, 1.5, 30)!, 19.47, 0.01)
near('critical angle water → air', criticalAngle(1.33, 1)!, 48.75, 0.01)
near('critical angle glass → air', criticalAngle(1.5, 1)!, 41.81, 0.01)
if (refractAngle(1.5, 1, 45) !== null) fail('glass → air at 45° should be total internal reflection')
if (refractAngle(1, 1.33, 0) !== 0) fail('normal incidence goes straight')
if (criticalAngle(1, 1.5) !== null) fail('no critical angle into a denser medium')

// Circuits: Ohm's law, and the battery's power equals the sum of the parts.
const cases: [Parameters<typeof solveCircuit>[0], number, number[], number][] = [
  ['series', 6, [12, 12], 24],
  ['parallel', 6, [12, 12], 6],
  ['parallel', 12, [6, 3], 2],
  ['mixed', 9, [2, 6, 3], 4],
]
for (const [lay, u, r, rt] of cases) {
  const res = solveCircuit(lay, u, r, true)
  near(`${lay} ${r} total R`, res.rTotal, rt)
  near(`${lay} ${r} current`, res.i, u / rt)
  near(`${lay} ${r} power balance`, res.parts.reduce((s, p) => s + p.p, 0), u * res.i, 1e-9)
}
const mixed = solveCircuit('mixed', 9, [2, 6, 3], true)
near('mixed: branch voltages equal', mixed.parts[1].u, mixed.parts[2].u)
near('mixed: branch currents add up', mixed.parts[1].i + mixed.parts[2].i, mixed.i)
if (solveCircuit('series', 6, [12], false).i !== 0) fail('open switch must stop the current')

// Floating: fraction under water, forces balance when floating.
const wood = forces(600, 1000, 0.001)
near('wood in water floats 60% under', wood.frac, 0.6)
near('floating: F_A = P', wood.buoyancy, wood.weight)
if (forces(917, 800, 0.001).floats) fail('ice should sink in oil')
if (!forces(7800, 13600, 0.001).floats) fail('iron should float on mercury')

// Lever: 3 kg at 0.2 m balances 2 kg at 0.3 m.
near('lever balance', netMoment([{ pos: -0.2, kg: 3 }, { pos: 0.3, kg: 2 }]), 0)

// Moon phases.
const expect: [number, string][] = [[0, 'new'], [SYNODIC_DAYS / 4, 'firstQuarter'], [SYNODIC_DAYS / 2, 'full'], [(3 * SYNODIC_DAYS) / 4, 'lastQuarter'], [3.7, 'waxingCrescent'], [11, 'waxingGibbous'], [18.5, 'waningGibbous'], [26, 'waningCrescent']]
for (const [d, n] of expect) if (phaseName(d) !== n) fail(`day ${d}: ${phaseName(d)} ≠ ${n}`)
near('full moon fully lit', moonPhase(SYNODIC_DAYS / 2).lit, 1)
near('first quarter half lit', moonPhase(SYNODIC_DAYS / 4).lit, 0.5, 1e-9)

// Energy conservation along the drop.
for (const h of [0, 1, 2.5, 4]) near(`energy conserved at h = ${h}`, energies(2, h, speedAt(4, h)).total, energies(2, 4, 0).total, 1e-9)

// Problem generator: thousands of problems in both languages.
const tx = (lang: 'vi' | 'en') => (t: { vi: string; en: string }, v?: Record<string, string | number>) => t[lang].replace(/\{(\w+)\}/g, (_, k: string) => (v && k in v ? String(v[k]) : `{${k}}`))
let made = 0
const seen = new Set<string>()
for (const lang of ['vi', 'en'] as const) {
  const locale = lang === 'vi' ? 'vi-VN' : 'en-GB'
  const fmt = (x: number, d = 3) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)
  for (let i = 0; i < 4000; i++) {
    const p = makePhysProblem(tx(lang), locale, [7, 8, 9])
    made++
    seen.add(p.id)
    if (!(p.answer > 0) || !Number.isFinite(p.answer)) fail(`${p.id}: bad answer ${p.answer}`)
    if (/[{}]/.test(p.text + p.steps.join())) fail(`${p.id}: placeholder left: ${p.text}`)
    const last = p.steps[p.steps.length - 1]
    if (!last.includes(fmt(p.answer, p.id === 'refraction' ? 2 : 3))) fail(`${p.id}: last step does not show the answer ${fmt(p.answer)}: ${last}`)
  }
}
if (seen.size !== PHYS_TEMPLATES.length) fail(`only ${seen.size}/${PHYS_TEMPLATES.length} templates came up`)
console.log(`physics problems: ${PHYS_TEMPLATES.length} templates, ${made} checked`)
console.log(errors ? `${errors} problem(s)` : 'All physics checks OK')
process.exit(errors ? 1 : 0)
