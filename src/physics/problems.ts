import { pick, type Txt } from '../chem/kit'

/*
 * Physics problem generator for "Luyện tính toán" (KHTN 7–9). Every template picks friendly numbers,
 * works the answer out and writes the textbook steps. Conventions: P = 10·m, d = 10·D, d(water) = 10 000 N/m³.
 */

export type Grade = 7 | 8 | 9
type Fmt = (x: number, digits?: number) => string
type Tr = (t: Txt, v?: Record<string, string | number>) => string

export interface PhysProblem {
  id: string
  grade: Grade
  text: string
  answer: number
  unit: string
  steps: string[]
}

interface Template {
  id: string
  grade: Grade
  make: (L: Tr, f: Fmt) => Omit<PhysProblem, 'id' | 'grade'>
}

const T = (vi: string, en: string): Txt => ({ vi, en })

export const PHYS_TEMPLATES: Template[] = [
  {
    id: 'speed',
    grade: 7,
    make: (L, f) => {
      const t = pick([2, 2.5, 3, 4, 5])
      const v = pick([12, 15, 18, 20, 36, 40, 45, 50])
      const s = v * t
      return {
        text: L(T('Một xe đi được quãng đường {s} km trong {t} giờ. Tính tốc độ của xe.', 'A car covers {s} km in {t} hours. Find its speed.'), { s: f(s), t: f(t) }),
        answer: v,
        unit: 'km/h',
        steps: [L(T('Công thức: v = s / t', 'Formula: v = s / t')), `v = ${f(s)} / ${f(t)} = ${f(v)} km/h`],
      }
    },
  },
  {
    id: 'distance',
    grade: 7,
    make: (L, f) => {
      const v = pick([4, 5, 6, 10, 12, 15])
      const t = pick([0.5, 1.5, 2, 3])
      return {
        text: L(T('Một bạn đạp xe với tốc độ {v} km/h trong {t} giờ. Tính quãng đường đi được.', 'Someone cycles at {v} km/h for {t} hours. How far do they go?'), { v: f(v), t: f(t) }),
        answer: v * t,
        unit: 'km',
        steps: [L(T('Công thức: s = v · t', 'Formula: s = v · t')), `s = ${f(v)} × ${f(t)} = ${f(v * t)} km`],
      }
    },
  },
  {
    id: 'echo',
    grade: 7,
    make: (L, f) => {
      const t = pick([0.2, 0.4, 0.6, 1, 2])
      const d = (340 * t) / 2
      return {
        text: L(T('Hét to trước một vách núi, sau {t} giây nghe thấy tiếng vang. Tốc độ âm trong không khí là 340 m/s. Vách núi cách bao xa?', 'You shout at a cliff and hear the echo {t} s later. Sound travels at 340 m/s. How far away is the cliff?'), { t: f(t) }),
        answer: d,
        unit: 'm',
        steps: [L(T('Âm đi đến vách núi rồi dội lại: quãng đường gấp đôi khoảng cách.', 'The sound goes there and back: twice the distance.')), `2d = v · t = 340 × ${f(t)} = ${f(340 * t)} m`, `d = ${f(340 * t)} / 2 = ${f(d)} m`],
      }
    },
  },
  {
    id: 'density',
    grade: 8,
    make: (L, f) => {
      const mat = pick([
        { D: 2700, n: T('nhôm', 'aluminium') },
        { D: 7800, n: T('sắt', 'iron') },
        { D: 1000, n: T('nước', 'water') },
        { D: 800, n: T('dầu', 'oil') },
        { D: 11300, n: T('chì', 'lead') },
      ])
      const V = pick([0.002, 0.005, 0.01, 0.02])
      const m = mat.D * V
      return {
        text: L(T('Một khối {x} có khối lượng {m} kg và thể tích {V} m³. Tính khối lượng riêng của nó.', 'A block of {x} has mass {m} kg and volume {V} m³. Find its density.'), { x: L(mat.n), m: f(m), V: f(V, 3) }),
        answer: mat.D,
        unit: 'kg/m³',
        steps: [L(T('Công thức: D = m / V', 'Formula: D = m / V')), `D = ${f(m)} / ${f(V, 3)} = ${f(mat.D)} kg/m³`],
      }
    },
  },
  {
    id: 'pressure',
    grade: 8,
    make: (L, f) => {
      const m = pick([40, 45, 50, 60])
      const S = pick([0.02, 0.025, 0.04, 0.05])
      const F = 10 * m
      return {
        text: L(T('Một bạn nặng {m} kg đứng trên sàn, diện tích tiếp xúc của hai bàn chân là {S} m². Tính áp suất lên sàn.', 'A person of {m} kg stands on the floor; both feet together touch {S} m². Find the pressure on the floor.'), { m: f(m), S: f(S, 3) }),
        answer: F / S,
        unit: 'N/m²',
        steps: [L(T('Áp lực bằng trọng lượng: F = P = 10·m = {F} N', 'The force is the weight: F = P = 10·m = {F} N'), { F: f(F) }), `p = F / S = ${f(F)} / ${f(S, 3)} = ${f(F / S)} N/m² (Pa)`],
      }
    },
  },
  {
    id: 'liquid',
    grade: 8,
    make: (L, f) => {
      const h = pick([0.5, 1.2, 2, 3, 5, 8])
      return {
        text: L(T('Tính áp suất của nước ở độ sâu {h} m. Trọng lượng riêng của nước là 10 000 N/m³.', 'Find the water pressure at a depth of {h} m. Water’s specific weight is 10 000 N/m³.'), { h: f(h) }),
        answer: 10000 * h,
        unit: 'N/m²',
        steps: [L(T('Công thức: p = d · h', 'Formula: p = d · h')), `p = 10 000 × ${f(h)} = ${f(10000 * h)} N/m²`],
      }
    },
  },
  {
    id: 'archimedes',
    grade: 8,
    make: (L, f) => {
      const V = pick([0.0005, 0.001, 0.002, 0.003])
      return {
        text: L(T('Một vật có thể tích {V} m³ được nhúng chìm hoàn toàn trong nước. Tính lực đẩy Archimedes tác dụng lên vật (d nước = 10 000 N/m³).', 'An object of volume {V} m³ is fully under water. Find the buoyant force on it (d of water = 10 000 N/m³).'), { V: f(V, 4) }),
        answer: 10000 * V,
        unit: 'N',
        steps: [L(T('Công thức: F_A = d · V', 'Formula: F_A = d · V')), `F_A = 10 000 × ${f(V, 4)} = ${f(10000 * V)} N`],
      }
    },
  },
  {
    id: 'lever',
    grade: 8,
    make: (L, f) => {
      const m1 = pick([2, 3, 4, 6])
      const d1 = pick([0.2, 0.3, 0.4, 0.6])
      const d2 = pick([0.1, 0.2, 0.3, 0.4, 0.8].filter((x) => x !== d1))
      const F2 = (10 * m1 * d1) / d2
      return {
        text: L(T('Một đòn bẩy: bên trái treo vật {m} kg cách trục quay {a} m. Phải tác dụng lực bao nhiêu ở bên phải, cách trục {b} m, để đòn bẩy cân bằng?', 'On a lever, a {m} kg load hangs {a} m left of the pivot. What force is needed {b} m to the right of the pivot to balance it?'), { m: f(m1), a: f(d1), b: f(d2) }),
        answer: F2,
        unit: 'N',
        steps: [L(T('Trọng lượng vật: F₁ = 10·m = {F} N', 'Weight of the load: F₁ = 10·m = {F} N'), { F: f(10 * m1) }), L(T('Cân bằng: F₁·d₁ = F₂·d₂', 'Balance: F₁·d₁ = F₂·d₂')), `F₂ = ${f(10 * m1)} × ${f(d1)} / ${f(d2)} = ${f(F2)} N`],
      }
    },
  },
  {
    id: 'work',
    grade: 9,
    make: (L, f) => {
      const m = pick([5, 10, 20, 50])
      const h = pick([2, 3, 5, 10])
      const t = pick([4, 5, 10, 20])
      const A = 10 * m * h
      return {
        text: L(T('Một máy kéo vật {m} kg lên cao {h} m trong {t} s. Tính công suất của máy.', 'A machine lifts {m} kg up {h} m in {t} s. Find its power.'), { m: f(m), h: f(h), t: f(t) }),
        answer: A / t,
        unit: 'W',
        steps: [L(T('Lực kéo bằng trọng lượng: F = 10·m = {F} N', 'The pull equals the weight: F = 10·m = {F} N'), { F: f(10 * m) }), `A = F · s = ${f(10 * m)} × ${f(h)} = ${f(A)} J`, `P = A / t = ${f(A)} / ${f(t)} = ${f(A / t)} W`],
      }
    },
  },
  {
    id: 'kinetic',
    grade: 9,
    make: (L, f) => {
      const m = pick([0.5, 2, 4, 50, 1000])
      const v = pick([2, 4, 5, 10, 20])
      return {
        text: L(T('Tính động năng của một vật khối lượng {m} kg đang chuyển động với tốc độ {v} m/s.', 'Find the kinetic energy of a {m} kg object moving at {v} m/s.'), { m: f(m), v: f(v) }),
        answer: 0.5 * m * v * v,
        unit: 'J',
        steps: [L(T('Công thức: Wđ = ½ · m · v²', 'Formula: Wđ = ½ · m · v²')), `Wđ = ½ × ${f(m)} × ${f(v)}² = ${f(0.5 * m * v * v)} J`],
      }
    },
  },
  {
    id: 'potential',
    grade: 9,
    make: (L, f) => {
      const m = pick([0.2, 0.5, 2, 5, 60])
      const h = pick([1.5, 3, 4, 10, 25])
      return {
        text: L(T('Tính thế năng trọng trường của vật {m} kg ở độ cao {h} m so với mặt đất.', 'Find the gravitational potential energy of a {m} kg object {h} m above the ground.'), { m: f(m), h: f(h) }),
        answer: 10 * m * h,
        unit: 'J',
        steps: [L(T('Công thức: Wt = P · h = 10 · m · h', 'Formula: Wt = P · h = 10 · m · h')), `Wt = 10 × ${f(m)} × ${f(h)} = ${f(10 * m * h)} J`],
      }
    },
  },
  {
    id: 'ohm',
    grade: 9,
    make: (L, f) => {
      const R = pick([4, 5, 6, 8, 10, 12, 20])
      const I = pick([0.5, 1, 1.5, 2])
      const U = R * I
      return {
        text: L(T('Đặt hiệu điện thế {U} V vào hai đầu một điện trở {R} Ω. Tính cường độ dòng điện chạy qua.', 'A voltage of {U} V is put across a {R} Ω resistor. Find the current.'), { U: f(U), R: f(R) }),
        answer: I,
        unit: 'A',
        steps: [L(T('Định luật Ohm: I = U / R', 'Ohm’s law: I = U / R')), `I = ${f(U)} / ${f(R)} = ${f(I)} A`],
      }
    },
  },
  {
    id: 'series',
    grade: 9,
    make: (L, f) => {
      const R1 = pick([2, 4, 6, 10])
      const R2 = pick([4, 6, 8, 14])
      const I = pick([0.5, 1, 2])
      const U = (R1 + R2) * I
      return {
        text: L(T('Hai điện trở R₁ = {a} Ω và R₂ = {b} Ω mắc nối tiếp vào nguồn {U} V. Tính cường độ dòng điện trong mạch.', 'R₁ = {a} Ω and R₂ = {b} Ω are in series across {U} V. Find the current.'), { a: f(R1), b: f(R2), U: f(U) }),
        answer: I,
        unit: 'A',
        steps: [L(T('Nối tiếp: R = R₁ + R₂ = {R} Ω', 'Series: R = R₁ + R₂ = {R} Ω'), { R: f(R1 + R2) }), `I = U / R = ${f(U)} / ${f(R1 + R2)} = ${f(I)} A`],
      }
    },
  },
  {
    id: 'parallel',
    grade: 9,
    make: (L, f) => {
      const pair = pick([
        [6, 3],
        [12, 6],
        [10, 15],
        [20, 30],
        [4, 12],
      ])
      const [R1, R2] = pair
      const R = (R1 * R2) / (R1 + R2)
      return {
        text: L(T('Hai điện trở R₁ = {a} Ω và R₂ = {b} Ω mắc song song. Tính điện trở tương đương.', 'R₁ = {a} Ω and R₂ = {b} Ω are in parallel. Find the total resistance.'), { a: f(R1), b: f(R2) }),
        answer: R,
        unit: 'Ω',
        steps: [L(T('Song song: 1/R = 1/R₁ + 1/R₂ ⇒ R = R₁·R₂ / (R₁ + R₂)', 'Parallel: 1/R = 1/R₁ + 1/R₂ ⇒ R = R₁·R₂ / (R₁ + R₂)')), `R = ${f(R1)} × ${f(R2)} / (${f(R1)} + ${f(R2)}) = ${f(R)} Ω`],
      }
    },
  },
  {
    id: 'electric-energy',
    grade: 9,
    make: (L, f) => {
      const P = pick([100, 500, 1000, 1500, 2000])
      const h = pick([2, 3, 4, 5, 6])
      const days = 30
      const kwh = (P / 1000) * h * days
      return {
        text: L(T('Một thiết bị {P} W dùng {h} giờ mỗi ngày. Tính điện năng tiêu thụ trong 30 ngày (kWh).', 'A {P} W appliance is used {h} hours a day. Find the electrical energy used in 30 days (kWh).'), { P: f(P), h: f(h) }),
        answer: kwh,
        unit: 'kWh',
        steps: [`P = ${f(P)} W = ${f(P / 1000, 2)} kW; t = ${f(h)} × 30 = ${f(h * days)} h`, `A = P · t = ${f(P / 1000, 2)} × ${f(h * days)} = ${f(kwh)} kWh`],
      }
    },
  },
  {
    id: 'transformer',
    grade: 9,
    make: (L, f) => {
      const N1 = pick([500, 1000, 2000, 4000])
      const k = pick([0.05, 0.1, 0.25, 2, 5, 10])
      const N2 = N1 * k
      const U1 = pick([110, 220])
      return {
        text: L(T('Một máy biến áp có cuộn sơ cấp {a} vòng, cuộn thứ cấp {b} vòng. Đặt vào cuộn sơ cấp hiệu điện thế xoay chiều {U} V. Tính hiệu điện thế ở cuộn thứ cấp.', 'A transformer has {a} turns on the primary and {b} on the secondary, with {U} V AC on the primary. Find the secondary voltage.'), { a: f(N1), b: f(N2), U: f(U1) }),
        answer: (U1 * N2) / N1,
        unit: 'V',
        steps: [L(T('Công thức: U₁ / U₂ = N₁ / N₂ ⇒ U₂ = U₁ · N₂ / N₁', 'Formula: U₁ / U₂ = N₁ / N₂ ⇒ U₂ = U₁ · N₂ / N₁')), `U₂ = ${f(U1)} × ${f(N2)} / ${f(N1)} = ${f((U1 * N2) / N1)} V`],
      }
    },
  },
  {
    id: 'refraction',
    grade: 9,
    make: (L, f) => {
      const pair = pick([
        [30, 22, 1.33],
        [45, 32, 1.33],
        [60, 40.5, 1.33],
        [30, 19.5, 1.5],
        [45, 28, 1.5],
        [60, 35.3, 1.5],
      ])
      const [i, r] = pair
      const n = Math.sin((i * Math.PI) / 180) / Math.sin((r * Math.PI) / 180)
      return {
        text: L(T('Chiếu tia sáng từ không khí vào một chất trong suốt với góc tới {i}°, đo được góc khúc xạ {r}°. Tính chiết suất của chất đó.', 'Light goes from air into a clear material at {i}°; the angle of refraction is {r}°. Find the refractive index.'), { i: f(i), r: f(r) }),
        answer: n,
        unit: '',
        steps: [L(T('Công thức: n = sin i / sin r', 'Formula: n = sin i / sin r')), `n = sin ${f(i)}° / sin ${f(r)}° = ${f(Math.sin((i * Math.PI) / 180), 3)} / ${f(Math.sin((r * Math.PI) / 180), 3)} ≈ ${f(n, 2)}`],
      }
    },
  },
]

export function makePhysProblem(L: Tr, locale: string, grades: Grade[]): PhysProblem {
  const f: Fmt = (x, d = 3) => new Intl.NumberFormat(locale, { maximumFractionDigits: d }).format(x)
  const pool = PHYS_TEMPLATES.filter((t) => grades.includes(t.grade))
  const t = pick(pool.length ? pool : PHYS_TEMPLATES)
  return { id: t.id, grade: t.grade, ...t.make(L, f) }
}
