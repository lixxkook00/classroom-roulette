/*
 * Periodic trends for Z = 1…86 (periods 1–6, the elements school students meet).
 *
 * Sources (Wikipedia data pages, which cite the original tables):
 * - Radius: covalent single-bond radius in pm (Pyykkö & Atsumi 2009), "Atomic radii of the elements (data page)".
 * - Electronegativity: Pauling scale, "Electronegativities of the elements (data page)". Pm, Eu and Yb are only
 *   known as 1.1–1.2 (shown as 1.13, 1.2, 1.1 as most periodic tables do); He, Ne, Ar and Rn have none.
 * - Ionisation energy: first ionisation energy in kJ/mol, "Molar ionization energies of the elements".
 */

export type Trend = 'radius' | 'en' | 'ie'
export const TRENDS: Trend[] = ['radius', 'en', 'ie']
export const TREND_MAX_Z = 86

// prettier-ignore
export const RADIUS: number[] = [
  32, 46,                                                                       // H He
  133, 102, 85, 75, 71, 63, 64, 67,                                             // Li … Ne
  155, 139, 126, 116, 111, 103, 99, 96,                                         // Na … Ar
  196, 171, 148, 136, 134, 122, 119, 116, 111, 110, 112, 118, 124, 121, 121, 116, 114, 117, // K … Kr
  210, 185, 163, 154, 147, 138, 128, 125, 125, 120, 128, 136, 142, 140, 140, 136, 133, 131, // Rb … Xe
  232, 196,                                                                     // Cs Ba
  180, 163, 176, 174, 173, 172, 168, 169, 168, 167, 166, 165, 164, 170, 162,    // La … Lu
  152, 146, 137, 131, 129, 122, 123, 124, 133, 144, 144, 151, 145, 147, 142,    // Hf … Rn
]

// prettier-ignore
export const EN: (number | null)[] = [
  2.2, null,
  0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null,
  0.93, 1.31, 1.61, 1.9, 2.19, 2.58, 3.16, null,
  0.82, 1.0, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.9, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, 3.0,
  0.82, 0.95, 1.22, 1.33, 1.6, 2.16, 1.9, 2.2, 2.28, 2.2, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, 2.6,
  0.79, 0.89,
  1.1, 1.12, 1.13, 1.14, 1.13, 1.17, 1.2, 1.2, 1.1, 1.22, 1.23, 1.24, 1.25, 1.1, 1.27,
  1.3, 1.5, 2.36, 1.9, 2.2, 2.2, 2.28, 2.54, 2.0, 1.62, 2.33, 2.02, 2.0, 2.2, null,
]

// prettier-ignore
export const IE: number[] = [
  1312, 2372,
  520, 900, 801, 1086, 1402, 1314, 1681, 2081,
  496, 738, 578, 787, 1012, 1000, 1251, 1521,
  419, 590, 633, 659, 651, 653, 717, 763, 760, 737, 746, 906, 579, 762, 947, 941, 1140, 1351,
  403, 550, 600, 640, 652, 684, 702, 710, 720, 804, 731, 868, 558, 709, 834, 869, 1008, 1170,
  376, 503,
  538, 534, 527, 533, 540, 545, 547, 593, 566, 573, 581, 589, 597, 603, 524,
  659, 761, 770, 760, 840, 880, 870, 890, 1007, 589, 716, 703, 812, 899, 1037,
]

export const TREND_UNIT: Record<Trend, string> = { radius: 'pm', en: '', ie: 'kJ/mol' }

/** Which way each trend goes across a period (left → right) and down an A group. */
export const TREND_DIR: Record<Trend, { across: 'up' | 'down'; down: 'up' | 'down' }> = {
  radius: { across: 'down', down: 'up' },
  en: { across: 'up', down: 'down' },
  ie: { across: 'up', down: 'down' },
}

export function trendValue(trend: Trend, z: number): number | null {
  if (z < 1 || z > TREND_MAX_Z) return null
  return trend === 'radius' ? RADIUS[z - 1] : trend === 'en' ? EN[z - 1] : IE[z - 1]
}

export function trendRange(trend: Trend): { min: number; max: number } {
  const v: number[] = []
  for (let z = 1; z <= TREND_MAX_Z; z++) {
    const x = trendValue(trend, z)
    if (x !== null) v.push(x)
  }
  return { min: Math.min(...v), max: Math.max(...v) }
}

/** Heat colours, cool → warm, chosen to read on the dark board with chalk-white text on top. */
const STOPS = ['#3d6fb8', '#2f9e93', '#7fd8a8', '#f2d96b', '#ff9e7a', '#ff6b7a'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))

export function heatColour(t: number): string {
  const x = Math.max(0, Math.min(1, t)) * (STOPS.length - 1)
  const i = Math.min(STOPS.length - 2, Math.floor(x))
  const f = x - i
  const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f))
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
}

export const HEAT_GRADIENT = `linear-gradient(90deg, ${[0, 0.2, 0.4, 0.6, 0.8, 1].map(heatColour).join(', ')})`
