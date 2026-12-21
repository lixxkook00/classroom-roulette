/*
 * Physics used by the "Vật lí" activities, kept free of UI so scripts/check-physics.ts can test it.
 * Textbook conventions (KHTN 6–9): weight P = 10·m, specific weight d = 10·D, g ≈ 10 m/s² for energy.
 */

/* ---------- Lenses ---------- */
export type LensKind = 'converging' | 'diverging'

export interface LensImage {
  /** Image distance from the lens (positive = real, on the far side; negative = virtual, same side). */
  dImg: number
  /** Image height for an object of height h (negative = inverted). */
  hImg: number
  real: boolean
  upright: boolean
  /** |h'| / h */
  scale: number
  /** Object exactly at F: no image (rays come out parallel). */
  atInfinity: boolean
}

/** Thin lens, 1/f = 1/d + 1/d'. f > 0 converging, f < 0 diverging; d > 0 is the object distance. */
export function lensImage(d: number, f: number, h: number): LensImage {
  if (Math.abs(d - f) < 1e-9) return { dImg: Infinity, hImg: Infinity, real: true, upright: false, scale: Infinity, atInfinity: true }
  const dImg = (d * f) / (d - f)
  const hImg = (-dImg / d) * h
  return { dImg, hImg, real: dImg > 0, upright: hImg > 0, scale: Math.abs(hImg / h), atInfinity: false }
}

/* ---------- Refraction ---------- */
export const MEDIA = [
  { id: 'air', n: 1.0 },
  { id: 'water', n: 1.33 },
  { id: 'glass', n: 1.5 },
  { id: 'diamond', n: 2.42 },
] as const
export type MediumId = (typeof MEDIA)[number]['id']
export const nOf = (id: MediumId) => MEDIA.find((m) => m.id === id)!.n

