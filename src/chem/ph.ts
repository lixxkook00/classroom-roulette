/*
 * pH maths for the acid–base lab: strong acid / strong base / acetic acid mixtures, solved from
 * the charge balance, and indicator colours.
 */

export const KW = 1e-14
/** Acetic acid. */
export const KA = 1.8e-5

export type Indicator = 'litmus' | 'phenol' | 'universal' | 'none'

/** pH from the charge balance, solved by bisection on log[H+]. */
export function solvePH(strongAcid: number, strongBase: number, weakAcid: number, volL: number): number {
  const ca = strongAcid / volL
  const cb = strongBase / volL
  const cw = weakAcid / volL
  const f = (h: number) => h + cb - KW / h - ca - (cw * KA) / (KA + h)
  let lo = -15
  let hi = 1
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (f(10 ** mid) > 0) hi = mid
    else lo = mid
  }
  return -((lo + hi) / 2)
}

const mix = (a: number[], b: number[], t: number) => a.map((x, i) => Math.round(x + (b[i] - x) * Math.max(0, Math.min(1, t))))
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const rgb = (c: number[], a = 0.85) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`

function ramp(stops: [number, string][], ph: number): number[] {
  if (ph <= stops[0][0]) return hex(stops[0][1])
  for (let i = 1; i < stops.length; i++) {
    if (ph <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (ph - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]))
  }
  return hex(stops[stops.length - 1][1])
}

export function liquidColor(ind: Indicator, ph: number): string {
  if (ind === 'none') return 'rgba(200, 225, 235, 0.3)'
  if (ind === 'litmus') return rgb(ramp([[4.5, '#e0473f'], [6.5, '#8e5bc8'], [8.3, '#3f6fe0']], ph))
  if (ind === 'phenol') {
    if (ph < 8.2) return 'rgba(200, 225, 235, 0.3)'
    const t = Math.min(1, (ph - 8.2) / 1.8)
    const c = hex('#e0399a')
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${0.3 + 0.55 * t})`
  }
  return rgb(ramp([[1, '#d62728'], [3, '#ff7f0e'], [5, '#ffd23f'], [7, '#4caf50'], [9, '#1f77b4'], [11, '#3a2f9e'], [13, '#6a1b9a']], ph))
}

