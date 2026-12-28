import type { Lesson } from '../types'

// KHTN 9 (Kết nối tri thức) — Bài 24. Alkene, 2 tiết.

export const BAI_24: Lesson = {
  id: '24',
  number: { vi: 'Bài 24', en: 'Lesson 24' },
  title: { vi: 'Alkene', en: 'Alkenes' },
  sub: { vi: 'Liên kết đôi C=C: từ ethylene đến túi nhựa PE!', en: 'The C=C double bond: from ethylene to PE bags!' },
  badge: 'C2H4',
  molecule: 'ethylene',
  compare: ['ethane', 'ethylene', 'propylene'],
  periods: [
    { vi: 'Khái niệm alkene, cấu tạo và tính chất vật lí của ethylene', en: 'Alkenes; ethylene’s structure and physical properties' },
    { vi: 'Tính chất hoá học và ứng dụng của ethylene', en: 'Ethylene’s reactions and uses' },
  ],
  facts: [
    { label: { vi: 'Alkene', en: 'Alkene' }, value: { vi: 'Hydrocarbon mạch hở, có một liên kết đôi C=C', en: 'Open-chain hydrocarbon with one C=C double bond' } },
    { label: { vi: 'Công thức chung', en: 'General formula' }, value: { vi: 'CnH2n (n ≥ 2)', en: 'CnH2n (n ≥ 2)' } },
    { label: { vi: 'Ethylene', en: 'Ethylene' }, value: { vi: 'C2H4, CH2=CH2, khối lượng phân tử 28 amu', en: 'C2H4, CH2=CH2, molar mass 28 g/mol' } },
    { label: { vi: 'Trạng thái, màu', en: 'State, colour' }, value: { vi: 'Chất khí, không màu', en: 'Colourless gas' } },
    { label: { vi: 'Tính tan', en: 'Solubility' }, value: { vi: 'Hầu như không tan trong nước, tan ít trong ethylic alcohol', en: 'Hardly dissolves in water, a little in ethanol' } },
    { label: { vi: 'Liên kết đôi', en: 'Double bond' }, value: { vi: 'Có một liên kết kém bền, dễ đứt khi phản ứng', en: 'One of its two bonds is weak and breaks easily' } },
    { label: { vi: 'Ứng dụng', en: 'Uses' }, value: { vi: 'Làm quả mau chín; sản xuất PE, PVC, ethylic alcohol, acetic acid', en: 'Ripens fruit; makes PE, PVC, ethanol, acetic acid' } },
  ],

  reactions: [
    {
      id: 'burn',
      title: { vi: 'Ethylene cháy', en: 'Ethylene burns' },
      left: 'C2H4 + 3O2',
      right: '2CO2 + 2H2O',
      cond: { vi: 't°', en: 't°' },
      scene: { kind: 'burn', vessel: 'burner', fuel: 'C2H4', products: ['CO2', 'H2O'] },
      start: { vi: 'Mở khí ethylene và châm lửa', en: 'Turn on the ethylene and light it' },
      hint: { vi: 'Ethylene cũng là hydrocarbon. Đốt cháy sẽ tạo ra chất gì?', en: 'Ethylene is a hydrocarbon too. What will burning it give?' },
      observe: { vi: 'Ethylene cháy, toả nhiều nhiệt.', en: 'Ethylene burns and gives off lots of heat.' },
      meaning: { vi: 'Giống alkane, sản phẩm là khí CO2 và hơi nước.', en: 'Like alkanes, it gives CO2 and water vapour.' },
    },
    {
      id: 'bromine',
      title: { vi: 'Làm mất màu nước bromine', en: 'Decolourising bromine water' },
      left: 'CH2=CH2 + Br2',
      right: 'CH2Br–CH2Br',
      scene: {
        kind: 'tube',
        liquid: { label: 'nước bromine', color: 'rgba(232, 140, 40, 0.72)', after: 'rgba(238, 240, 232, 0.22)' },
        bubbles: true,
      },
      start: { vi: 'Dẫn khí ethylene vào', en: 'Bubble ethylene through it' },
      hint: { vi: 'Ở Bài 23, methane không làm đổi màu nước bromine. Ethylene có liên kết đôi — điều gì sẽ xảy ra?', en: 'In Lesson 23 methane left bromine water orange. Ethylene has a double bond — what happens now?' },
      observe: { vi: 'Màu da cam của nước bromine nhạt dần rồi mất màu.', en: 'The orange colour fades until the liquid is colourless.' },
      meaning: {
        vi: 'Một liên kết kém bền trong liên kết đôi bị đứt, Br2 cộng vào hai nguyên tử C: phản ứng cộng. Dùng nước bromine để nhận biết ethylene với methane.',
        en: 'The weak bond of the double bond breaks and Br2 adds across the two C atoms: an addition reaction. Bromine water tells ethylene from methane.',
      },
    },
    {
      id: 'polymer',
      title: { vi: 'Trùng hợp tạo nhựa PE', en: 'Polymerising into PE plastic' },
      left: 'nCH2=CH2',
      right: '(–CH2–CH2–)n',
      cond: { vi: 't°, p, xúc tác', en: 't°, pressure, catalyst' },
      scene: { kind: 'chain', mode: 'join', unit: 'CH2=CH2', chain: 'PE (–CH2–CH2–)n', color: '#9fd6e8', shape: 'pair' },
      start: { vi: 'Nối các phân tử ethylene', en: 'Join the ethylene molecules' },
      hint: { vi: 'Nếu mỗi liên kết đôi mở ra một liên kết, các phân tử ethylene có thể làm gì với nhau?', en: 'If each double bond opens one of its bonds, what can the ethylene molecules do?' },
      observe: { vi: 'Rất nhiều phân tử ethylene nối tiếp nhau thành một mạch rất dài.', en: 'Many ethylene molecules join one after another into a very long chain.' },
      meaning: {
        vi: 'Phản ứng trùng hợp tạo polyethylene (nhựa PE): chất rắn, không tan trong nước, không độc, dùng làm túi, màng bọc. Nhựa PE rất khó phân huỷ → cần hạn chế thải ra môi trường.',
        en: 'Polymerisation gives polyethylene (PE): a solid that does not dissolve and is not toxic, used for bags and cling film. PE barely breaks down → keep it out of the environment.',
      },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Chất nào làm mất màu nước bromine?', en: 'Which of these decolourise bromine water?' },
      items: [
        { label: 'CH4', reacts: false, why: { vi: 'Chỉ có liên kết đơn.', en: 'Single bonds only.' } },
        { label: 'CH2=CH2', reacts: true, left: 'CH2=CH2 + Br2', right: 'CH2Br–CH2Br', why: { vi: 'Có liên kết đôi C=C.', en: 'Has a C=C double bond.' } },
        { label: 'CH3–CH3', reacts: false, why: { vi: 'Chỉ có liên kết đơn.', en: 'Single bonds only.' } },
        { label: 'CH2=CH–CH3', name: { vi: 'propylene', en: 'propylene' }, reacts: true, left: 'CH2=CH–CH3 + Br2', right: 'CH2Br–CHBr–CH3', why: { vi: 'Alkene: có C=C.', en: 'An alkene: has C=C.' } },
        { label: 'C3H8', reacts: false, why: { vi: 'Alkane.', en: 'An alkane.' } },
        { label: 'CH3–CH=CH–CH3', name: { vi: 'butene', en: 'butene' }, reacts: true, left: 'CH3–CH=CH–CH3 + Br2', right: 'CH3–CHBr–CHBr–CH3', why: { vi: 'Alkene: có C=C.', en: 'An alkene: has C=C.' } },
      ],
    },
  ],

  quiz: [
    // ---- Tiết 1
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Alkene là những hydrocarbon mạch hở, trong phân tử có:', en: 'Alkenes are open-chain hydrocarbons whose molecules have:' },
      options: [
        { vi: 'Chỉ liên kết đơn', en: 'Only single bonds' },
        { vi: 'Một liên kết đôi C=C', en: 'One C=C double bond' },
        { vi: 'Một liên kết ba', en: 'One triple bond' },
        { vi: 'Nhóm –OH', en: 'An –OH group' },
      ],
      answer: 1,
      why: { vi: 'Ví dụ CH2=CH2, CH2=CH–CH3.', en: 'E.g. CH2=CH2, CH2=CH–CH3.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Công thức chung của alkene là:', en: 'The general formula of alkenes is:' },
      options: [{ vi: 'CnH2n+2', en: 'CnH2n+2' }, { vi: 'CnH2n', en: 'CnH2n' }, { vi: 'CnH2n−2', en: 'CnH2n−2' }, { vi: 'CnHn', en: 'CnHn' }],
      answer: 1,
      why: { vi: 'C2H4, C3H6, C4H8… (n ≥ 2).', en: 'C2H4, C3H6, C4H8… (n ≥ 2).' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Chất nào là alkene?', en: 'Which is an alkene?' },
      options: [{ vi: 'C2H6', en: 'C2H6' }, { vi: 'C3H6', en: 'C3H6' }, { vi: 'C3H8', en: 'C3H8' }, { vi: 'CH4', en: 'CH4' }],
      answer: 1,
      why: { vi: 'C3H6 = CnH2n với n = 3 (propylene).', en: 'C3H6 = CnH2n with n = 3 (propylene).' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Ethylene là chất khí không màu, tan rất tốt trong nước.', en: 'Ethylene is a colourless gas that dissolves very well in water.' },
      answer: false,
      why: { vi: 'Ethylene hầu như không tan trong nước.', en: 'Ethylene hardly dissolves in water.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Trong liên kết đôi C=C có một liên kết kém bền, dễ bị đứt khi tham gia phản ứng.', en: 'One of the two bonds in C=C is weak and breaks easily in reactions.' },
      answer: true,
      why: { vi: 'Đó là lí do ethylene có phản ứng cộng và trùng hợp.', en: 'That is why ethylene does addition and polymerisation.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Ethylene được dùng để kích thích quả mau chín.', en: 'Ethylene is used to make fruit ripen faster.' },
      answer: true,
      why: { vi: 'Đúng — một ứng dụng của ethylene.', en: 'Right — one of its uses.' },
    },
    // ---- Tiết 2
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Thuốc thử dùng để phân biệt khí ethylene với khí methane là:', en: 'Which reagent tells ethylene from methane?' },
      options: [{ vi: 'Nước vôi trong', en: 'Limewater' }, { vi: 'Nước bromine', en: 'Bromine water' }, { vi: 'Quỳ tím', en: 'Litmus' }, { vi: 'Nước cất', en: 'Distilled water' }],
      answer: 1,
      why: { vi: 'Ethylene làm mất màu nước bromine, methane thì không.', en: 'Ethylene decolourises bromine water; methane does not.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Phản ứng của ethylene với nước bromine thuộc loại:', en: 'Ethylene + bromine water is:' },
      options: [{ vi: 'Phản ứng thế', en: 'Substitution' }, { vi: 'Phản ứng cộng', en: 'Addition' }, { vi: 'Phản ứng phân huỷ', en: 'Decomposition' }, { vi: 'Phản ứng trao đổi', en: 'Double displacement' }],
      answer: 1,
      why: { vi: 'Br2 cộng vào liên kết đôi: CH2=CH2 + Br2 → CH2Br–CH2Br.', en: 'Br2 adds across the double bond: CH2=CH2 + Br2 → CH2Br–CH2Br.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: '0,1 mol ethylene làm mất màu tối đa bao nhiêu gam Br2?', en: '0.1 mol of ethylene decolourises at most how many grams of Br2?' },
      options: [{ vi: '8 g', en: '8 g' }, { vi: '16 g', en: '16 g' }, { vi: '32 g', en: '32 g' }, { vi: '1,6 g', en: '1.6 g' }],
      answer: 1,
      why: { vi: 'Tỉ lệ 1 : 1 → n(Br2) = 0,1 mol → m = 0,1 × 160 = 16 g.', en: 'Ratio 1 : 1 → n(Br2) = 0.1 mol → m = 0.1 × 160 = 16 g.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Sản phẩm trùng hợp ethylene là:', en: 'Polymerising ethylene gives:' },
      options: [{ vi: 'PVC', en: 'PVC' }, { vi: 'PE (polyethylene)', en: 'PE (polyethylene)' }, { vi: 'Cao su', en: 'Rubber' }, { vi: 'Tinh bột', en: 'Starch' }],
      answer: 1,
      why: { vi: 'nCH2=CH2 → (–CH2–CH2–)n.', en: 'nCH2=CH2 → (–CH2–CH2–)n.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Propylene (CH2=CH–CH3) cũng làm mất màu nước bromine.', en: 'Propylene (CH2=CH–CH3) also decolourises bromine water.' },
      answer: true,
      why: { vi: 'Nó có liên kết đôi giống ethylene.', en: 'It has a double bond like ethylene.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Nhựa PE bị phân huỷ sinh học rất nhanh nên không gây ô nhiễm.', en: 'PE plastic biodegrades quickly, so it does not pollute.' },
      answer: false,
      why: { vi: 'PE rất khó phân huỷ, có thể tồn tại hàng trăm năm.', en: 'PE barely breaks down and can last hundreds of years.' },
    },
  ],
}
