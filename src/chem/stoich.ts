import { balance, fmt, molarMass, writeEquation } from './formula'
import { pick, type Txt } from './kit'

/*
 * Problem generator for "Tính theo phương trình hoá học": moles of what you know → mole ratio
 * from the equation → the answer. Gas volumes use the KHTN standard conditions (25 °C, 1 bar).
 */

export const VM = 24.79

type Given = { kind: 'mass' } | { kind: 'gas' } | { kind: 'sol'; c: number }
type Asked = { kind: 'mass' } | { kind: 'gas' } | { kind: 'sol'; c: number }

export interface Template {
  left: string[]
  right: string[]
  cond?: string
  /** Index (left then right) of the substance we know, and of the one asked for. */
  given: number
  asked: number
  givenKind: Given['kind']
  askedKind: Asked['kind']
  text: Txt
}

export const TEMPLATES: Template[] = [
  ...['Mg', 'Zn', 'Fe', 'Al'].map<Template>((m) => ({
    left: [m, 'HCl'],
    right: [m === 'Al' ? 'AlCl3' : `${m}Cl2`, 'H2'],
    given: 0,
    asked: 3,
    givenKind: 'mass',
    askedKind: 'gas',
    text: { vi: 'Cho {g} g {A} tác dụng hết với dung dịch HCl. Tính thể tích khí H2 thu được (ở đkc).', en: '{g} g of {A} reacts completely with HCl solution. Find the volume of H2 produced (at standard conditions).' },
  })),
  ...['Mg', 'Zn', 'Fe'].map<Template>((m) => ({
    left: [m, 'HCl'],
    right: [`${m}Cl2`, 'H2'],
    given: 0,
    asked: 2,
    givenKind: 'mass',
    askedKind: 'mass',
    text: { vi: 'Hoà tan hết {g} g {A} trong dung dịch HCl. Tính khối lượng muối {B} tạo thành.', en: '{g} g of {A} dissolves completely in HCl. Find the mass of the salt {B} formed.' },
  })),
  ...['Mg', 'Al'].map<Template>((m) => ({
    left: [m, 'O2'],
    right: [m === 'Al' ? 'Al2O3' : `${m}O`],
    cond: 't°',
    given: 0,
    asked: 2,
    givenKind: 'mass',
    askedKind: 'mass',
    text: { vi: 'Đốt cháy hoàn toàn {g} g {A} trong khí oxygen. Tính khối lượng {B} thu được.', en: '{g} g of {A} is burned completely in oxygen. Find the mass of {B} formed.' },
  })),
  {
    left: ['CaCO3'],
    right: ['CaO', 'CO2'],
    cond: 't°',
    given: 0,
    asked: 2,
    givenKind: 'mass',
    askedKind: 'gas',
    text: { vi: 'Nung {g} g đá vôi CaCO3 đến khi phân huỷ hoàn toàn. Tính thể tích khí CO2 thoát ra (ở đkc).', en: '{g} g of limestone CaCO3 is heated until it fully decomposes. Find the volume of CO2 given off (at standard conditions).' },
  },
  {
    left: ['CaCO3'],
    right: ['CaO', 'CO2'],
    cond: 't°',
    given: 0,
    asked: 1,
    givenKind: 'mass',
    askedKind: 'mass',
    text: { vi: 'Nung {g} g CaCO3 đến phân huỷ hoàn toàn. Tính khối lượng vôi sống CaO thu được.', en: '{g} g of CaCO3 is fully decomposed by heating. Find the mass of quicklime CaO produced.' },
  },
  {
    left: ['C2H5OH', 'O2'],
    right: ['CO2', 'H2O'],
    cond: 't°',
    given: 0,
    asked: 2,
    givenKind: 'mass',
    askedKind: 'gas',
    text: { vi: 'Đốt cháy hoàn toàn {g} g ethylic alcohol C2H5OH. Tính thể tích khí CO2 sinh ra (ở đkc).', en: '{g} g of ethanol C2H5OH burns completely. Find the volume of CO2 produced (at standard conditions).' },
  },
  {
    left: ['Zn', 'CuSO4'],
    right: ['ZnSO4', 'Cu'],
    given: 0,
    asked: 3,
    givenKind: 'mass',
    askedKind: 'mass',
    text: { vi: 'Ngâm {g} g Zn trong dung dịch CuSO4 dư đến khi phản ứng hết. Tính khối lượng Cu tạo thành.', en: '{g} g of Zn is left in excess CuSO4 solution until it has all reacted. Find the mass of copper formed.' },
  },
  {
    left: ['NaOH', 'HCl'],
    right: ['NaCl', 'H2O'],
    given: 0,
    asked: 1,
    givenKind: 'sol',
    askedKind: 'sol',
    text: { vi: 'Cần bao nhiêu mL dung dịch HCl {c2} M để trung hoà {v} mL dung dịch NaOH {c} M?', en: 'How many mL of {c2} M HCl are needed to neutralise {v} mL of {c} M NaOH?' },
  },
  {
    left: ['H2SO4', 'NaOH'],
    right: ['Na2SO4', 'H2O'],
    given: 0,
    asked: 1,
    givenKind: 'sol',
    askedKind: 'sol',
    text: { vi: 'Cần bao nhiêu mL dung dịch NaOH {c2} M để trung hoà {v} mL dung dịch H2SO4 {c} M?', en: 'How many mL of {c2} M NaOH are needed to neutralise {v} mL of {c} M H2SO4?' },
  },
  {
    left: ['CH3COOH', 'NaOH'],
    right: ['CH3COONa', 'H2O'],
    given: 0,
    asked: 1,
    givenKind: 'sol',
    askedKind: 'sol',
    text: { vi: 'Trung hoà {v} mL giấm ăn (CH3COOH {c} M) cần bao nhiêu mL dung dịch NaOH {c2} M?', en: 'How many mL of {c2} M NaOH neutralise {v} mL of vinegar (CH3COOH {c} M)?' },
  },
]

