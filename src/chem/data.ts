import { EQUATIONS } from '../data/chem'
import type { Ion } from './formula'

/* ---------- Balance the equation ---------- */

/** Extra equations from the KHTN 8–9 syllabus (all checked by scripts/check-practice.ts). */
const EXTRA_EQUATIONS = [
  '2Fe(OH)3 → Fe2O3 + 3H2O',
  'FeCl3 + 3NaOH → Fe(OH)3 + 3NaCl',
  'CuSO4 + 2NaOH → Cu(OH)2 + Na2SO4',
  '2Al + 3CuSO4 → Al2(SO4)3 + 3Cu',
  'Al2O3 + 6HCl → 2AlCl3 + 3H2O',
  'Fe2O3 + 6HCl → 2FeCl3 + 3H2O',
  'CuO + H2 → Cu + H2O',
  'Fe3O4 + 4H2 → 3Fe + 4H2O',
  'Ba(OH)2 + 2HNO3 → Ba(NO3)2 + 2H2O',
  'Na2CO3 + 2HCl → 2NaCl + CO2 + H2O',
  'Ca(OH)2 + CO2 → CaCO3 + H2O',
  '2NaOH + H2SO4 → Na2SO4 + 2H2O',
  '3NaOH + H3PO4 → Na3PO4 + 3H2O',
  'Zn + H2SO4 → ZnSO4 + H2',
  '2Al + 3H2SO4 → Al2(SO4)3 + 3H2',
  '4FeS2 + 11O2 → 2Fe2O3 + 8SO2',
  '3Cu + 8HNO3 → 3Cu(NO3)2 + 2NO + 4H2O',
  '2KMnO4 + 16HCl → 2KCl + 2MnCl2 + 5Cl2 + 8H2O',
  'C2H4 + 3O2 → 2CO2 + 2H2O',
  '2C2H2 + 5O2 → 4CO2 + 2H2O',
  'C2H5OH + 3O2 → 2CO2 + 3H2O',
  '2C2H5OH + 2Na → 2C2H5ONa + H2',
  'C6H12O6 → 2C2H5OH + 2CO2',
  'CH3COOH + NaOH → CH3COONa + H2O',
  '2CH3COOH + Zn → (CH3COO)2Zn + H2',
  '2CH3COOH + CaCO3 → (CH3COO)2Ca + CO2 + H2O',
  'C2H4 + Br2 → C2H4Br2',
  'CH4 + Cl2 → CH3Cl + HCl',
  '2C4H10 + 13O2 → 8CO2 + 10H2O',
]

export type Level = 1 | 2 | 3

/** Every equation in the app, without duplicates, with a difficulty from its coefficients. */
export const BALANCE_EQUATIONS: { eq: string; level: Level }[] = (() => {
  const all = [...Object.values(EQUATIONS).flat().map((e) => e.eq), ...EXTRA_EQUATIONS]
  const seen = new Set<string>()
  const out: { eq: string; level: Level }[] = []
  for (const eq of all) {
    if (seen.has(eq)) continue
    seen.add(eq)
    const coefs = [...eq.matchAll(/(?:^|[+→⇌] )(\d+)/g)].map((m) => Number(m[1]))
    const max = Math.max(1, ...coefs)
    const terms = eq.split(/ \+ | → | ⇌ /).length
    // Nothing to balance (all coefficients 1) — skip, it would be a give-away.
    if (max === 1) continue
    const level: Level = max >= 5 || terms >= 5 ? 3 : max >= 3 || terms >= 4 ? 2 : 1
    out.push({ eq, level })
  }
  return out
})()

/* ---------- Ions ---------- */
export const CATIONS: Ion[] = [
  { f: 'Na', charge: 1, name: 'sodium' },
  { f: 'K', charge: 1, name: 'potassium' },
  { f: 'Ag', charge: 1, name: 'silver' },
  { f: 'NH4', charge: 1, name: 'ammonium' },
  { f: 'Mg', charge: 2, name: 'magnesium' },
  { f: 'Ca', charge: 2, name: 'calcium' },
  { f: 'Ba', charge: 2, name: 'barium' },
  { f: 'Zn', charge: 2, name: 'zinc' },
  { f: 'Cu', charge: 2, name: 'copper(II)' },
  { f: 'Fe', charge: 2, name: 'iron(II)' },
  { f: 'Fe', charge: 3, name: 'iron(III)' },
  { f: 'Al', charge: 3, name: 'aluminium' },
  { f: 'Pb', charge: 2, name: 'lead(II)' },
]

