import type { Lesson } from '../../organic/types'

// KHTN 8 (Kết nối tri thức) — Bài 4. Dung dịch và nồng độ. Tiết 1: dung dịch, độ tan; tiết 2: nồng độ phần trăm, nồng độ mol.

const WATER = 'rgba(150, 200, 235, 0.25)'
const BLUE = 'rgba(60, 140, 230, 0.55)'
const crystal = { label: 'CuSO4', shape: 'granules' as const, color: '#3d7fd6', dissolves: true }

export const KHTN8_BAI04: Lesson = {
  id: '8-4',
  number: { vi: 'KHTN 8 · Bài 4', en: 'Science 8 · Lesson 4' },
  title: { vi: 'Dung dịch và nồng độ', en: 'Solutions and concentration' },
  sub: { vi: 'Đường tan, cát thì không. Bao nhiêu chất tan trong bao nhiêu dung dịch — đó là nồng độ.', en: 'Sugar dissolves, sand does not. How much solute in how much solution — that is concentration.' },
  badge: 'C%',
  molecule: 'cuso4',
  compare: ['cuso4', 'kno3', 'agcl', 'baso4'],
  compareMass: true,
  compareRows: [
    {
      label: { vi: 'Độ tan ở 20 °C (g trong 100 g nước)', en: 'Solubility at 20 °C (g per 100 g water)' },
      values: {
        cuso4: { vi: '≈ 20,7 g — tan', en: '≈ 20.7 g — soluble' },
        kno3: { vi: '≈ 31,6 g — tan', en: '≈ 31.6 g — soluble' },
        agcl: { vi: '≈ 0,0002 g — không tan', en: '≈ 0.0002 g — insoluble' },
        baso4: { vi: '≈ 0,0002 g — không tan', en: '≈ 0.0002 g — insoluble' },
      },
    },
  ],
  periods: [
    { vi: 'Dung dịch. Độ tan', en: 'Solutions. Solubility' },
    { vi: 'Nồng độ dung dịch', en: 'Concentration' },
  ],
  facts: [
    { label: { vi: 'Dung dịch', en: 'Solution' }, value: { vi: 'Hỗn hợp đồng nhất của dung môi và chất tan (nước muối: nước là dung môi, muối là chất tan)', en: 'An even mixture of a solvent and a solute (salt water: water is the solvent, salt the solute)' } },
    { label: { vi: 'Độ tan (S)', en: 'Solubility (S)' }, value: { vi: 'Số gam chất tan trong 100 g nước để tạo dung dịch bão hoà ở nhiệt độ xác định. Thường tăng khi nhiệt độ tăng (chất rắn)', en: 'Grams of solute in 100 g of water that make a saturated solution at a set temperature. Usually rises with temperature (for solids)' } },
    { label: { vi: 'Nồng độ phần trăm', en: 'Percentage concentration' }, value: { vi: 'C% = m(chất tan) : m(dung dịch) × 100%', en: 'C% = mass of solute ÷ mass of solution × 100%' } },
    { label: { vi: 'Nồng độ mol', en: 'Molar concentration' }, value: { vi: 'C_M = n(chất tan) : V(dung dịch, lít) — đơn vị mol/L (M)', en: 'C_M = moles of solute ÷ volume of solution (L) — unit mol/L (M)' } },
    { label: { vi: 'Hoà tan nhanh hơn', en: 'Dissolve faster' }, value: { vi: 'Khuấy, đun nóng, nghiền nhỏ chất rắn', en: 'Stir, warm, or crush the solid' } },
  ],

  reactions: [
    {
      id: 'dissolve',
      title: { vi: 'Hoà tan copper(II) sulfate', en: 'Dissolving copper(II) sulfate' },
      left: '',
      right: '',
      scene: { kind: 'tube', liquid: { label: 'nước', color: WATER, after: BLUE }, solid: crystal },
      start: { vi: 'Cho tinh thể CuSO4 vào nước', en: 'Drop CuSO4 crystals into water' },
      hint: { vi: 'Đâu là dung môi, đâu là chất tan? Hỗn hợp thu được có đồng nhất không?', en: 'Which is the solvent, which the solute? Is the result an even mixture?' },
      observe: { vi: 'Tinh thể tan dần, màu xanh lan ra khắp ống; cuối cùng được chất lỏng xanh lam trong suốt, đồng nhất.', en: 'The crystals slowly dissolve and the blue spreads; at the end there is a clear, even blue liquid.' },
      meaning: { vi: 'Nước là dung môi, CuSO4 là chất tan, hỗn hợp đồng nhất thu được là dung dịch CuSO4.', en: 'Water is the solvent, CuSO4 the solute, and the even mixture is a CuSO4 solution.' },
    },
    {
      id: 'soluble',
      title: { vi: 'Chất tan và chất không tan', en: 'Soluble and insoluble' },
      left: '',
      right: '',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'đường', liquid: { label: 'nước', color: WATER }, solid: { label: 'đường', shape: 'granules', color: '#f3f1ea', dissolves: true }, rate: 0, dissolve: 1 },
          { label: 'muối ăn', liquid: { label: 'nước', color: WATER }, solid: { label: 'NaCl', shape: 'granules', color: '#f7f7f5', dissolves: true }, rate: 0, dissolve: 0.8 },
          { label: 'cát', liquid: { label: 'nước', color: WATER, after: 'rgba(190, 175, 140, 0.35)' }, solid: { label: 'cát', shape: 'powder', color: '#c9b27e' }, rate: 0, dissolve: 0 },
        ],
      },
      start: { vi: 'Cho mỗi chất vào một ống nước rồi lắc', en: 'Add each one to water and shake' },
      hint: { vi: 'Chất nào biến mất, chất nào vẫn còn nguyên?', en: 'Which ones disappear, which stay?' },
      observe: { vi: 'Đường và muối tan hết tạo dung dịch trong suốt; cát không tan, lắng xuống đáy.', en: 'Sugar and salt dissolve to clear solutions; the sand does not and settles at the bottom.' },
      meaning: { vi: 'Đường, muối ăn là chất tan trong nước; cát là chất không tan. Hỗn hợp cát và nước không phải dung dịch.', en: 'Sugar and salt are soluble in water; sand is insoluble. Sand and water is not a solution.' },
    },
    {
      id: 'faster',
      title: { vi: 'Làm thế nào để chất rắn tan nhanh hơn?', en: 'How to make a solid dissolve faster' },
      left: '',
      right: '',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'nước 20 °C', liquid: { label: 'nước', color: WATER, after: BLUE }, solid: crystal, rate: 0, dissolve: 0.25 },
          { label: 'nước 60 °C', liquid: { label: 'nước', color: WATER, after: BLUE }, solid: crystal, rate: 0, dissolve: 0.65 },
          { label: '60 °C + nghiền', liquid: { label: 'nước', color: WATER, after: BLUE }, solid: { ...crystal, shape: 'powder' }, rate: 0, dissolve: 1 },
        ],
      },
      start: { vi: 'Cho CuSO4 vào ba ống cùng lúc', en: 'Add CuSO4 to the three tubes at once' },
      hint: { vi: 'Ống nào xanh đều nhanh nhất? Vì sao?', en: 'Which tube turns evenly blue first? Why?' },
      observe: { vi: 'Ống nước nóng chứa CuSO4 nghiền nhỏ tan nhanh nhất; ống nước 20 °C tan chậm nhất.', en: 'Crushed CuSO4 in hot water dissolves fastest; the 20 °C tube is slowest.' },
      meaning: { vi: 'Đun nóng, nghiền nhỏ chất rắn và khuấy trộn đều làm chất rắn hoà tan nhanh hơn.', en: 'Heating, crushing the solid and stirring all make it dissolve faster.' },
    },
    {
      id: 'concentration',
      title: { vi: 'Dung dịch loãng và đặc', en: 'Dilute and concentrated' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        title: 'Dung dịch CuSO4',
        items: [
          { label: '2%', amount: '2 g / 100 g', color: 'rgba(90, 160, 235, 0.22)', form: 'liquid' },
          { label: '5%', amount: '5 g / 100 g', color: 'rgba(70, 145, 230, 0.4)', form: 'liquid' },
          { label: '10%', amount: '10 g / 100 g', color: 'rgba(55, 125, 225, 0.6)', form: 'liquid' },
          { label: '15%', amount: '15 g / 100 g', color: 'rgba(40, 100, 210, 0.8)', form: 'liquid' },
        ],
      },
      start: { vi: 'Pha bốn dung dịch CuSO4', en: 'Make four CuSO4 solutions' },
      hint: { vi: 'Mỗi cốc có 100 g dung dịch. Cốc nào chứa nhiều chất tan nhất?', en: 'Each beaker holds 100 g of solution. Which holds the most solute?' },
      observe: { vi: 'Cốc 2% xanh nhạt nhất, cốc 15% xanh đậm nhất.', en: 'The 2% beaker is palest, the 15% beaker darkest.' },
      meaning: { vi: 'Nồng độ phần trăm cho biết số gam chất tan có trong 100 g dung dịch: C% = m(ct) : m(dd) × 100%. Nồng độ càng lớn, dung dịch càng đặc.', en: 'Percentage concentration is the grams of solute in 100 g of solution: C% = m(solute) ÷ m(solution) × 100%. The higher it is, the stronger the solution.' },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Hỗn hợp nào là dung dịch?', en: 'Which mixtures are solutions?' },
      hint: { vi: 'Dung dịch là hỗn hợp đồng nhất.', en: 'A solution is an even mixture.' },
      yes: { vi: 'Dung dịch', en: 'Solution' },
      no: { vi: 'Không phải', en: 'Not a solution' },
      items: [
        { label: { vi: 'nước muối', en: 'salt water' }, reacts: true, why: { vi: 'Muối tan đều trong nước.', en: 'The salt is spread evenly through the water.' } },
        { label: { vi: 'nước cát', en: 'sand in water' }, reacts: false, why: { vi: 'Cát không tan, lắng xuống.', en: 'Sand does not dissolve; it settles.' } },
        { label: { vi: 'nước đường', en: 'sugar water' }, reacts: true, why: { vi: 'Đồng nhất, trong suốt.', en: 'Even and clear.' } },
        { label: { vi: 'dầu ăn và nước', en: 'oil and water' }, reacts: false, why: { vi: 'Dầu nổi thành lớp riêng.', en: 'The oil floats as a separate layer.' } },
        { label: { vi: 'giấm ăn', en: 'vinegar' }, reacts: true, why: { vi: 'Dung dịch acetic acid trong nước.', en: 'A solution of acetic acid in water.' } },
        { label: { vi: 'nước phù sa', en: 'muddy river water' }, reacts: false, why: { vi: 'Hạt đất lơ lửng, để lâu lắng xuống.', en: 'Silt hangs in it and settles over time.' } },
      ],
    },
  ],

  whoTab: { vi: 'Phân loại', en: 'Sort them' },
  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Trong nước muối, chất tan là:', en: 'In salt water the solute is:' },
      options: [
        { vi: 'nước', en: 'water' },
        { vi: 'muối ăn', en: 'the salt' },
        { vi: 'cả nước và muối', en: 'both' },
        { vi: 'không có chất tan', en: 'there is none' },
      ],
      answer: 1,
      why: { vi: 'Nước là dung môi, muối là chất tan.', en: 'Water is the solvent, salt the solute.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Dung dịch là hỗn hợp đồng nhất của dung môi và chất tan.', en: 'A solution is an even mixture of a solvent and a solute.' },
      answer: true,
      why: { vi: 'Đây là định nghĩa dung dịch.', en: 'That is the definition.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Ở 20 °C, hoà tan tối đa 36 g NaCl trong 100 g nước. Độ tan của NaCl ở 20 °C là:', en: 'At 20 °C at most 36 g of NaCl dissolves in 100 g of water. Its solubility at 20 °C is:' },
      options: [
        { vi: '36%', en: '36%' },
        { vi: '36 g', en: '36 g' },
        { vi: '136 g', en: '136 g' },
        { vi: '64 g', en: '64 g' },
      ],
      answer: 1,
      why: { vi: 'Độ tan là số gam chất tan trong 100 g nước tạo dung dịch bão hoà.', en: 'Solubility is the grams of solute in 100 g of water in a saturated solution.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Cách nào KHÔNG làm muối ăn tan nhanh hơn?', en: 'Which does NOT make salt dissolve faster?' },
      options: [
        { vi: 'Khuấy đều', en: 'Stirring' },
        { vi: 'Đun nóng nước', en: 'Warming the water' },
        { vi: 'Nghiền nhỏ muối', en: 'Crushing the salt' },
        { vi: 'Làm lạnh nước', en: 'Chilling the water' },
      ],
      answer: 3,
      why: { vi: 'Nước lạnh làm muối tan chậm hơn.', en: 'Cold water makes it dissolve more slowly.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Độ tan của hầu hết chất rắn trong nước tăng khi nhiệt độ tăng.', en: 'The solubility of most solids in water rises with temperature.' },
      answer: true,
      why: { vi: 'Ví dụ KNO3: 31,6 g ở 20 °C nhưng hơn 100 g ở 60 °C.', en: 'E.g. KNO3: 31.6 g at 20 °C but over 100 g at 60 °C.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Hoà tan 10 g đường vào 40 g nước. Nồng độ phần trăm của dung dịch là:', en: '10 g of sugar in 40 g of water. The percentage concentration is:' },
      options: [
        { vi: '10%', en: '10%' },
        { vi: '20%', en: '20%' },
        { vi: '25%', en: '25%' },
        { vi: '40%', en: '40%' },
      ],
      answer: 1,
      why: { vi: 'm(dd) = 10 + 40 = 50 g; C% = 10 : 50 × 100% = 20%.', en: 'Solution mass = 10 + 40 = 50 g; C% = 10 ÷ 50 × 100% = 20%.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Khối lượng NaCl có trong 200 g dung dịch NaCl 15% là:', en: 'How much NaCl is in 200 g of 15% NaCl solution?' },
      options: [
        { vi: '15 g', en: '15 g' },
        { vi: '20 g', en: '20 g' },
        { vi: '30 g', en: '30 g' },
        { vi: '185 g', en: '185 g' },
      ],
      answer: 2,
      why: { vi: 'm(ct) = 200 × 15 : 100 = 30 g.', en: 'Solute = 200 × 15 ÷ 100 = 30 g.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Hoà tan 0,2 mol NaOH vào nước được 500 mL dung dịch. Nồng độ mol là:', en: '0.2 mol of NaOH made up to 500 mL. The molar concentration is:' },
      options: [
        { vi: '0,1 M', en: '0.1 M' },
        { vi: '0,4 M', en: '0.4 M' },
        { vi: '0,04 M', en: '0.04 M' },
        { vi: '100 M', en: '100 M' },
      ],
      answer: 1,
      why: { vi: 'C_M = 0,2 : 0,5 = 0,4 M (đổi 500 mL = 0,5 L).', en: 'C_M = 0.2 ÷ 0.5 = 0.4 M (500 mL = 0.5 L).' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Số mol chất tan có trong 2 L dung dịch HCl 0,5 M là 1 mol.', en: '2 L of 0.5 M HCl contains 1 mol of HCl.' },
      answer: true,
      why: { vi: 'n = C_M × V = 0,5 × 2 = 1 mol.', en: 'n = C_M × V = 0.5 × 2 = 1 mol.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Muốn pha 100 g dung dịch muối 5% cần:', en: 'To make 100 g of 5% salt solution you need:' },
      options: [
        { vi: '5 g muối + 100 g nước', en: '5 g salt + 100 g water' },
        { vi: '5 g muối + 95 g nước', en: '5 g salt + 95 g water' },
        { vi: '10 g muối + 90 g nước', en: '10 g salt + 90 g water' },
        { vi: '95 g muối + 5 g nước', en: '95 g salt + 5 g water' },
      ],
      answer: 1,
      why: { vi: 'm(muối) = 5 g; m(nước) = 100 − 5 = 95 g.', en: 'Salt = 5 g; water = 100 − 5 = 95 g.' },
    },
  ],
}
