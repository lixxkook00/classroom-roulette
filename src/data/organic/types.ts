// Types for the "Lab hữu cơ" tab. A lesson is plain data: add a file in ./lessons and list it in ./index.ts.

/** Text in both languages. In prose, digits right after an element symbol become subscripts (CO2 → CO₂). */
export interface Txt {
  vi: string
  en: string
}

/* ---------- Molecules ---------- */
/** R = a hydrocarbon chain shown as one ball (e.g. the fatty-acid chains in (RCOO)3C3H5). The rest are for inorganic substances. */
export type AtomKind = 'C' | 'H' | 'O' | 'N' | 'Cl' | 'R' | 'S' | 'P' | 'Si' | 'Na' | 'K' | 'Ca' | 'Mg' | 'Ba' | 'Al' | 'Fe' | 'Cu' | 'Zn' | 'Ag' | 'Mn'

export interface Atom {
  id: string
  kind: AtomKind
  /** Position in the 2-D structural formula (640 × 400 box). */
  x: number
  y: number
  /** 3-D position in Å for the ball-and-stick model (falls back to the 2-D layout when missing). */
  p?: [number, number, number]
  /** Extra line shown when the atom is tapped (e.g. "this H is the one Na replaces"). */
  note?: Txt
}

/** [from, to, order]: order 2 = double bond, 3 = triple. */
export type Bond = [string, string, (1 | 2 | 3)?]

/** A functional group to circle, e.g. –OH or –COOH. */
export interface Group {
  atoms: string[]
  label: Txt
  note: Txt
  /** Ellipse around the group, in the 640 × 400 viewBox. */
  ring: { cx: number; cy: number; rx: number; ry: number; rotate?: number }
  /** Where the label goes. */
  labelAt: { x: number; y: number }
}

export interface Molecule {
  id: string
  name: Txt
  /** Molecular formula, e.g. "C2H6O". */
  formula: string
  /** Condensed structural formula, e.g. "CH3–CH2–OH". */
  condensed: string
  /** Elements present, e.g. "C, H, O". */
  elements: string
  atoms: Atom[]
  bonds: Bond[]
  group?: Group
  /** A crystal (metal, NaCl…): a small piece of the lattice, so there is no atom counting. */
  lattice?: Txt
}

/* ---------- Reactions & experiments ---------- */
export type Phase = 'idle' | 'running' | 'done'

/**
 * What the experiment looks like. One test-tube scene covers most school experiments:
 * drop in a solid, add drops, heat, dip indicator paper, watch bubbles and colour changes.
 */
export type Scene =
  /** lamp = spirit lamp, dish = liquid in a porcelain dish, burner = a gas burner (methane, butane, ethylene…). */
  | { kind: 'burn'; vessel: 'lamp' | 'dish' | 'burner'; fuel: string; products: string[]; /** Yellow, sooty flame (not enough oxygen). */ sooty?: boolean }
  | { kind: 'ferment'; sugar: string; gas: string }
  /**
   * Small units joining into a long chain (polymerisation: ethylene → PE) or a chain breaking back
   * into its units (hydrolysis: starch → glucose, protein → amino acids).
   */
  | {
      kind: 'chain'
      mode: 'join' | 'split'
      /** Label of one unit, e.g. "CH2=CH2", "C6H12O6", "amino acid". */
      unit: string
      /** Label of the chain, e.g. "PE", "(C6H10O5)n". */
      chain: string
      /** Colour of the unit beads. */
      color: string
      /** pair = two balls joined by a double bond (a C=C monomer), ring = a glucose ring, ball = an amino acid. */
      shape: 'pair' | 'ring' | 'ball'
      /** Small molecules taken in (split) or given off (join), e.g. "H2O". */
      side?: string
    }
  | {
      kind: 'tube'
      /** Liquid in the tube: label ("\n" for a second line) and colour before / after. Leave out for a dry solid that is heated. */
      liquid?: Liquid
      /** Solid dropped in (or already in the tube when it is dry). */
      solid?: Solid
      /** Liquid dripped in from a dropper. */
      drops?: { label: string; color: string }
      /** Indicator paper: dipped into the liquid, or held at the mouth of the tube to test a gas (`at: 'mouth'`). */
      paper?: { label: string; from: string; to: string; at?: 'mouth' }
      bubbles?: boolean
      heat?: boolean
      /** After the reaction, a burning splint makes the gas "pop" (hydrogen). */
      splint?: boolean
      /** After the reaction, a glowing splint bursts into flame (oxygen). */
      glow?: boolean
      /** A cloudy solid that forms and settles (colour), e.g. white BaSO4, blue Cu(OH)2. */
      precipitate?: string
      /** A thermometer in the tube: temperature (°C) before and after. */
      thermo?: [number, number]
      /** A delivery tube carries the gas into a second tube (e.g. limewater that turns milky). */
      pipe?: Liquid
    }
  /** Two to four tubes side by side, to compare how fast (or whether) they react. */
  | { kind: 'race'; tubes: RaceTube[]; /** After the reaction, a glowing splint relights over the fastest tube. */ glow?: boolean }
  /** A small piece of a very active metal dropped into a glass trough of water (Na, K, Ca). */
  | { kind: 'trough'; water: string; metal: { label: string; color: string }; /** Phenolphthalein in the water turns this colour. */ indicator?: string; /** The hydrogen catches fire with this colour (K: lilac). */ flame?: string }
  /**
   * Something burning: on a deflagrating spoon in a gas jar, held in tongs in a flame, or in a crucible
   * on sand (thermite).
   */
  | {
      kind: 'fire'
      holder: 'jar' | 'tongs' | 'crucible'
      item: { label: string; color: string; shape: 'lump' | 'wool' | 'powder' | 'ribbon' | 'chunk' }
      /** Flame colour; `glare` 0–1 for a dazzling flame (Mg, thermite). */
      flame: string
      glare?: number
      sparks?: boolean
      /** Smoke or fumes given off (colour). */
      smoke?: string
      /** Colour of what is left (white MgO, glowing red iron…). */
      after?: string
      /** Gas in the jar, e.g. "O2", "Cl2". */
      gas?: string
      /** Water at the bottom of the jar, tested afterwards (e.g. litmus turns red). */
      water?: Liquid
    }
  /** A conductivity tester: two electrodes and a bulb, dipped into a liquid or clipped to a rod. */
  | { kind: 'conduct'; sample: { label: string; color: string; form: 'liquid' | 'rod' }; lights: boolean }
  /** Two beakers on a balance, poured together: the reading before and after. */
  | { kind: 'scale'; a: Liquid; b: Liquid; mix: string; precipitate?: string; bubbles?: boolean; before: string; after: string }
  /** Balloons filled with different gases: they rise or sink depending on the molar mass (air = 29). */
  | { kind: 'balloons'; gases: { label: string; M: number; color: string }[] }
  /** One mole of several substances side by side (heaps, liquids, a gas in a bag). */
  | { kind: 'samples'; /** Heading over the samples (default "1 mol"). */ title?: string; items: { label: string; amount: string; color: string; form: 'liquid' | 'powder' | 'chunk' | 'gas' | 'crystal' }[] }