export const ANIONS: Ion[] = [
  { f: 'Cl', charge: -1, name: 'chloride' },
  { f: 'Br', charge: -1, name: 'bromide' },
  { f: 'OH', charge: -1, name: 'hydroxide' },
  { f: 'NO3', charge: -1, name: 'nitrate' },
  { f: 'HCO3', charge: -1, name: 'hydrogencarbonate' },
  { f: 'SO4', charge: -2, name: 'sulfate' },
  { f: 'SO3', charge: -2, name: 'sulfite' },
  { f: 'CO3', charge: -2, name: 'carbonate' },
  { f: 'S', charge: -2, name: 'sulfide' },
  { f: 'O', charge: -2, name: 'oxide' },
  { f: 'PO4', charge: -3, name: 'phosphate' },
]

/** Names that are easy to mix up, used as wrong answers. */
export const NAME_TWINS: Record<string, string[]> = {
  sulfate: ['sulfite', 'sulfide'],
  sulfite: ['sulfate', 'sulfide'],
  sulfide: ['sulfate', 'sulfite'],
  chloride: ['chlorate', 'chlorite'],
  nitrate: ['nitrite', 'nitride'],
  carbonate: ['hydrogencarbonate', 'carbide'],
  hydrogencarbonate: ['carbonate', 'hydroxide'],
  hydroxide: ['oxide', 'hydride'],
  oxide: ['hydroxide', 'peroxide'],
  phosphate: ['phosphite', 'phosphide'],
  bromide: ['bromate', 'bromine'],
  'iron(II)': ['iron(III)', 'iron'],
  'iron(III)': ['iron(II)', 'iron'],
  'copper(II)': ['copper(I)', 'copper'],
  'lead(II)': ['lead(IV)', 'lead'],
}

const key = (c: Ion) => `${c.f}${c.charge}`
/** Pairs that don't exist as a simple compound in water (or are just water / unstable). */
const SKIP = new Set([
  'Mg|S', 'Ca|S', 'Mg|SO3', 'NH4|O', 'NH4|OH', 'Ag|OH', 'Ag|HCO3', 'Ag|SO3',
  ...['Al3', 'Fe3'].flatMap((c) => ['CO3', 'SO3', 'S', 'HCO3'].map((a) => `${c}|${a}`)),
  'Cu2|HCO3', 'Zn2|HCO3', 'Fe2|HCO3', 'Pb2|HCO3', 'Cu2|SO3', 'Fe2|SO3', 'Zn2|SO3', 'Pb2|SO3', 'Cu2|CO3',
])

/** Combinations used by the ion game. */
export const ION_PAIRS: { cat: Ion; an: Ion }[] = CATIONS.flatMap((cat) =>
  ANIONS.filter((an) => !SKIP.has(`${cat.f}|${an.f}`) && !SKIP.has(`${key(cat)}|${an.f}`)).map((an) => ({ cat, an })),
)

export type Solubility = 'soluble' | 'slight' | 'insoluble' | 'oxide'

/** Solubility in water, as in the textbook's solubility table. */
export function solubility(cat: Ion, an: Ion): Solubility {
  if (an.f === 'O') return 'oxide'
  const c = cat.f
  if (c === 'Na' || c === 'K' || c === 'NH4' || an.f === 'NO3' || an.f === 'HCO3') return 'soluble'
  switch (an.f) {
    case 'Cl':
    case 'Br':
      return c === 'Ag' ? 'insoluble' : c === 'Pb' ? 'slight' : 'soluble'
    case 'SO4':
      return c === 'Ba' || c === 'Pb' ? 'insoluble' : c === 'Ca' || c === 'Ag' ? 'slight' : 'soluble'
    case 'OH':
      return c === 'Ba' ? 'soluble' : c === 'Ca' ? 'slight' : 'insoluble'
    case 'S':
      return c === 'Ba' || c === 'Ca' || c === 'Mg' ? 'soluble' : 'insoluble'
    default:
      // CO3, SO3, PO4
      return 'insoluble'
  }
}

/* ---------- Metal reactivity series ---------- */
export interface Metal {
  symbol: string
  /** Charge of the ion it forms in these reactions (Fe → Fe²⁺ with dilute acids and salts). */
  charge: number
  /** Colour of the metal itself. */
  color: string
  shape: 'pellet' | 'ribbon' | 'powder' | 'chunk'
}

/** The series as taught in KHTN 9: K Na Ca Mg Al Zn Fe Pb (H) Cu Ag Au. */
export const SERIES = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au']