const S = {
  s1: { vi: 'Bước 1 — Số mol {A}', en: 'Step 1 — moles of {A}' },
  s2: { vi: 'Bước 2 — Viết PTHH và lập tỉ lệ', en: 'Step 2 — write the equation and use the ratio' },
  s3: { vi: 'Bước 3 — Tính {B}', en: 'Step 3 — work out {B}' },
  mass: { vi: 'khối lượng', en: 'mass' },
  volume: { vi: 'thể tích', en: 'volume' },
} satisfies Record<string, Txt>

export interface Problem {
  t: Template
  coefs: number[]
  text: string
  given: { n: number; value: number; c?: number }
  answer: number
  unit: string
  steps: string[]
}

const N_CHOICES = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]

export function makeProblem(L: (t: Txt, v?: Record<string, string | number>) => string, locale: string): Problem {
  const t = pick(TEMPLATES)
  const coefs = balance(t.left, t.right)!
  const all = [...t.left, ...t.right]
  const A = all[t.given]
  const B = all[t.asked]
  const n0 = pick(N_CHOICES)
  const f = (x: number, d = 3) => fmt(x, locale, d)
  const ratio = coefs[t.asked] / coefs[t.given]
  const n1 = n0 * ratio
  const steps: string[] = []
  let text = ''
  let given: Problem['given']
  let answer = 0
  let unit = ''

  if (t.givenKind === 'mass') {
    const M = molarMass(A)
    const m = Math.round(n0 * M * 100) / 100
    given = { n: n0, value: m }
    text = L(t.text, { g: f(m, 2), A, B })
    steps.push(`${L(S.s1, { A })}: n = m / M = ${f(m, 2)} / ${f(M, 2)} = ${f(n0)} mol`)
  } else {
    const c = pick([0.1, 0.2, 0.5, 1])
    const v = pick([10, 20, 25, 50])
    const n = (c * v) / 1000
    given = { n, value: v, c }
    text = '' // filled below once c2 is known
    steps.push(`${L(S.s1, { A })}: n = C·V = ${f(c)} × ${f(v / 1000)} = ${f(n, 4)} mol`)
  }

  const eqText = writeEquation(t.left, t.right, coefs)
  steps.push(`${L(S.s2)}: ${eqText}${t.cond ? ` (${t.cond})` : ''} ⇒ n(${B}) = n(${A}) × ${coefs[t.asked]}/${coefs[t.given]} = ${f(given.n * ratio, 4)} mol`)

  if (t.askedKind === 'gas') {
    answer = n1 * VM
    unit = 'L'
    steps.push(`${L(S.s3, { B: `${L(S.volume)} ${B}` })}: V = n × ${f(VM)} = ${f(n1, 4)} × ${f(VM)} = ${f(answer)} L`)
  } else if (t.askedKind === 'mass') {
    const M = molarMass(B)
    answer = n1 * M
    unit = 'g'
    steps.push(`${L(S.s3, { B: `${L(S.mass)} ${B}` })}: m = n × M = ${f(n1, 4)} × ${f(M, 2)} = ${f(answer)} g`)
  } else {
    const c2 = pick([0.1, 0.2, 0.5, 1].filter((x) => x !== given.c))
    const nB = given.n * ratio
    answer = (nB / c2) * 1000
    unit = 'mL'
    text = L(t.text, { v: given.value, c: f(given.c!), c2: f(c2), A, B })
    steps.push(`${L(S.s3, { B: `${L(S.volume)} ${B}` })}: V = n / C = ${f(nB, 4)} / ${f(c2)} = ${f(answer / 1000, 4)} L = ${f(answer)} mL`)
  }
  return { t, coefs, text, given, answer, unit, steps }
}