/** A liquid: label ("\n" for a second line) and colour, optionally the colour it turns. */
export interface Liquid {
  label: string
  color: string
  after?: string
}

/** A solid in a tube. pellet (Na), ribbon (Mg), powder (CuO), chunk (CaCO3), nail (Fe), wire (Cu), granules (Zn). */
export interface Solid {
  label: string
  shape: 'pellet' | 'ribbon' | 'powder' | 'chunk' | 'nail' | 'wire' | 'granules'
  color: string
  dissolves?: boolean
  /** A coating that grows on it (copper on an iron nail, silver on copper wire). */
  coat?: string
  /** Its colour after the reaction (blue Cu(OH)2 → black CuO when heated). */
  after?: string
}

export interface RaceTube {
  /** Caption under the tube, e.g. "Zn bột", "40 °C". */
  label: string
  liquid: Liquid
  solid?: Solid
  /** How fast gas comes off, 0 (nothing) to 1. */
  rate: number
  /** How fast the solid dissolves, 0–1 (default: the gas rate). */
  dissolve?: number
  precipitate?: string
  drops?: { label: string; color: string }
}

export interface Reaction {
  id: string
  title: Txt
  /** Species separated by " + ", leading digits are coefficients. Empty `right` = no equation (e.g. litmus). */
  left: string
  right: string
  cond?: Txt
  scene: Scene
  /** Button that starts the experiment. */
  start: Txt
  /** Question to ask the class before the products are revealed. */
  hint: Txt
  observe: Txt
  meaning: Txt
  /** A second equation shown with the answer (e.g. the industrial method). */
  extra?: { left: string; right: string; cond?: Txt; note: Txt }
}

/* ---------- "Which ones react?" ---------- */
export interface ReactItem {
  /** Formula or symbol shown on the card, e.g. "CH3–OH", "Zn" — or words in both languages for sorting games. */
  label: string | Txt
  name?: Txt
  reacts: boolean
  /** Equation when it reacts. */
  left?: string
  right?: string
  why?: Txt
}

export interface WhoReacts {
  question: Txt
  items: ReactItem[]
  /** For sorting games ("Which are organic?"): instruction and the two answers, instead of reacts / no reaction. */
  hint?: Txt
  yes?: Txt
  no?: Txt
}

/* ---------- Practice ---------- */
/** `period` = which tiết (1, 2, 3…) the question belongs to, so the teacher can practise just that period. */
export type QuizItem =
  | { kind: 'tf'; period?: number; text: Txt; answer: boolean; why: Txt }
  | { kind: 'mcq'; period?: number; text: Txt; options: Txt[]; answer: number; why: Txt }

/* ---------- Alcohol-degree mixer ---------- */
export interface Mixer {
  kind: 'alcohol-degree'
  definition: Txt
  marks: { degree: number; label: Txt }[]
}

/* ---------- Lesson ---------- */
export interface Fact {
  label: Txt
  value: Txt
}

export interface Lesson {
  /** Used in the link: #/lab?bai=26 */
  id: string
  /** "Bài 26" */
  number: Txt
  title: Txt
  sub: Txt
  /** Formula in the title badge, e.g. "C2H5OH". */
  badge: string
  /** The star molecule of the lesson (id from molecules.ts). */
  molecule: string
  /** Molecules for the comparison worksheet, in column order; the lesson's molecule is the one to fill in. */
  compare?: string[]
  facts: Fact[]
  /** What each tiết covers, e.g. ["Công thức, tính chất vật lí", "Tính chất hoá học"]. */
  periods?: Txt[]
  /** Tab name for the whoReacts games when they sort rather than react (default "Ai phản ứng?"). */
  whoTab?: Txt
  /** Name of the 4th row of the comparison worksheet (default "Nhóm chức"), e.g. "Gốc acid". */
  groupRow?: Txt
  /** A "Khối lượng mol" row on the comparison worksheet, worked out from each formula. */
  compareMass?: boolean
  /**
   * Extra rows on the comparison worksheet, one value per compared molecule (e.g. "Loại oxide": base / acid).
   * With extra rows and no `groupRow`, the group row is left out.
   */
  compareRows?: { label: Txt; values: Record<string, string | Txt> }[]
  /** Optional interactive extras. */
  mixer?: Mixer
  reactions: Reaction[]
  whoReacts?: WhoReacts[]
  quiz: QuizItem[]
}