export const METALS: Metal[] = [
  { symbol: 'Mg', charge: 2, color: '#d7dadc', shape: 'ribbon' },
  { symbol: 'Al', charge: 3, color: '#dfe3e6', shape: 'chunk' },
  { symbol: 'Zn', charge: 2, color: '#b8c1c8', shape: 'chunk' },
  { symbol: 'Fe', charge: 2, color: '#8b9095', shape: 'pellet' },
  { symbol: 'Cu', charge: 2, color: '#c8743a', shape: 'ribbon' },
  { symbol: 'Ag', charge: 1, color: '#eef0f2', shape: 'ribbon' },
]

export interface Solution {
  id: string
  /** Formula, e.g. "CuSO4". */
  f: string
  /** The ion that can be pushed out: H (acid) or a metal. */
  cation: string
  cationCharge: number
  anion: Ion
  color: string
}

export const SOLUTIONS: Solution[] = [
  { id: 'HCl', f: 'HCl', cation: 'H', cationCharge: 1, anion: { f: 'Cl', charge: -1, name: 'chloride' }, color: 'rgba(200, 225, 235, 0.25)' },
  { id: 'H2SO4', f: 'H2SO4', cation: 'H', cationCharge: 1, anion: { f: 'SO4', charge: -2, name: 'sulfate' }, color: 'rgba(200, 225, 235, 0.25)' },
  { id: 'CuSO4', f: 'CuSO4', cation: 'Cu', cationCharge: 2, anion: { f: 'SO4', charge: -2, name: 'sulfate' }, color: 'rgba(64, 150, 255, 0.75)' },
  { id: 'AgNO3', f: 'AgNO3', cation: 'Ag', cationCharge: 1, anion: { f: 'NO3', charge: -1, name: 'nitrate' }, color: 'rgba(220, 230, 235, 0.25)' },
  { id: 'FeSO4', f: 'FeSO4', cation: 'Fe', cationCharge: 2, anion: { f: 'SO4', charge: -2, name: 'sulfate' }, color: 'rgba(170, 215, 140, 0.6)' },
  { id: 'ZnCl2', f: 'ZnCl2', cation: 'Zn', cationCharge: 2, anion: { f: 'Cl', charge: -1, name: 'chloride' }, color: 'rgba(220, 230, 235, 0.25)' },
]

/** Colour of a salt solution, by its metal ion. */
export const ION_COLOR: Record<string, string> = { Cu: 'rgba(64, 150, 255, 0.6)', Fe: 'rgba(170, 215, 140, 0.6)' }
export const CLEAR = 'rgba(220, 230, 235, 0.25)'

/* ---------- Periodic trends (periods 1–5) ---------- */
export type Trend = 'radius' | 'en' | 'ie'

/** Covalent radius in pm (Cordero et al. 2008), Z = 1…54. */
export const RADIUS = [
  31, 28, 128, 96, 84, 76, 71, 66, 57, 58, 166, 141, 121, 111, 107, 105, 102, 106, 203, 176, 170, 160, 153, 139, 139, 132, 126, 124, 132, 122, 122, 120, 119,
  120, 120, 116, 220, 195, 190, 175, 164, 154, 147, 146, 142, 139, 145, 144, 142, 139, 139, 138, 139, 140,
]
/** Pauling electronegativity, Z = 1…54 (null for He, Ne, Ar). */
export const EN: (number | null)[] = [
  2.2, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.9, 2.19, 2.58, 3.16, null, 0.82, 1.0, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88,
  1.91, 1.9, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3.0, 0.82, 0.95, 1.22, 1.33, 1.6, 2.16, 1.9, 2.2, 2.28, 2.2, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, 2.6,
]
/** First ionisation energy in kJ/mol, Z = 1…54. */
export const IE = [
  1312, 2372, 520, 900, 801, 1086, 1402, 1314, 1681, 2081, 496, 738, 578, 787, 1012, 1000, 1251, 1521, 419, 590, 633, 659, 651, 653, 717, 763, 760, 737, 746,
  906, 579, 762, 947, 941, 1140, 1351, 403, 550, 600, 640, 652, 684, 702, 710, 720, 804, 731, 868, 558, 709, 834, 869, 1008, 1170,
]
export const TREND_MAX_Z = 54

export function trendValue(trend: Trend, z: number): number | null {
  if (z > TREND_MAX_Z) return null
  return trend === 'radius' ? RADIUS[z - 1] : trend === 'en' ? EN[z - 1] : IE[z - 1]
}
