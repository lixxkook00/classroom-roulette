/*
 * Formula helpers shared by the chemistry activities: atom counting, molar masses,
 * balance checks, ionic formulas and a tiny brute-force balancer.
 */

export type Counts = Record<string, number>

/** "Ca(OH)2" → { Ca: 1, O: 2, H: 2 }. Handles nested brackets; a leading coefficient is NOT allowed here. */
export function parseFormula(formula: string): Counts {
  const s = formula.replace(/\s+/g, '')
  let i = 0
  const group = (): Counts => {
    const out: Counts = {}
    const add = (c: Counts, k: number) => {
      for (const [el, n] of Object.entries(c)) out[el] = (out[el] ?? 0) + n * k
    }
    while (i < s.length) {
      const ch = s[i]
      if (ch === '(' || ch === '[') {
        i++
        const inner = group()
        i++ // closing bracket
        add(inner, num())
      } else if (ch === ')' || ch === ']') {
        return out
      } else if (/[A-Z]/.test(ch)) {
        let sym = ch
        i++
        while (i < s.length && /[a-z]/.test(s[i])) sym += s[i++]
        add({ [sym]: 1 }, num())
      } else {
        throw new Error(`Bad formula: ${formula}`)
      }
    }
    return out
  }
  const num = () => {
    let d = ''
    while (i < s.length && /\d/.test(s[i])) d += s[i++]
    return d ? Number(d) : 1
  }
  return group()
}

/** "3Cu(NO3)2" → { coef: 3, formula: "Cu(NO3)2" } */
export function splitCoef(species: string): { coef: number; formula: string } {
  const m = /^(\d*)(.+)$/.exec(species.trim())!
  return { coef: m[1] ? Number(m[1]) : 1, formula: m[2] }
}

export interface ParsedEq {
  left: string[]
  right: string[]
  coefs: number[]
  arrow: '→' | '⇌'
}

/** "2H2 + O2 → 2H2O" → formulas and coefficients (left first, then right). */
export function parseEquation(eq: string): ParsedEq {
  const [l, arrow, r] = eq.split(/ (→|⇌) /)
  const side = (x: string) => x.split(' + ').map(splitCoef)
  const L = side(l)
  const R = side(r)
  return { left: L.map((x) => x.formula), right: R.map((x) => x.formula), coefs: [...L, ...R].map((x) => x.coef), arrow: arrow as '→' | '⇌' }
}

/** Atoms on each side for the given coefficients. */
export function sideCounts(formulas: string[], coefs: number[]): Counts {
  const out: Counts = {}
  formulas.forEach((f, i) => {
    for (const [el, n] of Object.entries(parseFormula(f))) out[el] = (out[el] ?? 0) + n * coefs[i]
  })
  return out
}

/** Elements in the order they first appear in the equation. */
export function elementsIn(formulas: string[]): string[] {
  const seen: string[] = []
  for (const f of formulas) for (const el of Object.keys(parseFormula(f))) if (!seen.includes(el)) seen.push(el)
  return seen
}

export function isBalanced(left: string[], right: string[], coefs: number[]): boolean {
  if (coefs.some((c) => !(c > 0))) return false
  const a = sideCounts(left, coefs.slice(0, left.length))
  const b = sideCounts(right, coefs.slice(left.length))
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const k of keys) if ((a[k] ?? 0) !== (b[k] ?? 0)) return false
  return true
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const gcdAll = (xs: number[]) => xs.reduce((g, x) => gcd(g, x), 0)

/** Smallest whole-number coefficients (1–max each) that balance the equation, or null. */
export function balance(left: string[], right: string[], max = 16): number[] | null {
  const n = left.length + right.length
  const coefs = Array.from({ length: n }, () => 1)
  // Depth-first over coefficient tuples in order of growing total, good enough for school equations.
  for (let total = n; total <= n * max; total++) {
    const found = search(0, total)
    if (found) return found
  }
  return null
  function search(i: number, left_: number): number[] | null {
    if (i === n - 1) {
      if (left_ < 1 || left_ > max) return null
      coefs[i] = left_
      return isBalanced(left, right, coefs) ? coefs.slice() : null
    }
    for (let c = 1; c <= Math.min(max, left_ - (n - 1 - i)); c++) {
      coefs[i] = c
      const r = search(i + 1, left_ - c)
      if (r) return r
    }
    return null
  }
}

/** Writes an equation string from formulas and coefficients. */
export function writeEquation(left: string[], right: string[], coefs: number[], arrow = '→'): string {
  const sp = (f: string, c: number) => `${c === 1 ? '' : c}${f}`
  return `${left.map((f, i) => sp(f, coefs[i])).join(' + ')} ${arrow} ${right.map((f, i) => sp(f, coefs[left.length + i])).join(' + ')}`
}

/* ---------- Molar masses (rounded values used in Vietnamese textbooks) ---------- */
export const ATOMIC_MASS: Record<string, number> = {
  H: 1, He: 4, Li: 7, C: 12, N: 14, O: 16, F: 19, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5,
  K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137, Pb: 207,
}

export function molarMass(formula: string): number {
  let m = 0
  for (const [el, n] of Object.entries(parseFormula(formula))) {
    const a = ATOMIC_MASS[el]
    if (a === undefined) throw new Error(`No mass for ${el}`)
    m += a * n
  }
  return Math.round(m * 100) / 100
}

/* ---------- Ions ---------- */
export interface Ion {
  /** Formula without charge, e.g. "SO4", "NH4", "Fe". */
  f: string
  charge: number
  /** Name (the new Vietnamese textbooks use the same IUPAC names as English). */
  name: string
}

/** Ionic compound formula with the smallest whole numbers: Al³⁺ + SO₄²⁻ → Al2(SO4)3. */
export function ionFormula(cat: Ion, an: Ion, nCat?: number, nAn?: number): string {
  const a = Math.abs(an.charge)
  const c = cat.charge
  const g = gcd(a, c)
  const x = nCat ?? a / g
  const y = nAn ?? c / g
  const poly = (ion: Ion) => /[A-Z].*[A-Z]|\d/.test(ion.f)
  const part = (ion: Ion, k: number) => (k === 1 ? ion.f : poly(ion) ? `(${ion.f})${k}` : `${ion.f}${k}`)
  return part(cat, x) + part(an, y)
}

/** Charge written as a superscript: 2 → "²⁺", -1 → "⁻". */
export function chargeText(charge: number): string {
  const sup: Record<string, string> = { '1': '¹', '2': '²', '3': '³', '4': '⁴' }
  const n = Math.abs(charge)
  return `${n === 1 ? '' : sup[String(n)]}${charge > 0 ? '⁺' : '⁻'}`
}

/** Formats a number for the current language (comma decimals in Vietnamese). */
export function fmt(n: number, locale: string, digits = 3): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n)
}