const rad = (deg: number) => (deg * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/** Snell's law n1·sin i = n2·sin r. Returns r in degrees, or null for total internal reflection. */
export function refractAngle(n1: number, n2: number, iDeg: number): number | null {
  const s = (n1 / n2) * Math.sin(rad(iDeg))
  return Math.abs(s) > 1 ? null : deg(Math.asin(s))
}

/** Critical angle (degrees) going from n1 into a less dense n2, or null if n1 ≤ n2. */
export function criticalAngle(n1: number, n2: number): number | null {
  return n1 > n2 ? deg(Math.asin(n2 / n1)) : null
}

/** Crown glass refractive index for each colour of white light (red bends least, violet most). */
export const SPECTRUM = [
  { id: 'red', n: 1.513, color: '#ff4d4d' },
  { id: 'orange', n: 1.515, color: '#ff9a3c' },
  { id: 'yellow', n: 1.517, color: '#ffe14d' },
  { id: 'green', n: 1.519, color: '#5ee67a' },
  { id: 'blue', n: 1.524, color: '#4da3ff' },
  { id: 'indigo', n: 1.528, color: '#6f6bff' },
  { id: 'violet', n: 1.532, color: '#b57bff' },
] as const

/* ---------- Circuits ---------- */
export type Layout = 'series' | 'parallel' | 'mixed'

export interface CircuitResult {
  /** Equivalent resistance of the load (Ω); Infinity when the switch is open. */
  rTotal: number
  /** Current from the battery (A). */
  i: number
  /** Per load: current (A), voltage (V), power (W). */
  parts: { i: number; u: number; p: number }[]
}

/**
 * Loads R[0..n-1] across a battery of voltage U.
 * series: all in a row. parallel: all side by side. mixed: R[0] in series with (R[1] ∥ R[2] ∥ …).
 */
export function solveCircuit(layout: Layout, u: number, r: number[], closed: boolean): CircuitResult {
  if (!closed || r.length === 0) return { rTotal: Infinity, i: 0, parts: r.map(() => ({ i: 0, u: 0, p: 0 })) }
  const par = (xs: number[]) => 1 / xs.reduce((s, x) => s + 1 / x, 0)
  let rTotal: number
  let parts: { i: number; u: number; p: number }[]
  if (layout === 'series' || r.length === 1) {
    rTotal = r.reduce((s, x) => s + x, 0)
    const i = u / rTotal
    parts = r.map((x) => ({ i, u: i * x, p: i * i * x }))
  } else if (layout === 'parallel') {
    rTotal = par(r)
    parts = r.map((x) => ({ i: u / x, u, p: (u * u) / x }))
  } else {
    const rp = par(r.slice(1))
    rTotal = r[0] + rp
    const i = u / rTotal
    const up = i * rp
    parts = [{ i, u: i * r[0], p: i * i * r[0] }, ...r.slice(1).map((x) => ({ i: up / x, u: up, p: (up * up) / x }))]
  }
  return { rTotal, i: u / rTotal, parts }
}

/* ---------- Floating ---------- */
/** Density in kg/m³ of the materials and liquids in the sink-or-float lab. */
export const MATERIALS = [
  { id: 'cork', rho: 240, color: '#c89b5e' },
  { id: 'wood', rho: 600, color: '#a8743f' },
  { id: 'ice', rho: 917, color: '#cfefff' },
  { id: 'plastic', rho: 950, color: '#ff8fb1' },
  { id: 'brick', rho: 1800, color: '#c4553c' },
  { id: 'aluminium', rho: 2700, color: '#cfd6dc' },
  { id: 'iron', rho: 7800, color: '#7d848b' },
  { id: 'gold', rho: 19300, color: '#f2c84b' },
] as const
export const LIQUIDS = [
  { id: 'oil', rho: 800, color: 'rgba(242, 200, 75, 0.45)' },
  { id: 'water', rho: 1000, color: 'rgba(90, 170, 255, 0.4)' },
  { id: 'saltwater', rho: 1030, color: 'rgba(140, 200, 220, 0.45)' },
  { id: 'mercury', rho: 13600, color: 'rgba(200, 205, 212, 0.75)' },
] as const

/** Fraction of the object under the surface when it rests (1 = sinks or just hovers). */
export const submergedFraction = (rhoObj: number, rhoLiq: number) => Math.min(1, rhoObj / rhoLiq)

/** Weight P = 10·m and buoyant force F_A = d·V_submerged = 10·D·V (V in m³). */
export function forces(rhoObj: number, rhoLiq: number, volumeM3: number) {
  const weight = 10 * rhoObj * volumeM3
  const fullBuoyancy = 10 * rhoLiq * volumeM3
  const frac = submergedFraction(rhoObj, rhoLiq)
  return { weight, buoyancy: fullBuoyancy * frac, fullBuoyancy, floats: rhoObj < rhoLiq, frac }
}

/* ---------- Lever ---------- */
/** Net turning effect about the pivot: Σ F·d, positive = turns clockwise (right side down). Masses in kg, positions in steps. */
export function netMoment(weights: { pos: number; kg: number }[]): number {
  return weights.reduce((s, w) => s + 10 * w.kg * w.pos, 0)
}

/* ---------- Moon ---------- */
export const SYNODIC_DAYS = 29.53

/** Lit fraction of the Moon seen from Earth, and whether it is growing, `age` days after new moon. */
export function moonPhase(age: number) {
  const a = ((age % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  const angle = (2 * Math.PI * a) / SYNODIC_DAYS
  return { age: a, lit: (1 - Math.cos(angle)) / 2, waxing: a < SYNODIC_DAYS / 2, angle }
}

export type PhaseName = 'new' | 'waxingCrescent' | 'firstQuarter' | 'waxingGibbous' | 'full' | 'waningGibbous' | 'lastQuarter' | 'waningCrescent'

export function phaseName(age: number): PhaseName {
  const a = moonPhase(age).age
  const p = a / SYNODIC_DAYS
  if (p < 0.0339 || p >= 0.9661) return 'new'
  if (p < 0.2161) return 'waxingCrescent'
  if (p < 0.2839) return 'firstQuarter'
  if (p < 0.4661) return 'waxingGibbous'
  if (p < 0.5339) return 'full'
  if (p < 0.7161) return 'waningGibbous'
  if (p < 0.7839) return 'lastQuarter'
  return 'waningCrescent'
}

/* ---------- Energy ---------- */
export const G = 10

/** Mechanical energy of a mass m (kg) at height h (m) moving at v (m/s). */
export function energies(m: number, h: number, v: number) {
  const pe = G * m * h
  const ke = 0.5 * m * v * v
  return { pe, ke, total: pe + ke }
}

/** Speed after dropping from h0 to h with no friction: v = √(2g(h0 − h)). */
export const speedAt = (h0: number, h: number) => Math.sqrt(Math.max(0, 2 * G * (h0 - h)))
