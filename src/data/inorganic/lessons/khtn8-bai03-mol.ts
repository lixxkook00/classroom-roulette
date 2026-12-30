import type { Lesson } from '../../organic/types'

// KHTN 8 (Kết nối tri thức) — Bài 3. Mol và tỉ khối chất khí. Tiết 1: mol, khối lượng mol; tiết 2: thể tích mol chất khí;
// tiết 3: tỉ khối của chất khí.

const ratio = (vi: string, en: string) => ({ vi, en })

export const KHTN8_BAI03: Lesson = {
  id: '8-3',
  number: { vi: 'KHTN 8 · Bài 3', en: 'Science 8 · Lesson 3' },
  title: { vi: 'Mol và tỉ khối chất khí', en: 'The mole and gas density' },
  sub: { vi: '1 mol chất nào cũng có 6,022 × 10²³ hạt. Khí nhẹ hơn không khí bay lên, khí nặng hơn chìm xuống.', en: 'One mole of anything has 6.022 × 10²³ particles. Gases lighter than air rise, heavier ones sink.' },
  badge: 'CO2',
  molecule: 'co2',
  compare: ['h2', 'n2', 'o2', 'co2'],
  compareMass: true,
  compareRows: [
    {
      label: { vi: 'Tỉ khối so với không khí (d = M : 29)', en: 'Density relative to air (d = M ÷ 29)' },
      values: {
        h2: ratio('≈ 0,07 → nhẹ hơn', '≈ 0.07 → lighter'),
        n2: ratio('≈ 0,97 → nhẹ hơn', '≈ 0.97 → lighter'),
        o2: ratio('≈ 1,10 → nặng hơn', '≈ 1.10 → heavier'),
        co2: ratio('≈ 1,52 → nặng hơn', '≈ 1.52 → heavier'),
      },
    },
  ],
  periods: [
    { vi: 'Mol. Khối lượng mol', en: 'The mole. Molar mass' },
    { vi: 'Thể tích mol của chất khí', en: 'Molar volume of gases' },
    { vi: 'Tỉ khối của chất khí', en: 'Relative density of gases' },
  ],
  facts: [
    { label: { vi: 'Mol', en: 'Mole' }, value: { vi: 'Lượng chất chứa 6,022 × 10²³ nguyên tử hoặc phân tử (số Avogadro N_A)', en: 'The amount of substance with 6.022 × 10²³ atoms or molecules (the Avogadro number N_A)' } },
    { label: { vi: 'Khối lượng mol', en: 'Molar mass' }, value: { vi: 'M (g/mol) = khối lượng của N_A hạt, có trị số bằng khối lượng phân tử (amu). n = m : M', en: 'M (g/mol) = mass of N_A particles, the same number as the molecular mass (amu). n = m ÷ M' } },
    { label: { vi: 'Thể tích mol khí', en: 'Molar volume' }, value: { vi: 'Ở 25 °C, 1 bar, 1 mol khí bất kì chiếm 24,79 L. V = n × 24,79', en: 'At 25 °C and 1 bar, 1 mol of any gas fills 24.79 L. V = n × 24.79' } },
    { label: { vi: 'Tỉ khối', en: 'Relative density' }, value: { vi: 'd(A/B) = M_A : M_B; so với không khí: d(A/kk) = M_A : 29', en: 'd(A/B) = M_A ÷ M_B; against air: d(A/air) = M_A ÷ 29' } },
    { label: { vi: 'Ứng dụng', en: 'In practice' }, value: { vi: 'Khí nặng hơn không khí (CO2) thu bằng cách đặt ngửa bình; khí nhẹ hơn (H2) đặt úp bình', en: 'Heavier-than-air gases (CO2) are collected in an upright jar; lighter ones (H2) in an upside-down jar' } },
  ],

  reactions: [
    {
      id: 'mole',
      title: { vi: '1 mol của các chất khác nhau', en: 'One mole of different substances' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        items: [
          { label: 'Fe', amount: '56 g', color: '#8c949a', form: 'chunk' },
          { label: 'Cu', amount: '64 g', color: '#c87a3a', form: 'chunk' },
          { label: 'NaCl', amount: '58,5 g', color: '#f5f5f2', form: 'crystal' },
          { label: 'H2O', amount: '18 g', color: 'rgba(150, 200, 235, 0.45)', form: 'liquid' },
          { label: 'đường', amount: '342 g', color: '#f1ede2', form: 'powder' },
        ],
      },
      start: { vi: 'Cân 1 mol mỗi chất', en: 'Weigh out one mole of each' },
      hint: { vi: 'Số hạt trong mỗi mẫu như nhau. Vì sao khối lượng lại khác nhau?', en: 'Each sample has the same number of particles. Why are the masses different?' },
      observe: { vi: 'Mỗi mẫu đều chứa 6,022 × 10²³ hạt nhưng khối lượng khác nhau: 56 g Fe, 64 g Cu, 58,5 g NaCl, 18 g nước, 342 g đường.', en: 'Each sample holds 6.022 × 10²³ particles but the masses differ: 56 g Fe, 64 g Cu, 58.5 g NaCl, 18 g water, 342 g sugar.' },
      meaning: { vi: 'Khối lượng mol M bằng khối lượng phân tử (hoặc nguyên tử) tính theo gam. Hạt càng nặng thì 1 mol càng nặng.', en: 'Molar mass M equals the molecular (or atomic) mass in grams. Heavier particles make a heavier mole.' },
    },
    {
      id: 'volume',
      title: { vi: 'Thể tích của 1 mol chất khí', en: 'The volume of one mole of gas' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        title: '1 mol khí · 25 °C, 1 bar',
        items: [
          { label: 'H2', amount: '2 g · 24,79 L', color: 'rgba(200, 225, 255, 0.5)', form: 'gas' },
          { label: 'N2', amount: '28 g · 24,79 L', color: 'rgba(200, 235, 210, 0.5)', form: 'gas' },
          { label: 'O2', amount: '32 g · 24,79 L', color: 'rgba(160, 200, 255, 0.5)', form: 'gas' },
          { label: 'CO2', amount: '44 g · 24,79 L', color: 'rgba(220, 220, 220, 0.5)', form: 'gas' },
        ],
      },
      start: { vi: 'Lấy 1 mol mỗi khí', en: 'Take one mole of each gas' },
      hint: { vi: 'Khối lượng khác nhau. Thể tích thì sao?', en: 'The masses differ. What about the volumes?' },
      observe: { vi: 'Bốn túi khí có khối lượng khác nhau nhưng to bằng nhau: mỗi túi 24,79 L.', en: 'The four bags have different masses but the same size: 24.79 L each.' },
      meaning: { vi: 'Ở cùng nhiệt độ và áp suất, 1 mol chất khí bất kì chiếm cùng một thể tích — 24,79 L ở 25 °C, 1 bar.', en: 'At the same temperature and pressure, one mole of any gas fills the same volume — 24.79 L at 25 °C and 1 bar.' },
    },
    {
      id: 'balloons',
      title: { vi: 'Bóng bay chứa các khí khác nhau', en: 'Balloons filled with different gases' },
      left: '',
      right: '',
      scene: {
        kind: 'balloons',
        gases: [
          { label: 'H2', M: 2, color: '#ff8f7a' },
          { label: 'He', M: 4, color: '#ffd166' },
          { label: 'N2', M: 28, color: '#7fd1ae' },
          { label: 'O2', M: 32, color: '#7fb3ff' },
          { label: 'CO2', M: 44, color: '#c9a7ff' },
        ],
      },
      start: { vi: 'Thả các quả bóng', en: 'Let go of the balloons' },
      hint: { vi: 'Không khí có M ≈ 29. Quả nào bay lên, quả nào rơi xuống?', en: 'Air has M ≈ 29. Which balloons rise, which fall?' },
      observe: { vi: 'Bóng H2, He bay vút lên; bóng N2 (M = 28) bay lên rất chậm; bóng O2, CO2 rơi xuống, CO2 rơi nhanh nhất.', en: 'The H2 and He balloons shoot up; N2 (M = 28) drifts up very slowly; O2 and CO2 fall, CO2 fastest.' },
      meaning: { vi: 'Khí có tỉ khối so với không khí d = M : 29 nhỏ hơn 1 thì nhẹ hơn không khí; lớn hơn 1 thì nặng hơn không khí.', en: 'A gas with d = M ÷ 29 below 1 is lighter than air; above 1 it is heavier.' },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Khí nào nhẹ hơn không khí (M < 29)?', en: 'Which gases are lighter than air (M < 29)?' },
      hint: { vi: 'Tính M rồi so sánh với 29.', en: 'Work out M and compare it with 29.' },
      yes: { vi: 'Nhẹ hơn', en: 'Lighter' },
      no: { vi: 'Nặng hơn', en: 'Heavier' },
      items: [
        { label: 'H2', reacts: true, why: { vi: 'M = 2.', en: 'M = 2.' } },
        { label: 'CO2', reacts: false, why: { vi: 'M = 44.', en: 'M = 44.' } },
        { label: 'CH4', reacts: true, why: { vi: 'M = 16.', en: 'M = 16.' } },
        { label: 'Cl2', reacts: false, why: { vi: 'M = 71.', en: 'M = 71.' } },
        { label: 'NH3', reacts: true, why: { vi: 'M = 17.', en: 'M = 17.' } },
        { label: 'SO2', reacts: false, why: { vi: 'M = 64.', en: 'M = 64.' } },
        { label: 'O2', reacts: false, why: { vi: 'M = 32, nặng hơn không khí một chút.', en: 'M = 32, a little heavier than air.' } },
      ],
    },
  ],

  whoTab: { vi: 'Phân loại', en: 'Sort them' },
  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: '1 mol nguyên tử Fe chứa bao nhiêu nguyên tử?', en: 'How many atoms are in 1 mol of Fe?' },
      options: [
        { vi: '6,022 × 10²³', en: '6.022 × 10²³' },
        { vi: '56', en: '56' },
        { vi: '6,022 × 10²²', en: '6.022 × 10²²' },
        { vi: '24,79', en: '24.79' },
      ],
      answer: 0,
      why: { vi: '1 mol chất nào cũng chứa N_A = 6,022 × 10²³ hạt.', en: 'One mole of anything holds N_A = 6.022 × 10²³ particles.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Khối lượng mol của H2SO4 là:', en: 'The molar mass of H2SO4 is:' },
      options: [
        { vi: '49 g/mol', en: '49 g/mol' },
        { vi: '96 g/mol', en: '96 g/mol' },
        { vi: '98 g/mol', en: '98 g/mol' },
        { vi: '100 g/mol', en: '100 g/mol' },
      ],
      answer: 2,
      why: { vi: 'M = 2 × 1 + 32 + 4 × 16 = 98 g/mol.', en: 'M = 2 × 1 + 32 + 4 × 16 = 98 g/mol.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Số mol có trong 11,2 g Fe là:', en: 'How many moles are in 11.2 g of Fe?' },
      options: [
        { vi: '0,1 mol', en: '0.1 mol' },
        { vi: '0,2 mol', en: '0.2 mol' },
        { vi: '0,5 mol', en: '0.5 mol' },
        { vi: '2 mol', en: '2 mol' },
      ],
      answer: 1,
      why: { vi: 'n = m : M = 11,2 : 56 = 0,2 mol.', en: 'n = m ÷ M = 11.2 ÷ 56 = 0.2 mol.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Khối lượng của 0,5 mol CO2 là 22 g.', en: '0.5 mol of CO2 has a mass of 22 g.' },
      answer: true,
      why: { vi: 'm = n × M = 0,5 × 44 = 22 g.', en: 'm = n × M = 0.5 × 44 = 22 g.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Ở 25 °C, 1 bar, thể tích của 0,5 mol khí O2 là:', en: 'At 25 °C and 1 bar, 0.5 mol of O2 fills:' },
      options: [
        { vi: '11,2 L', en: '11.2 L' },
        { vi: '12,395 L', en: '12.395 L' },
        { vi: '24,79 L', en: '24.79 L' },
        { vi: '16 L', en: '16 L' },
      ],
      answer: 1,
      why: { vi: 'V = n × 24,79 = 0,5 × 24,79 = 12,395 L.', en: 'V = n × 24.79 = 0.5 × 24.79 = 12.395 L.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Ở cùng điều kiện, 1 mol H2 và 1 mol CO2 có thể tích bằng nhau.', en: 'Under the same conditions 1 mol of H2 and 1 mol of CO2 fill the same volume.' },
      answer: true,
      why: { vi: 'Thể tích mol khí không phụ thuộc vào bản chất chất khí.', en: 'Molar volume does not depend on which gas it is.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Ở 25 °C, 1 bar, 49,58 L khí N2 có số mol là:', en: 'At 25 °C and 1 bar, 49.58 L of N2 is:' },
      options: [
        { vi: '1 mol', en: '1 mol' },
        { vi: '2 mol', en: '2 mol' },
        { vi: '0,5 mol', en: '0.5 mol' },
        { vi: '28 mol', en: '28 mol' },
      ],
      answer: 1,
      why: { vi: 'n = V : 24,79 = 49,58 : 24,79 = 2 mol.', en: 'n = V ÷ 24.79 = 49.58 ÷ 24.79 = 2 mol.' },
    },
    {
      kind: 'mcq',
      period: 3,
      text: { vi: 'Tỉ khối của khí CO2 so với khí H2 là:', en: 'The density of CO2 relative to H2 is:' },
      options: [
        { vi: '11', en: '11' },
        { vi: '22', en: '22' },
        { vi: '44', en: '44' },
        { vi: '1,52', en: '1.52' },
      ],
      answer: 1,
      why: { vi: 'd = 44 : 2 = 22.', en: 'd = 44 ÷ 2 = 22.' },
    },
    {
      kind: 'mcq',
      period: 3,
      text: { vi: 'Khí nào nặng hơn không khí?', en: 'Which gas is heavier than air?' },
      options: [
        { vi: 'H2', en: 'H2' },
        { vi: 'CH4', en: 'CH4' },
        { vi: 'NH3', en: 'NH3' },
        { vi: 'SO2', en: 'SO2' },
      ],
      answer: 3,
      why: { vi: 'M(SO2) = 64 > 29.', en: 'M(SO2) = 64 > 29.' },
    },
    {
      kind: 'tf',
      period: 3,
      text: { vi: 'Để thu khí CO2 vào bình, ta đặt úp ngược bình.', en: 'To collect CO2 in a jar, hold the jar upside down.' },
      answer: false,
      why: { vi: 'CO2 nặng hơn không khí (d ≈ 1,52) nên phải đặt ngửa bình.', en: 'CO2 is heavier than air (d ≈ 1.52), so the jar must stand upright.' },
    },
    {
      kind: 'mcq',
      period: 3,
      text: { vi: 'Khí X có tỉ khối so với O2 bằng 2. Khối lượng mol của X là:', en: 'Gas X has a density of 2 relative to O2. Its molar mass is:' },
      options: [
        { vi: '16 g/mol', en: '16 g/mol' },
        { vi: '32 g/mol', en: '32 g/mol' },
        { vi: '64 g/mol', en: '64 g/mol' },
        { vi: '58 g/mol', en: '58 g/mol' },
      ],
      answer: 2,
      why: { vi: 'M_X = 2 × 32 = 64 g/mol (có thể là SO2).', en: 'M_X = 2 × 32 = 64 g/mol (it could be SO2).' },
    },
  ],
}
