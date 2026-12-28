import type { Molecule } from './types'

// 2-D ball-and-stick layouts. Coordinates are in a 640 × 400 box; the viewer centres each molecule.
// Bond angles are "textbook flat", like the pictures in KHTN 9.

export const MOLECULES: Record<string, Molecule> = {
  methane: {
    id: 'methane',
    name: { vi: 'Methane', en: 'Methane' },
    formula: 'CH4',
    condensed: 'CH4',
    elements: 'C, H',
    atoms: [
      { id: 'c', kind: 'C', x: 320, y: 200, p: [0, 0, 0], },
      { id: 'h1', kind: 'H', x: 320, y: 80, p: [0, 1.09, 0], },
      { id: 'h2', kind: 'H', x: 320, y: 320, p: [0, -0.36, 1.03], },
      { id: 'h3', kind: 'H', x: 200, y: 200, p: [0.89, -0.36, -0.51], },
      { id: 'h4', kind: 'H', x: 440, y: 200, p: [-0.89, -0.36, -0.51], },
    ],
    bonds: [
      ['c', 'h1'],
      ['c', 'h2'],
      ['c', 'h3'],
      ['c', 'h4'],
    ],
  },

  ethane: {
    id: 'ethane',
    name: { vi: 'Ethane', en: 'Ethane' },
    formula: 'C2H6',
    condensed: 'CH3–CH3',
    elements: 'C, H',
    atoms: [
      { id: 'h1', kind: 'H', x: 70, y: 210, p: [-1.15, -1.03, 0], },
      { id: 'h2', kind: 'H', x: 175, y: 85, p: [-1.15, 0.51, 0.89], },
      { id: 'h3', kind: 'H', x: 175, y: 335, p: [-1.15, 0.51, -0.89], },
      { id: 'c1', kind: 'C', x: 190, y: 210, p: [-0.77, 0, 0], },
      { id: 'c2', kind: 'C', x: 340, y: 210, p: [0.77, 0, 0], },
      { id: 'h4', kind: 'H', x: 355, y: 85, p: [1.15, 0.51, 0.89], },
      { id: 'h5', kind: 'H', x: 355, y: 335, p: [1.15, 0.51, -0.89], },
      { id: 'h6', kind: 'H', x: 460, y: 210, p: [1.15, -1.03, 0], },
    ],
    bonds: [
      ['h1', 'c1'],
      ['h2', 'c1'],
      ['h3', 'c1'],
      ['c1', 'c2'],
      ['c2', 'h4'],
      ['c2', 'h5'],
      ['c2', 'h6'],
    ],
  },

  ethylene: {
    id: 'ethylene',
    name: { vi: 'Ethylene', en: 'Ethylene' },
    formula: 'C2H4',
    condensed: 'CH2=CH2',
    elements: 'C, H',
    atoms: [
      { id: 'c1', kind: 'C', x: 250, y: 200, p: [-0.67, 0, 0], },
      { id: 'c2', kind: 'C', x: 390, y: 200, p: [0.67, 0, 0], },
      { id: 'h1', kind: 'H', x: 165, y: 105, p: [-1.23, 0.92, 0], },
      { id: 'h2', kind: 'H', x: 165, y: 295, p: [-1.23, -0.92, 0], },
      { id: 'h3', kind: 'H', x: 475, y: 105, p: [1.23, 0.92, 0], },
      { id: 'h4', kind: 'H', x: 475, y: 295, p: [1.23, -0.92, 0], },
    ],
    bonds: [
      ['c1', 'c2', 2],
      ['c1', 'h1'],
      ['c1', 'h2'],
      ['c2', 'h3'],
      ['c2', 'h4'],
    ],
    group: {
      atoms: ['c1', 'c2'],
      label: { vi: 'liên kết đôi C=C', en: 'C=C double bond' },
      note: { vi: 'Liên kết đôi C=C kém bền, dễ bị đứt một liên kết khi tham gia phản ứng cộng.', en: 'One bond of the C=C double bond breaks easily in addition reactions.' },
      ring: { cx: 320, cy: 200, rx: 120, ry: 58 },
      labelAt: { x: 320, y: 360 },
    },
  },

  acetylene: {
    id: 'acetylene',
    name: { vi: 'Acetylene', en: 'Acetylene' },
    formula: 'C2H2',
    condensed: 'CH≡CH',
    elements: 'C, H',
    atoms: [
      { id: 'h1', kind: 'H', x: 130, y: 200, p: [-1.66, 0, 0], },
      { id: 'c1', kind: 'C', x: 250, y: 200, p: [-0.6, 0, 0], },
      { id: 'c2', kind: 'C', x: 390, y: 200, p: [0.6, 0, 0], },
      { id: 'h2', kind: 'H', x: 510, y: 200, p: [1.66, 0, 0], },
    ],
    bonds: [
      ['h1', 'c1'],
      ['c1', 'c2', 3],
      ['c2', 'h2'],
    ],
    group: {
      atoms: ['c1', 'c2'],
      label: { vi: 'liên kết ba C≡C', en: 'C≡C triple bond' },
      note: { vi: 'Liên kết ba C≡C có hai liên kết kém bền.', en: 'The C≡C triple bond has two weak bonds.' },
      ring: { cx: 320, cy: 200, rx: 120, ry: 58 },
      labelAt: { x: 320, y: 300 },
    },
  },

  methanol: {
    id: 'methanol',
    name: { vi: 'Methyl alcohol', en: 'Methanol' },
    formula: 'CH4O',
    condensed: 'CH3–OH',
    elements: 'C, H, O',
    atoms: [
      { id: 'h1', kind: 'H', x: 150, y: 210, p: [-1.07, -1.03, 0], },
      { id: 'h2', kind: 'H', x: 255, y: 85, p: [-1.07, 0.51, 0.89], },
      { id: 'h3', kind: 'H', x: 255, y: 335, p: [-1.07, 0.51, -0.89], },
      { id: 'c', kind: 'C', x: 270, y: 210, p: [-0.7, 0, 0], },
      { id: 'o', kind: 'O', x: 400, y: 210, p: [0.73, 0, 0], },
      { id: 'h4', kind: 'H', x: 505, y: 140, p: [1.03, 0.9, 0.1], },
    ],
    bonds: [
      ['h1', 'c'],
      ['h2', 'c'],
      ['h3', 'c'],
      ['c', 'o'],
      ['o', 'h4'],
    ],
    group: {
      atoms: ['o', 'h4'],
      label: { vi: 'nhóm –OH', en: '–OH group' },
      note: { vi: 'Có nhóm –OH nên cũng tác dụng được với natri.', en: 'It has an –OH group, so it also reacts with sodium.' },
      ring: { cx: 452, cy: 175, rx: 105, ry: 72, rotate: -33 },
      labelAt: { x: 452, y: 290 },
    },
  },

  ethanol: {
    id: 'ethanol',
    name: { vi: 'Ethylic alcohol', en: 'Ethanol (ethylic alcohol)' },
    formula: 'C2H6O',
    condensed: 'CH3–CH2–OH',
    elements: 'C, H, O',
    atoms: [
      { id: 'h1', kind: 'H', x: 70, y: 210, p: [-1.67, -1.23, 0], },
      { id: 'h2', kind: 'H', x: 175, y: 85, p: [-1.67, 0.31, 0.89], },
      { id: 'h3', kind: 'H', x: 175, y: 335, p: [-1.67, 0.31, -0.89], },
      { id: 'c1', kind: 'C', x: 190, y: 210, p: [-1.3, -0.2, 0], },
      { id: 'h4', kind: 'H', x: 330, y: 85, p: [0.6, -0.72, 0.89], },
      { id: 'h5', kind: 'H', x: 330, y: 335, p: [0.6, -0.72, -0.89], },
      { id: 'c2', kind: 'C', x: 340, y: 210, p: [0.22, -0.2, 0], },
      { id: 'o', kind: 'O', x: 470, y: 210, p: [0.7, 1.15, 0], },
      {
        id: 'h6',
        kind: 'H',
        x: 575,
        y: 140, p: [1.65, 1.2, 0.15],
        note: {
          vi: 'H này liên kết với O, không phải C — nó "đặc biệt": chính nó bị Na thay thế!',
          en: 'This H is bonded to O, not C — it is special: it is the one sodium replaces!',
        },
      },
    ],
    bonds: [
      ['h1', 'c1'],
      ['h2', 'c1'],
      ['h3', 'c1'],
      ['c1', 'c2'],
      ['h4', 'c2'],
      ['h5', 'c2'],
      ['c2', 'o'],
      ['o', 'h6'],
    ],
    group: {
      atoms: ['o', 'h6'],
      label: { vi: 'nhóm –OH (hydroxyl)', en: '–OH group (hydroxyl)' },
      note: {
        vi: 'Nhóm –OH gây nên tính chất đặc trưng của ethylic alcohol, ví dụ tác dụng được với natri.',
        en: 'The –OH group gives ethanol its typical reactions — for example with sodium.',
      },
      ring: { cx: 522, cy: 175, rx: 105, ry: 72, rotate: -33 },
      labelAt: { x: 522, y: 290 },
    },
  },

  aceticAcid: {
    id: 'aceticAcid',
    name: { vi: 'Acetic acid', en: 'Acetic acid' },
    formula: 'C2H4O2',
    condensed: 'CH3–COOH',
    elements: 'C, H, O',
    atoms: [
      { id: 'h1', kind: 'H', x: 70, y: 220, p: [-1.77, -1.13, 0], },
      { id: 'h2', kind: 'H', x: 175, y: 95, p: [-1.77, 0.41, 0.89], },
      { id: 'h3', kind: 'H', x: 175, y: 345, p: [-1.77, 0.41, -0.89], },
      { id: 'c1', kind: 'C', x: 190, y: 220, p: [-1.4, -0.1, 0], },
      { id: 'c2', kind: 'C', x: 340, y: 220, p: [0.1, -0.1, 0], },
      {
        id: 'o1',
        kind: 'O',
        x: 340,
        y: 85, p: [0.7, 1.0, 0],
        note: { vi: 'O này liên kết đôi với C: nhóm C=O.', en: 'This O is double-bonded to C: the C=O group.' },
      },
      { id: 'o2', kind: 'O', x: 470, y: 260, p: [0.8, -1.28, 0], },
      {
        id: 'h4',
        kind: 'H',
        x: 575,
        y: 200, p: [1.75, -1.2, 0.1],
        note: {
          vi: 'H của nhóm –COOH: kim loại thay thế được nguyên tử H này → acetic acid có tính acid.',
          en: 'The H of –COOH: metals can replace it — that is why acetic acid is an acid.',
        },
      },
    ],
    bonds: [
      ['h1', 'c1'],
      ['h2', 'c1'],
      ['h3', 'c1'],
      ['c1', 'c2'],
      ['c2', 'o1', 2],
      ['c2', 'o2'],
      ['o2', 'h4'],
    ],
    group: {
      atoms: ['c2', 'o1', 'o2', 'h4'],
      label: { vi: 'nhóm –COOH (carboxyl)', en: '–COOH group (carboxyl)' },
      note: {
        vi: 'Nhóm –COOH gồm nhóm –OH liên kết với nhóm C=O. Đây là nhóm gây nên tính chất đặc trưng (tính acid) của acetic acid.',
        en: 'The –COOH group is an –OH joined to a C=O. It gives acetic acid its typical (acidic) properties.',
      },
      ring: { cx: 455, cy: 170, rx: 172, ry: 132 },
      labelAt: { x: 455, y: 355 },
    },
  },

  // ---- Generated with RDKit (3-D: MMFF-optimised; 2-D: depiction scaled to the 640 × 400 layout). R = a long carbon chain (fats).
  propane: {
    "id": "propane",
    "name": {
      "vi": "Propane",
      "en": "Propane"
    },
    "formula": "C3H8",
    "condensed": "CH3–CH2–CH3",
    "elements": "C, H",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 209,
        "y": 254,
        "p": [
          -1.26,
          -0.23,
          0.0
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 357,
        "y": 254,
        "p": [
          0.0,
          0.62,
          0.0
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 431,
        "y": 126,
        "p": [
          1.26,
          -0.23,
          -0.0
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 209,
        "y": 402,
        "p": [
          -2.15,
          0.4,
          -0.0
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 81,
        "y": 328,
        "p": [
          -1.3,
          -0.87,
          0.89
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 135,
        "y": 126,
        "p": [
          -1.3,
          -0.87,
          -0.89
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 357,
        "y": 402,
        "p": [
          -0.0,
          1.27,
          -0.88
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 485,
        "y": 328,
        "p": [
          0.0,
          1.27,
          0.88
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 559,
        "y": 200,
        "p": [
          2.15,
          0.4,
          -0.0
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 559,
        "y": 52,
        "p": [
          1.3,
          -0.87,
          -0.89
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 357,
        "y": -2,
        "p": [
          1.3,
          -0.87,
          0.89
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c2",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c3",
        "h7"
      ],
      [
        "c3",
        "h8"
      ]
    ]
  },
  butane: {
    "id": "butane",
    "name": {
      "vi": "Butane",
      "en": "Butane"
    },
    "formula": "C4H10",
    "condensed": "CH3–CH2–CH2–CH3",
    "elements": "C, H",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 512,
        "y": 163,
        "p": [
          -1.93,
          0.1,
          0.0
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 384,
        "y": 237,
        "p": [
          -0.55,
          -0.53,
          -0.0
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 256,
        "y": 163,
        "p": [
          0.55,
          0.53,
          -0.0
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 128,
        "y": 237,
        "p": [
          1.93,
          -0.1,
          0.0
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 586,
        "y": 291,
        "p": [
          -2.08,
          0.72,
          0.89
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 660,
        "y": 163,
        "p": [
          -2.7,
          -0.68,
          -0.0
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 512,
        "y": 15,
        "p": [
          -2.08,
          0.72,
          -0.89
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 310,
        "y": 365,
        "p": [
          -0.44,
          -1.17,
          0.88
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 458,
        "y": 365,
        "p": [
          -0.44,
          -1.17,
          -0.88
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 330,
        "y": 35,
        "p": [
          0.44,
          1.17,
          -0.88
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 182,
        "y": 35,
        "p": [
          0.44,
          1.17,
          0.88
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 54,
        "y": 109,
        "p": [
          2.08,
          -0.72,
          0.89
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": -20,
        "y": 237,
        "p": [
          2.7,
          0.68,
          -0.0
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 128,
        "y": 385,
        "p": [
          2.08,
          -0.72,
          -0.89
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c2",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c3",
        "h7"
      ],
      [
        "c4",
        "h8"
      ],
      [
        "c4",
        "h9"
      ],
      [
        "c4",
        "h10"
      ]
    ]
  },
  isobutane: {
    "id": "isobutane",
    "name": {
      "vi": "Isobutane",
      "en": "Isobutane (2-methylpropane)"
    },
    "formula": "C4H10",
    "condensed": "CH3–CH(CH3)–CH3",
    "elements": "C, H",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 462,
        "y": 310,
        "p": [
          -1.45,
          -0.07,
          -0.07
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 337,
        "y": 236,
        "p": [
          0.0,
          -0.0,
          0.41
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 198,
        "y": 158,
        "p": [
          0.66,
          1.29,
          -0.07
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 421,
        "y": 110,
        "p": [
          0.78,
          -1.22,
          -0.07
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 386,
        "y": 438,
        "p": [
          -2.02,
          0.79,
          0.3
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 535,
        "y": 438,
        "p": [
          -1.51,
          -0.07,
          -1.16
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 590,
        "y": 235,
        "p": [
          -1.94,
          -0.98,
          0.3
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 262,
        "y": 365,
        "p": [
          0.0,
          -0.0,
          1.51
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 126,
        "y": 288,
        "p": [
          0.12,
          2.17,
          0.3
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 50,
        "y": 162,
        "p": [
          0.69,
          1.34,
          -1.16
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 191,
        "y": 9,
        "p": [
          1.69,
          1.36,
          0.3
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 312,
        "y": 36,
        "p": [
          1.82,
          -1.19,
          0.3
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": 426,
        "y": -38,
        "p": [
          0.33,
          -2.14,
          0.3
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 569,
        "y": 116,
        "p": [
          0.82,
          -1.27,
          -1.16
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c2",
        "c4"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c3",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c3",
        "h7"
      ],
      [
        "c4",
        "h8"
      ],
      [
        "c4",
        "h9"
      ],
      [
        "c4",
        "h10"
      ]
    ]
  },
  cyclobutane: {
    "id": "cyclobutane",
    "name": {
      "vi": "Cyclobutane",
      "en": "Cyclobutane"
    },
    "formula": "C4H8",
    "condensed": "(CH2)4 – mạch vòng",
    "elements": "C, H",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 219,
        "y": 227,
        "p": [
          -0.2,
          1.04,
          0.17
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 293,
        "y": 99,
        "p": [
          -1.04,
          -0.2,
          -0.17
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 421,
        "y": 173,
        "p": [
          0.2,
          -1.04,
          0.17
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 347,
        "y": 301,
        "p": [
          1.04,
          0.2,
          -0.17
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 91,
        "y": 154,
        "p": [
          -0.26,
          1.34,
          1.23
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 145,
        "y": 356,
        "p": [
          -0.37,
          1.92,
          -0.46
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 366,
        "y": -29,
        "p": [
          -1.34,
          -0.26,
          -1.23
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 164,
        "y": 25,
        "p": [
          -1.92,
          -0.37,
          0.46
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 549,
        "y": 246,
        "p": [
          0.37,
          -1.92,
          -0.46
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 495,
        "y": 44,
        "p": [
          0.26,
          -1.34,
          1.23
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 274,
        "y": 429,
        "p": [
          1.34,
          0.26,
          -1.23
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 476,
        "y": 375,
        "p": [
          1.92,
          0.37,
          0.46
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c4",
        "c1"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c2",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c3",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c4",
        "h7"
      ],
      [
        "c4",
        "h8"
      ]
    ]
  },
  propylene: {
    "id": "propylene",
    "name": {
      "vi": "Propylene",
      "en": "Propylene (propene)"
    },
    "formula": "C3H6",
    "condensed": "CH2=CH–CH3",
    "elements": "C, H",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 458,
        "y": 264,
        "p": [
          -1.37,
          -0.2,
          -0.0
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 310,
        "y": 264,
        "p": [
          -0.23,
          0.5,
          -0.0
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 236,
        "y": 136,
        "p": [
          1.13,
          -0.12,
          0.0
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 532,
        "y": 135,
        "p": [
          -1.38,
          -1.28,
          0.0
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 532,
        "y": 392,
        "p": [
          -2.33,
          0.31,
          0.0
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 236,
        "y": 392,
        "p": [
          -0.27,
          1.59,
          -0.0
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 108,
        "y": 210,
        "p": [
          1.68,
          0.2,
          0.89
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 108,
        "y": 62,
        "p": [
          1.09,
          -1.21,
          -0.0
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 310,
        "y": 8,
        "p": [
          1.68,
          0.2,
          -0.89
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2",
        2
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c2",
        "h3"
      ],
      [
        "c3",
        "h4"
      ],
      [
        "c3",
        "h5"
      ],
      [
        "c3",
        "h6"
      ]
    ],
    "group": {
      "atoms": [
        "c1",
        "c2"
      ],
      "label": {
        "vi": "liên kết đôi C=C",
        "en": "C=C double bond"
      },
      "note": {
        "vi": "Giống ethylene, propylene có một liên kết đôi C=C: nó làm mất màu nước bromine và trùng hợp được thành nhựa PP.",
        "en": "Like ethylene it has one C=C double bond: it decolourises bromine water and polymerises into PP plastic."
      },
      "ring": {
        "cx": 384,
        "cy": 264,
        "rx": 148,
        "ry": 66
      },
      "labelAt": {
        "x": 384,
        "y": 452
      }
    }
  },
  vinylChloride: {
    "id": "vinylChloride",
    "name": {
      "vi": "Vinyl chloride",
      "en": "Vinyl chloride"
    },
    "formula": "C2H3Cl",
    "condensed": "CH2=CH–Cl",
    "elements": "C, H, Cl",
    "atoms": [
      {
        "id": "c1",
        "kind": "C",
        "x": 384,
        "y": 163,
        "p": [
          -0.73,
          -0.12,
          0.0
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 256,
        "y": 237,
        "p": [
          0.55,
          0.25,
          0.0
        ]
      },
      {
        "id": "cl1",
        "kind": "Cl",
        "x": 256,
        "y": 385,
        "p": [
          1.84,
          -0.87,
          -0.0
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 384,
        "y": 15,
        "p": [
          -1.02,
          -1.17,
          0.0
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 512,
        "y": 237,
        "p": [
          -1.52,
          0.62,
          -0.0
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 128,
        "y": 163,
        "p": [
          0.89,
          1.28,
          0.0
        ]
      }
    ],
    "bonds": [
      [
        "c1",
        "c2",
        2
      ],
      [
        "c2",
        "cl1"
      ],
      [
        "c1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c2",
        "h3"
      ]
    ],
    "group": {
      "atoms": [
        "c1",
        "c2"
      ],
      "label": {
        "vi": "liên kết đôi C=C",
        "en": "C=C double bond"
      },
      "note": {
        "vi": "Liên kết đôi C=C mở ra để các phân tử nối với nhau thành nhựa PVC.",
        "en": "The C=C opens so the molecules can join into PVC plastic."
      },
      "ring": {
        "cx": 320,
        "cy": 200,
        "rx": 148,
        "ry": 66,
        "rotate": -30
      },
      "labelAt": {
        "x": 320,
        "y": 388
      }
    }
  },
  glycerol: {
    "id": "glycerol",
    "name": {
      "vi": "Glycerol",
      "en": "Glycerol"
    },
    "formula": "C3H8O3",
    "condensed": "C3H5(OH)3",
    "elements": "C, H, O",
    "atoms": [
      {
        "id": "o1",
        "kind": "O",
        "x": 502,
        "y": 402,
        "p": [
          -2.04,
          -0.74,
          -0.57
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 502,
        "y": 254,
        "p": [
          -1.35,
          0.28,
          0.15
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 374,
        "y": 180,
        "p": [
          0.12,
          0.39,
          -0.28
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 300,
        "y": 52,
        "p": [
          0.73,
          1.52,
          0.35
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 246,
        "y": 254,
        "p": [
          0.92,
          -0.85,
          0.11
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 118,
        "y": 180,
        "p": [
          2.29,
          -0.66,
          -0.26
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 631,
        "y": 476,
        "p": [
          -1.83,
          -1.59,
          -0.16
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 576,
        "y": 126,
        "p": [
          -1.44,
          0.09,
          1.22
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 650,
        "y": 254,
        "p": [
          -1.86,
          1.23,
          -0.04
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 448,
        "y": 52,
        "p": [
          0.19,
          0.54,
          -1.36
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 374,
        "y": -76,
        "p": [
          0.3,
          2.32,
          -0.01
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 320,
        "y": 382,
        "p": [
          0.55,
          -1.75,
          -0.39
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 172,
        "y": 382,
        "p": [
          0.9,
          -1.01,
          1.19
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": -10,
        "y": 254,
        "p": [
          2.51,
          0.24,
          0.05
        ]
      }
    ],
    "bonds": [
      [
        "o1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c3",
        "o3"
      ],
      [
        "o1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "o2",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c3",
        "h7"
      ],
      [
        "o3",
        "h8"
      ]
    ],
    "group": {
      "atoms": [
        "o2",
        "h5"
      ],
      "label": {
        "vi": "nhóm –OH (có 3 nhóm)",
        "en": "–OH group (three of them)"
      },
      "note": {
        "vi": "Glycerol là một alcohol có 3 nhóm –OH. Mỗi nhóm –OH kết hợp với một acid béo để tạo thành chất béo.",
        "en": "Glycerol is an alcohol with three –OH groups; each one joins a fatty acid to make a fat."
      },
      "ring": {
        "cx": 337,
        "cy": -12,
        "rx": 148,
        "ry": 66,
        "rotate": -60
      },
      "labelAt": {
        "x": 337,
        "y": 176
      }
    }
  },
  fat: {
    "id": "fat",
    "name": {
      "vi": "Chất béo (triglyceride)",
      "en": "Fat (triglyceride)"
    },
    "formula": "(RCOO)3C3H5",
    "condensed": "(RCOO)3C3H5",
    "elements": "C, H, O",
    "atoms": [
      {
        "id": "r1",
        "kind": "R",
        "x": 834,
        "y": 119,
        "p": [
          3.41,
          2.3,
          -0.63
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 706,
        "y": 45,
        "p": [
          1.69,
          2.2,
          -0.44
        ]
      },
      {
        "id": "o1",
        "kind": "O",
        "x": 705,
        "y": -103,
        "p": [
          0.86,
          2.68,
          -1.2
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 578,
        "y": 119,
        "p": [
          1.33,
          1.49,
          0.68
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 450,
        "y": 44,
        "p": [
          -0.08,
          1.35,
          0.9
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 320,
        "y": 118,
        "p": [
          -0.73,
          0.26,
          0.02
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 246,
        "y": 247,
        "p": [
          -2.13,
          0.23,
          0.37
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 320,
        "y": 375,
        "p": [
          -2.98,
          -0.28,
          -0.57
        ]
      },
      {
        "id": "o4",
        "kind": "O",
        "x": 468,
        "y": 375,
        "p": [
          -2.58,
          -0.74,
          -1.64
        ]
      },
      {
        "id": "r2",
        "kind": "R",
        "x": 246,
        "y": 503,
        "p": [
          -4.65,
          -0.23,
          -0.08
        ]
      },
      {
        "id": "c5",
        "kind": "C",
        "x": 190,
        "y": 44,
        "p": [
          -0.1,
          -1.11,
          0.26
        ]
      },
      {
        "id": "o5",
        "kind": "O",
        "x": 62,
        "y": 119,
        "p": [
          1.23,
          -1.13,
          -0.29
        ]
      },
      {
        "id": "c6",
        "kind": "C",
        "x": -66,
        "y": 45,
        "p": [
          1.93,
          -2.29,
          -0.05
        ]
      },
      {
        "id": "o6",
        "kind": "O",
        "x": -65,
        "y": -103,
        "p": [
          1.46,
          -3.22,
          0.59
        ]
      },
      {
        "id": "r3",
        "kind": "R",
        "x": -194,
        "y": 119,
        "p": [
          3.53,
          -2.25,
          -0.73
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 379,
        "y": -84,
        "p": [
          -0.59,
          2.31,
          0.77
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 526,
        "y": -83,
        "p": [
          -0.22,
          1.1,
          1.96
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 394,
        "y": 247,
        "p": [
          -0.61,
          0.55,
          -1.03
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 261,
        "y": -84,
        "p": [
          -0.69,
          -1.9,
          -0.23
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 114,
        "y": -83,
        "p": [
          -0.07,
          -1.33,
          1.33
        ]
      }
    ],
    "bonds": [
      [
        "r1",
        "c1"
      ],
      [
        "c1",
        "o1",
        2
      ],
      [
        "c1",
        "o2"
      ],
      [
        "o2",
        "c2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c3",
        "o3"
      ],
      [
        "o3",
        "c4"
      ],
      [
        "c4",
        "o4",
        2
      ],
      [
        "c4",
        "r2"
      ],
      [
        "c3",
        "c5"
      ],
      [
        "c5",
        "o5"
      ],
      [
        "o5",
        "c6"
      ],
      [
        "c6",
        "o6",
        2
      ],
      [
        "c6",
        "r3"
      ],
      [
        "c2",
        "h1"
      ],
      [
        "c2",
        "h2"
      ],
      [
        "c3",
        "h3"
      ],
      [
        "c5",
        "h4"
      ],
      [
        "c5",
        "h5"
      ]
    ],
    "group": {
      "atoms": [
        "o3",
        "c4",
        "o4"
      ],
      "label": {
        "vi": "nhóm –COO– (ester)",
        "en": "–COO– group (ester)"
      },
      "note": {
        "vi": "Mỗi nhóm –COO– nối một gốc acid béo (R) với glycerol. Chất béo có 3 nhóm như vậy (triester). Khi đun với NaOH, các nhóm này bị cắt ra → xà phòng + glycerol.",
        "en": "Each –COO– joins a fatty-acid chain (R) to glycerol; a fat has three (a triester). Heating with NaOH cuts them → soap + glycerol."
      },
      "ring": {
        "cx": 345,
        "cy": 332,
        "rx": 202,
        "ry": 103,
        "rotate": 30
      },
      "labelAt": {
        "x": 345,
        "y": 575
      }
    }
  },
  glucose: {
    "id": "glucose",
    "name": {
      "vi": "Glucose",
      "en": "Glucose"
    },
    "formula": "C6H12O6",
    "condensed": "CH2OH–(CHOH)4–CHO",
    "elements": "C, H, O",
    "atoms": [
      {
        "id": "o1",
        "kind": "O",
        "x": 390,
        "y": 452,
        "p": [
          -3.0,
          -1.13,
          -0.06
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 245,
        "y": 451,
        "p": [
          -2.67,
          0.22,
          0.24
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 171,
        "y": 322,
        "p": [
          -1.15,
          0.39,
          0.44
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 43,
        "y": 396,
        "p": [
          -0.87,
          1.74,
          0.77
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 245,
        "y": 192,
        "p": [
          -0.38,
          -0.1,
          -0.82
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 116,
        "y": 119,
        "p": [
          -0.46,
          -1.53,
          -0.89
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 396,
        "y": 188,
        "p": [
          1.1,
          0.31,
          -0.91
        ]
      },
      {
        "id": "o4",
        "kind": "O",
        "x": 525,
        "y": 260,
        "p": [
          1.22,
          1.69,
          -1.31
        ]
      },
      {
        "id": "c5",
        "kind": "C",
        "x": 469,
        "y": 58,
        "p": [
          1.93,
          0.08,
          0.36
        ]
      },
      {
        "id": "o5",
        "kind": "O",
        "x": 597,
        "y": -16,
        "p": [
          3.2,
          0.74,
          0.18
        ]
      },
      {
        "id": "c6",
        "kind": "C",
        "x": 395,
        "y": -71,
        "p": [
          2.17,
          -1.4,
          0.63
        ]
      },
      {
        "id": "o6",
        "kind": "O",
        "x": 469,
        "y": -199,
        "p": [
          3.3,
          -1.85,
          0.83
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 463,
        "y": 581,
        "p": [
          -3.97,
          -1.17,
          -0.15
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 117,
        "y": 525,
        "p": [
          -3.03,
          0.87,
          -0.57
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 245,
        "y": 599,
        "p": [
          -3.21,
          0.52,
          1.15
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 43,
        "y": 248,
        "p": [
          -0.86,
          -0.24,
          1.29
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": -85,
        "y": 321,
        "p": [
          -1.34,
          1.97,
          1.59
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 241,
        "y": 46,
        "p": [
          -0.88,
          0.31,
          -1.71
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 115,
        "y": -29,
        "p": [
          -1.42,
          -1.75,
          -0.82
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 401,
        "y": 334,
        "p": [
          1.57,
          -0.26,
          -1.73
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": 526,
        "y": 409,
        "p": [
          2.13,
          1.95,
          -1.06
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 598,
        "y": 132,
        "p": [
          1.47,
          0.53,
          1.24
        ]
      },
      {
        "id": "h11",
        "kind": "H",
        "x": 725,
        "y": 59,
        "p": [
          3.87,
          0.15,
          0.58
        ]
      },
      {
        "id": "h12",
        "kind": "H",
        "x": 249,
        "y": -72,
        "p": [
          1.28,
          -2.04,
          0.72
        ]
      }
    ],
    "bonds": [
      [
        "o1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o2"
      ],
      [
        "c2",
        "c3"
      ],
      [
        "c3",
        "o3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c4",
        "o4"
      ],
      [
        "c4",
        "c5"
      ],
      [
        "c5",
        "o5"
      ],
      [
        "c5",
        "c6"
      ],
      [
        "c6",
        "o6",
        2
      ],
      [
        "o1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "o2",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "o3",
        "h7"
      ],
      [
        "c4",
        "h8"
      ],
      [
        "o4",
        "h9"
      ],
      [
        "c5",
        "h10"
      ],
      [
        "o5",
        "h11"
      ],
      [
        "c6",
        "h12"
      ]
    ],
    "group": {
      "atoms": [
        "c6",
        "o6",
        "h12"
      ],
      "label": {
        "vi": "nhóm –CHO",
        "en": "–CHO group"
      },
      "note": {
        "vi": "Nhóm –CH=O ở đầu mạch giúp glucose có phản ứng tráng bạc. Saccharose không có nhóm này nên không tráng bạc.",
        "en": "The –CH=O at the end of the chain gives glucose the silver-mirror reaction; saccharose has none, so it does not."
      },
      "ring": {
        "cx": 371,
        "cy": -114,
        "rx": 201,
        "ry": 103,
        "rotate": -30
      },
      "labelAt": {
        "x": 371,
        "y": 127
      }
    }
  },
  saccharose: {
    "id": "saccharose",
    "name": {
      "vi": "Saccharose",
      "en": "Saccharose (sucrose)"
    },
    "formula": "C12H22O11",
    "condensed": "C12H22O11",
    "elements": "C, H, O",
    "atoms": [
      {
        "id": "o1",
        "kind": "O",
        "x": 753,
        "y": 61,
        "p": [
          -0.15,
          0.95,
          -2.41
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 821,
        "y": 191,
        "p": [
          -1.57,
          0.88,
          -2.64
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 744,
        "y": 317,
        "p": [
          -2.31,
          0.57,
          -1.34
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 629,
        "y": 231,
        "p": [
          -1.87,
          -0.71,
          -0.83
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 510,
        "y": 314,
        "p": [
          -1.96,
          -0.66,
          0.6
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 495,
        "y": 159,
        "p": [
          -3.08,
          -1.64,
          1.04
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 572,
        "y": 53,
        "p": [
          -4.36,
          -1.25,
          0.56
        ]
      },
      {
        "id": "o4",
        "kind": "O",
        "x": 338,
        "y": 356,
        "p": [
          -0.75,
          -1.14,
          1.22
        ]
      },
      {
        "id": "c5",
        "kind": "C",
        "x": 203,
        "y": 240,
        "p": [
          0.45,
          -0.64,
          0.63
        ]
      },
      {
        "id": "o5",
        "kind": "O",
        "x": 128,
        "y": 118,
        "p": [
          1.34,
          -0.3,
          1.7
        ]
      },
      {
        "id": "c6",
        "kind": "C",
        "x": -15,
        "y": 123,
        "p": [
          2.55,
          0.33,
          1.24
        ]
      },
      {
        "id": "c7",
        "kind": "C",
        "x": 34,
        "y": -27,
        "p": [
          2.47,
          1.85,
          1.4
        ]
      },
      {
        "id": "o6",
        "kind": "O",
        "x": -61,
        "y": -128,
        "p": [
          3.71,
          2.5,
          1.17
        ]
      },
      {
        "id": "c8",
        "kind": "C",
        "x": -83,
        "y": 251,
        "p": [
          2.94,
          -0.05,
          -0.21
        ]
      },
      {
        "id": "o7",
        "kind": "O",
        "x": -183,
        "y": 167,
        "p": [
          4.33,
          0.18,
          -0.43
        ]
      },
      {
        "id": "c9",
        "kind": "C",
        "x": -8,
        "y": 374,
        "p": [
          2.59,
          -1.52,
          -0.44
        ]
      },
      {
        "id": "o8",
        "kind": "O",
        "x": -118,
        "y": 435,
        "p": [
          3.02,
          -1.91,
          -1.75
        ]
      },
      {
        "id": "c10",
        "kind": "C",
        "x": 135,
        "y": 369,
        "p": [
          1.08,
          -1.74,
          -0.27
        ]
      },
      {
        "id": "o9",
        "kind": "O",
        "x": 139,
        "y": 514,
        "p": [
          0.9,
          -3.06,
          0.29
        ]
      },
      {
        "id": "c11",
        "kind": "C",
        "x": 553,
        "y": 451,
        "p": [
          -2.3,
          0.79,
          1.03
        ]
      },
      {
        "id": "o10",
        "kind": "O",
        "x": 561,
        "y": 591,
        "p": [
          -1.5,
          1.3,
          2.1
        ]
      },
      {
        "id": "c12",
        "kind": "C",
        "x": 697,
        "y": 454,
        "p": [
          -2.05,
          1.59,
          -0.24
        ]
      },
      {
        "id": "o11",
        "kind": "O",
        "x": 834,
        "y": 489,
        "p": [
          -2.91,
          2.72,
          -0.33
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 831,
        "y": -62,
        "p": [
          0.25,
          1.12,
          -3.28
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 945,
        "y": 266,
        "p": [
          -1.89,
          1.84,
          -3.05
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 950,
        "y": 122,
        "p": [
          -1.74,
          0.09,
          -3.37
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 875,
        "y": 378,
        "p": [
          -3.39,
          0.5,
          -1.56
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 366,
        "y": 234,
        "p": [
          -3.12,
          -1.71,
          2.13
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 329,
        "y": 23,
        "p": [
          -2.87,
          -2.64,
          0.65
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 496,
        "y": -78,
        "p": [
          -4.98,
          -1.97,
          0.78
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 309,
        "y": 141,
        "p": [
          0.28,
          0.27,
          0.06
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": -133,
        "y": 62,
        "p": [
          3.35,
          -0.02,
          1.91
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 180,
        "y": 12,
        "p": [
          2.13,
          2.11,
          2.41
        ]
      },
      {
        "id": "h11",
        "kind": "H",
        "x": 142,
        "y": -127,
        "p": [
          1.73,
          2.27,
          0.71
        ]
      },
      {
        "id": "h12",
        "kind": "H",
        "x": -18,
        "y": -264,
        "p": [
          4.23,
          1.95,
          0.54
        ]
      },
      {
        "id": "h13",
        "kind": "H",
        "x": -187,
        "y": 342,
        "p": [
          2.41,
          0.57,
          -0.94
        ]
      },
      {
        "id": "h14",
        "kind": "H",
        "x": -310,
        "y": 219,
        "p": [
          4.56,
          -0.35,
          -1.22
        ]
      },
      {
        "id": "h15",
        "kind": "H",
        "x": 23,
        "y": 524,
        "p": [
          3.16,
          -2.15,
          0.26
        ]
      },
      {
        "id": "h16",
        "kind": "H",
        "x": -109,
        "y": 579,
        "p": [
          2.75,
          -2.84,
          -1.85
        ]
      },
      {
        "id": "h17",
        "kind": "H",
        "x": 282,
        "y": 455,
        "p": [
          0.56,
          -1.76,
          -1.23
        ]
      },
      {
        "id": "h18",
        "kind": "H",
        "x": 277,
        "y": 580,
        "p": [
          0.14,
          -2.98,
          0.9
        ]
      },
      {
        "id": "h19",
        "kind": "H",
        "x": 395,
        "y": 488,
        "p": [
          -3.34,
          0.9,
          1.34
        ]
      },
      {
        "id": "h20",
        "kind": "H",
        "x": 434,
        "y": 664,
        "p": [
          -1.0,
          0.55,
          2.48
        ]
      },
      {
        "id": "h21",
        "kind": "H",
        "x": 677,
        "y": 597,
        "p": [
          -1.02,
          1.97,
          -0.26
        ]
      },
      {
        "id": "h22",
        "kind": "H",
        "x": 869,
        "y": 629,
        "p": [
          -2.76,
          3.24,
          0.49
        ]
      }
    ],
    "bonds": [
      [
        "o1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o2"
      ],
      [
        "o2",
        "c3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c4",
        "o3"
      ],
      [
        "c3",
        "o4"
      ],
      [
        "o4",
        "c5"
      ],
      [
        "c5",
        "o5"
      ],
      [
        "o5",
        "c6"
      ],
      [
        "c6",
        "c7"
      ],
      [
        "c7",
        "o6"
      ],
      [
        "c6",
        "c8"
      ],
      [
        "c8",
        "o7"
      ],
      [
        "c8",
        "c9"
      ],
      [
        "c9",
        "o8"
      ],
      [
        "c9",
        "c10"
      ],
      [
        "c10",
        "o9"
      ],
      [
        "c3",
        "c11"
      ],
      [
        "c11",
        "o10"
      ],
      [
        "c11",
        "c12"
      ],
      [
        "c12",
        "o11"
      ],
      [
        "c12",
        "c2"
      ],
      [
        "c10",
        "c5"
      ],
      [
        "o1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c4",
        "h5"
      ],
      [
        "c4",
        "h6"
      ],
      [
        "o3",
        "h7"
      ],
      [
        "c5",
        "h8"
      ],
      [
        "c6",
        "h9"
      ],
      [
        "c7",
        "h10"
      ],
      [
        "c7",
        "h11"
      ],
      [
        "o6",
        "h12"
      ],
      [
        "c8",
        "h13"
      ],
      [
        "o7",
        "h14"
      ],
      [
        "c9",
        "h15"
      ],
      [
        "o8",
        "h16"
      ],
      [
        "c10",
        "h17"
      ],
      [
        "o9",
        "h18"
      ],
      [
        "c11",
        "h19"
      ],
      [
        "o10",
        "h20"
      ],
      [
        "c12",
        "h21"
      ],
      [
        "o11",
        "h22"
      ]
    ],
    "group": {
      "atoms": [
        "o4"
      ],
      "label": {
        "vi": "cầu nối –O–",
        "en": "–O– bridge"
      },
      "note": {
        "vi": "Một mắt xích glucose và một mắt xích fructose nối với nhau qua nguyên tử O. Khi thuỷ phân, cầu nối này bị cắt → glucose + fructose.",
        "en": "A glucose unit and a fructose unit joined through an O atom. Hydrolysis cuts this bridge → glucose + fructose."
      },
      "ring": {
        "cx": 338,
        "cy": 356,
        "rx": 74,
        "ry": 66
      },
      "labelAt": {
        "x": 338,
        "y": 470
      }
    }
  },
  glucoseRing: {
    "id": "glucoseRing",
    "name": {
      "vi": "Glucose (dạng vòng)",
      "en": "Glucose (ring form)"
    },
    "formula": "C6H12O6",
    "condensed": "C6H12O6 – dạng vòng",
    "elements": "C, H, O",
    "atoms": [
      {
        "id": "o1",
        "kind": "O",
        "x": -22,
        "y": 229,
        "p": [
          -3.14,
          -0.2,
          0.62
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 108,
        "y": 154,
        "p": [
          -2.09,
          0.7,
          0.31
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 237,
        "y": 230,
        "p": [
          -1.16,
          0.12,
          -0.77
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 286,
        "y": 88,
        "p": [
          -0.18,
          1.1,
          -1.16
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 434,
        "y": 60,
        "p": [
          0.79,
          1.43,
          -0.18
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 552,
        "y": -23,
        "p": [
          1.95,
          1.85,
          -0.89
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 531,
        "y": 174,
        "p": [
          1.21,
          0.25,
          0.73
        ]
      },
      {
        "id": "o4",
        "kind": "O",
        "x": 664,
        "y": 244,
        "p": [
          2.59,
          0.34,
          1.12
        ]
      },
      {
        "id": "c5",
        "kind": "C",
        "x": 481,
        "y": 316,
        "p": [
          0.98,
          -1.06,
          -0.01
        ]
      },
      {
        "id": "o5",
        "kind": "O",
        "x": 494,
        "y": 456,
        "p": [
          1.39,
          -2.17,
          0.79
        ]
      },
      {
        "id": "c6",
        "kind": "C",
        "x": 334,
        "y": 343,
        "p": [
          -0.5,
          -1.22,
          -0.37
        ]
      },
      {
        "id": "o6",
        "kind": "O",
        "x": 218,
        "y": 424,
        "p": [
          -0.58,
          -2.16,
          -1.46
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": -152,
        "y": 155,
        "p": [
          -3.77,
          0.26,
          1.2
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 183,
        "y": 24,
        "p": [
          -1.56,
          0.94,
          1.23
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 33,
        "y": 24,
        "p": [
          -2.53,
          1.64,
          -0.05
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 132,
        "y": 340,
        "p": [
          -1.77,
          -0.06,
          -1.66
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 376,
        "y": -78,
        "p": [
          0.45,
          2.27,
          0.42
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 535,
        "y": -171,
        "p": [
          1.62,
          2.52,
          -1.51
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 636,
        "y": 62,
        "p": [
          0.62,
          0.25,
          1.65
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 792,
        "y": 167,
        "p": [
          3.02,
          0.84,
          0.39
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": 597,
        "y": 344,
        "p": [
          1.61,
          -1.1,
          -0.91
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 635,
        "y": 509,
        "p": [
          2.25,
          -1.89,
          1.19
        ]
      },
      {
        "id": "h11",
        "kind": "H",
        "x": 380,
        "y": 490,
        "p": [
          -1.05,
          -1.69,
          0.46
        ]
      },
      {
        "id": "h12",
        "kind": "H",
        "x": 240,
        "y": 571,
        "p": [
          -0.12,
          -2.96,
          -1.14
        ]
      }
    ],
    "bonds": [
      [
        "o1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o2"
      ],
      [
        "o2",
        "c3"
      ],
      [
        "c3",
        "o3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c4",
        "o4"
      ],
      [
        "c4",
        "c5"
      ],
      [
        "c5",
        "o5"
      ],
      [
        "c5",
        "c6"
      ],
      [
        "c6",
        "o6"
      ],
      [
        "c6",
        "c2"
      ],
      [
        "o1",
        "h1"
      ],
      [
        "c1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c2",
        "h4"
      ],
      [
        "c3",
        "h5"
      ],
      [
        "o3",
        "h6"
      ],
      [
        "c4",
        "h7"
      ],
      [
        "o4",
        "h8"
      ],
      [
        "c5",
        "h9"
      ],
      [
        "o5",
        "h10"
      ],
      [
        "c6",
        "h11"
      ],
      [
        "o6",
        "h12"
      ]
    ],
    "group": {
      "atoms": [
        "o3",
        "h6"
      ],
      "label": {
        "vi": "nhóm –OH nối mạch",
        "en": "–OH that links up"
      },
      "note": {
        "vi": "Trong tinh bột và cellulose, nhóm –OH này nối với nhóm –OH ở đầu bên kia của vòng glucose kế tiếp; mỗi lần nối tách ra 1 phân tử H2O, nên mỗi mắt xích là C6H10O5.",
        "en": "In starch and cellulose this –OH joins the –OH at the far end of the next glucose ring; each link gives off one H2O, so each unit is C6H10O5."
      },
      "ring": {
        "cx": 544,
        "cy": -97,
        "rx": 149,
        "ry": 66,
        "rotate": 83
      },
      "labelAt": {
        "x": 544,
        "y": 91
      }
    }
  },
  glycine: {
    "id": "glycine",
    "name": {
      "vi": "Glycine (một amino acid)",
      "en": "Glycine (an amino acid)"
    },
    "formula": "C2H5NO2",
    "condensed": "H2N–CH2–COOH",
    "elements": "C, H, N, O",
    "atoms": [
      {
        "id": "n1",
        "kind": "N",
        "x": 128,
        "y": 173,
        "p": [
          -1.3,
          -0.54,
          -0.43
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 256,
        "y": 247,
        "p": [
          -0.51,
          0.59,
          0.07
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 384,
        "y": 173,
        "p": [
          0.99,
          0.33,
          -0.06
        ]
      },
      {
        "id": "o1",
        "kind": "O",
        "x": 384,
        "y": 25,
        "p": [
          1.86,
          1.16,
          -0.25
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 512,
        "y": 247,
        "p": [
          1.32,
          -0.97,
          0.14
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": 0,
        "y": 247,
        "p": [
          -2.25,
          -0.46,
          -0.08
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": 128,
        "y": 25,
        "p": [
          -0.91,
          -1.4,
          -0.03
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 330,
        "y": 375,
        "p": [
          -0.73,
          0.77,
          1.13
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": 182,
        "y": 375,
        "p": [
          -0.76,
          1.49,
          -0.51
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 640,
        "y": 173,
        "p": [
          2.29,
          -0.98,
          0.02
        ]
      }
    ],
    "bonds": [
      [
        "n1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o1",
        2
      ],
      [
        "c2",
        "o2"
      ],
      [
        "n1",
        "h1"
      ],
      [
        "n1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c1",
        "h4"
      ],
      [
        "o2",
        "h5"
      ]
    ],
    "group": {
      "atoms": [
        "n1",
        "h1",
        "h2"
      ],
      "label": {
        "vi": "nhóm –NH2 (amino)",
        "en": "–NH2 group (amino)"
      },
      "note": {
        "vi": "Amino acid có cả nhóm –NH2 và nhóm –COOH. Nhóm –NH2 của phân tử này nối với nhóm –COOH của phân tử kia tạo liên kết peptide.",
        "en": "An amino acid has both –NH2 and –COOH; the –NH2 of one joins the –COOH of the next to form a peptide bond."
      },
      "ring": {
        "cx": 85,
        "cy": 148,
        "rx": 202,
        "ry": 103,
        "rotate": -60
      },
      "labelAt": {
        "x": 85,
        "y": 390
      }
    }
  },
  glyAla: {
    "id": "glyAla",
    "name": {
      "vi": "Dipeptide (Gly–Ala)",
      "en": "Dipeptide (Gly–Ala)"
    },
    "formula": "C5H10N2O3",
    "condensed": "H2N–CH2–CO–NH–CH(CH3)–COOH",
    "elements": "C, H, N, O",
    "atoms": [
      {
        "id": "n1",
        "kind": "N",
        "x": -60,
        "y": 227,
        "p": [
          -2.52,
          -0.45,
          0.94
        ]
      },
      {
        "id": "c1",
        "kind": "C",
        "x": 66,
        "y": 303,
        "p": [
          -2.47,
          0.3,
          -0.34
        ]
      },
      {
        "id": "c2",
        "kind": "C",
        "x": 193,
        "y": 232,
        "p": [
          -1.07,
          0.25,
          -0.96
        ]
      },
      {
        "id": "o1",
        "kind": "O",
        "x": 196,
        "y": 84,
        "p": [
          -0.84,
          0.69,
          -2.09
        ]
      },
      {
        "id": "n2",
        "kind": "N",
        "x": 320,
        "y": 308,
        "p": [
          -0.11,
          -0.31,
          -0.15
        ]
      },
      {
        "id": "c3",
        "kind": "C",
        "x": 446,
        "y": 233,
        "p": [
          1.31,
          -0.17,
          -0.46
        ]
      },
      {
        "id": "c4",
        "kind": "C",
        "x": 531,
        "y": 91,
        "p": [
          2.07,
          -1.36,
          0.1
        ]
      },
      {
        "id": "c5",
        "kind": "C",
        "x": 573,
        "y": 308,
        "p": [
          1.9,
          1.12,
          0.1
        ]
      },
      {
        "id": "o2",
        "kind": "O",
        "x": 573,
        "y": 456,
        "p": [
          3.05,
          1.52,
          -0.06
        ]
      },
      {
        "id": "o3",
        "kind": "O",
        "x": 701,
        "y": 234,
        "p": [
          1.06,
          1.82,
          0.89
        ]
      },
      {
        "id": "h1",
        "kind": "H",
        "x": -189,
        "y": 298,
        "p": [
          -2.4,
          -1.44,
          0.72
        ]
      },
      {
        "id": "h2",
        "kind": "H",
        "x": -58,
        "y": 79,
        "p": [
          -3.47,
          -0.37,
          1.31
        ]
      },
      {
        "id": "h3",
        "kind": "H",
        "x": 138,
        "y": 431,
        "p": [
          -2.72,
          1.35,
          -0.15
        ]
      },
      {
        "id": "h4",
        "kind": "H",
        "x": -10,
        "y": 429,
        "p": [
          -3.19,
          -0.13,
          -1.04
        ]
      },
      {
        "id": "h5",
        "kind": "H",
        "x": 319,
        "y": 455,
        "p": [
          -0.39,
          -0.3,
          0.83
        ]
      },
      {
        "id": "h6",
        "kind": "H",
        "x": 364,
        "y": 118,
        "p": [
          1.42,
          -0.13,
          -1.55
        ]
      },
      {
        "id": "h7",
        "kind": "H",
        "x": 411,
        "y": 6,
        "p": [
          1.99,
          -1.41,
          1.19
        ]
      },
      {
        "id": "h8",
        "kind": "H",
        "x": 541,
        "y": -56,
        "p": [
          1.68,
          -2.3,
          -0.3
        ]
      },
      {
        "id": "h9",
        "kind": "H",
        "x": 679,
        "y": 97,
        "p": [
          3.14,
          -1.3,
          -0.14
        ]
      },
      {
        "id": "h10",
        "kind": "H",
        "x": 829,
        "y": 308,
        "p": [
          1.59,
          2.61,
          1.15
        ]
      }
    ],
    "bonds": [
      [
        "n1",
        "c1"
      ],
      [
        "c1",
        "c2"
      ],
      [
        "c2",
        "o1",
        2
      ],
      [
        "c2",
        "n2"
      ],
      [
        "n2",
        "c3"
      ],
      [
        "c3",
        "c4"
      ],
      [
        "c3",
        "c5"
      ],
      [
        "c5",
        "o2",
        2
      ],
      [
        "c5",
        "o3"
      ],
      [
        "n1",
        "h1"
      ],
      [
        "n1",
        "h2"
      ],
      [
        "c1",
        "h3"
      ],
      [
        "c1",
        "h4"
      ],
      [
        "n2",
        "h5"
      ],
      [
        "c3",
        "h6"
      ],
      [
        "c4",
        "h7"
      ],
      [
        "c4",
        "h8"
      ],
      [
        "c4",
        "h9"
      ],
      [
        "o3",
        "h10"
      ]
    ],
    "group": {
      "atoms": [
        "c2",
        "o1",
        "n2",
        "h5"
      ],
      "label": {
        "vi": "liên kết peptide –CO–NH–",
        "en": "peptide bond –CO–NH–"
      },
      "note": {
        "vi": "Hai amino acid nối với nhau qua liên kết peptide –CO–NH– (tách ra 1 phân tử H2O). Protein gồm hàng trăm, hàng nghìn amino acid nối như thế.",
        "en": "Two amino acids joined by a peptide bond –CO–NH– (giving off one H2O). A protein is hundreds or thousands of amino acids joined this way."
      },
      "ring": {
        "cx": 257,
        "cy": 270,
        "rx": 269,
        "ry": 110,
        "rotate": 68
      },
      "labelAt": {
        "x": 257,
        "y": 579
      }
    }
  },
}
