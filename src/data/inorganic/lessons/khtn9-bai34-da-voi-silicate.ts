import type { Lesson } from '../../organic/types'

// KHTN 9 (Kết nối tri thức) — Bài 34. Khai thác đá vôi. Công nghiệp silicate.
// Tiết 1: đá vôi và ứng dụng; tiết 2: công nghiệp silicate (gốm sứ, thuỷ tinh, xi măng).

const LIMEWATER = 'rgba(235, 240, 235, 0.3)'

export const KHTN9_BAI34: Lesson = {
  id: '9-34',
  number: { vi: 'KHTN 9 · Bài 34', en: 'Science 9 · Lesson 34' },
  title: { vi: 'Khai thác đá vôi. Công nghiệp silicate', en: 'Limestone. The silicate industry' },
  sub: { vi: 'Từ đá vôi ra vôi sống, vôi tôi, xi măng. Từ cát, đất sét ra gạch, gốm sứ, thuỷ tinh.', en: 'Limestone gives quicklime, slaked lime and cement. Sand and clay give bricks, pottery and glass.' },
  badge: 'CaCO3',
  molecule: 'caco3',
  compare: ['caco3', 'cao', 'caoh2', 'sio2'],
  compareRows: [
    {
      label: { vi: 'Tên thường gọi', en: 'Common name' },
      values: {
        caco3: { vi: 'đá vôi', en: 'limestone' },
        cao: { vi: 'vôi sống', en: 'quicklime' },
        caoh2: { vi: 'vôi tôi, nước vôi', en: 'slaked lime, limewater' },
        sio2: { vi: 'cát, thạch anh', en: 'sand, quartz' },
      },
    },
    {
      label: { vi: 'Ứng dụng', en: 'Uses' },
      values: {
        caco3: { vi: 'sản xuất vôi, xi măng, đá xây dựng', en: 'lime, cement, building stone' },
        cao: { vi: 'khử chua đất, xử lí nước thải, hút ẩm', en: 'sweetening soil, treating waste water, drying' },
        caoh2: { vi: 'vữa xây, quét tường, khử chua', en: 'mortar, whitewash, soil' },
        sio2: { vi: 'thuỷ tinh, gốm, xi măng', en: 'glass, ceramics, cement' },
      },
    },
  ],
  periods: [
    { vi: 'Đá vôi và ứng dụng', en: 'Limestone and its uses' },
    { vi: 'Công nghiệp silicate', en: 'The silicate industry' },
  ],
  facts: [
    { label: { vi: 'Đá vôi', en: 'Limestone' }, value: { vi: 'Thành phần chính CaCO3; Việt Nam có nhiều núi đá vôi (Hà Nam, Ninh Bình, Thanh Hoá, Quảng Ninh…)', en: 'Mainly CaCO3; Viet Nam has many limestone mountains (Hà Nam, Ninh Bình, Thanh Hoá, Quảng Ninh…)' } },
    { label: { vi: 'Nung vôi', en: 'Lime kiln' }, value: { vi: 'CaCO3 → CaO + CO2 (khoảng 900 °C) — phản ứng thu nhiệt', en: 'CaCO3 → CaO + CO2 (about 900 °C) — endothermic' } },
    { label: { vi: 'Tôi vôi', en: 'Slaking' }, value: { vi: 'CaO + H2O → Ca(OH)2 — toả nhiều nhiệt. Vữa vôi đông cứng nhờ hấp thụ CO2 tạo lại CaCO3', en: 'CaO + H2O → Ca(OH)2 — gives out a lot of heat. Lime mortar hardens by taking in CO2 and turning back into CaCO3' } },
    { label: { vi: 'Công nghiệp silicate', en: 'Silicate industry' }, value: { vi: 'Sản xuất gốm sứ (đất sét, thạch anh, fenspat), thuỷ tinh (cát, soda, đá vôi), xi măng (đá vôi, đất sét)', en: 'Makes pottery (clay, quartz, feldspar), glass (sand, soda ash, limestone) and cement (limestone, clay)' } },
    { label: { vi: 'Môi trường', en: 'Environment' }, value: { vi: 'Khai thác, nung đá vôi phát thải CO2 và bụi — cần quy hoạch, xử lí khí thải, trồng cây phục hồi', en: 'Quarrying and burning limestone release CO2 and dust — plan the sites, treat the fumes, replant' } },
  ],

  reactions: [
    {
      id: 'kiln',
      title: { vi: 'Nung đá vôi', en: 'Heating limestone' },
      left: 'CaCO3',
      right: 'CaO + CO2',
      cond: { vi: 't°', en: 'heat' },
      scene: { kind: 'tube', solid: { label: 'CaCO3', shape: 'chunk', color: '#e2ded2', after: '#fbfbf6' }, heat: true, pipe: { label: 'nước vôi\ntrong', color: LIMEWATER, after: 'rgba(240, 240, 235, 0.85)' } },
      start: { vi: 'Nung mạnh đá vôi', en: 'Heat the limestone strongly' },
      hint: { vi: 'Đá vôi bị phân huỷ thành vôi sống và khí gì?', en: 'Limestone breaks down into quicklime and which gas?' },
      observe: { vi: 'Khí thoát ra làm nước vôi trong vẩn đục; cục đá vôi trở nên trắng, xốp.', en: 'The gas turns limewater milky; the lump turns white and crumbly.' },
      meaning: { vi: 'Nung đá vôi thu được vôi sống CaO và khí CO2. Lò nung vôi phải cung cấp nhiệt liên tục.', en: 'Heating limestone gives quicklime CaO and CO2. A lime kiln needs heat all the time.' },
    },
    {
      id: 'slake',
      title: { vi: 'Tôi vôi', en: 'Slaking lime' },
      left: 'CaO + H2O',
      right: 'Ca(OH)2',
      scene: { kind: 'tube', liquid: { label: 'nước', color: 'rgba(150, 200, 235, 0.25)', after: 'rgba(240, 240, 235, 0.7)' }, solid: { label: 'CaO', shape: 'chunk', color: '#f6f5ef', dissolves: true }, thermo: [25, 80] },
      start: { vi: 'Thả vôi sống vào nước', en: 'Drop quicklime into water' },
      hint: { vi: 'Ở các hố tôi vôi, nước nóng đến mức nào?', en: 'How hot does a lime-slaking pit get?' },
      observe: { vi: 'Vôi sống tan rã thành chất trắng đục, nhiệt độ tăng vọt.', en: 'The quicklime falls apart into a milky mixture and the temperature soars.' },
      meaning: { vi: 'CaO + H2O → Ca(OH)2 toả rất nhiều nhiệt. Tránh để vôi sống tiếp xúc với da, mắt.', en: 'CaO + H2O → Ca(OH)2 gives out a lot of heat. Keep quicklime away from skin and eyes.' },
    },
    {
      id: 'mortar',
      title: { vi: 'Vì sao vữa vôi đông cứng?', en: 'Why lime mortar hardens' },
      left: 'Ca(OH)2 + CO2',
      right: 'CaCO3 + H2O',
      scene: { kind: 'tube', liquid: { label: 'nước vôi trong', color: LIMEWATER, after: 'rgba(240, 240, 235, 0.8)' }, bubbles: true, precipitate: '#f4f4f0' },
      start: { vi: 'Thổi khí CO2 vào nước vôi trong', en: 'Bubble CO2 into limewater' },
      hint: { vi: 'Không khí có CO2. Vữa vôi để ngoài không khí sẽ biến thành chất gì?', en: 'Air contains CO2. What does lime mortar turn into in the air?' },
      observe: { vi: 'Nước vôi trong vẩn đục, chất rắn trắng CaCO3 lắng xuống.', en: 'The limewater turns cloudy and white CaCO3 settles.' },
      meaning: { vi: 'Ca(OH)2 hấp thụ CO2 trong không khí tạo lại CaCO3 rắn chắc — vữa vôi đông cứng, gắn kết gạch đá.', en: 'Ca(OH)2 takes in CO2 from the air and turns back into hard CaCO3 — the mortar sets and binds the bricks.' },
    },
    {
      id: 'silicate',
      title: { vi: 'Sản phẩm của công nghiệp silicate', en: 'Products of the silicate industry' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        title: 'Công nghiệp silicate',
        items: [
          { label: 'gạch, ngói', amount: 'đất sét nung', color: '#b4532f', form: 'chunk' },
          { label: 'sứ', amount: 'cao lanh, thạch anh', color: '#f4f2ec', form: 'chunk' },
          { label: 'thuỷ tinh', amount: 'cát + soda + đá vôi', color: 'rgba(200, 235, 225, 0.5)', form: 'crystal' },
          { label: 'xi măng', amount: 'đá vôi + đất sét', color: '#9a9a96', form: 'powder' },
        ],
      },
      start: { vi: 'Bày các sản phẩm silicate', en: 'Lay out the silicate products' },
      hint: { vi: 'Nguyên liệu chung của các sản phẩm này là gì?', en: 'What raw materials do they share?' },
      observe: { vi: 'Gạch ngói từ đất sét; sứ từ cao lanh; thuỷ tinh từ cát, soda, đá vôi; xi măng từ đá vôi và đất sét.', en: 'Bricks and tiles from clay; porcelain from kaolin; glass from sand, soda ash and limestone; cement from limestone and clay.' },
      meaning: { vi: 'Công nghiệp silicate chế biến hợp chất của silicon (cát, đất sét) và đá vôi bằng cách nung ở nhiệt độ cao.', en: 'The silicate industry turns silicon compounds (sand, clay) and limestone into products by firing them at high temperature.' },
      extra: { left: 'Na2CO3 + SiO2', right: 'Na2SiO3 + CO2', cond: { vi: 't°', en: 'heat' }, note: { vi: 'Một phản ứng khi nấu thuỷ tinh.', en: 'One of the reactions in a glass furnace.' } },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Sản phẩm nào thuộc công nghiệp silicate?', en: 'Which products come from the silicate industry?' },
      hint: { vi: 'Silicate: làm từ cát, đất sét, đá vôi bằng cách nung.', en: 'Silicate: fired from sand, clay and limestone.' },
      yes: { vi: 'Silicate', en: 'Silicate' },
      no: { vi: 'Không phải', en: 'Not silicate' },
      items: [
        { label: { vi: 'bát sứ', en: 'a porcelain bowl' }, reacts: true, why: { vi: 'Gốm sứ.', en: 'Ceramics.' } },
        { label: { vi: 'nồi nhôm', en: 'an aluminium pan' }, reacts: false, why: { vi: 'Kim loại.', en: 'A metal.' } },
        { label: { vi: 'cửa kính', en: 'a glass window' }, reacts: true, why: { vi: 'Thuỷ tinh.', en: 'Glass.' } },
        { label: { vi: 'túi nilon', en: 'a plastic bag' }, reacts: false, why: { vi: 'Polymer.', en: 'A polymer.' } },
        { label: { vi: 'xi măng', en: 'cement' }, reacts: true, why: { vi: 'Nung đá vôi và đất sét.', en: 'Fired limestone and clay.' } },
        { label: { vi: 'gạch nung', en: 'fired brick' }, reacts: true, why: { vi: 'Đất sét nung.', en: 'Fired clay.' } },
        { label: { vi: 'thép', en: 'steel' }, reacts: false, why: { vi: 'Hợp kim của sắt.', en: 'An iron alloy.' } },
      ],
    },
  ],

  whoTab: { vi: 'Phân loại', en: 'Sort them' },
  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Thành phần chính của đá vôi là:', en: 'Limestone is mainly:' },
      options: [
        { vi: 'CaO', en: 'CaO' },
        { vi: 'CaCO3', en: 'CaCO3' },
        { vi: 'Ca(OH)2', en: 'Ca(OH)2' },
        { vi: 'CaSO4', en: 'CaSO4' },
      ],
      answer: 1,
      why: { vi: 'Đá vôi: calcium carbonate.', en: 'Limestone: calcium carbonate.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Nung đá vôi thu được:', en: 'Heating limestone gives:' },
      options: [
        { vi: 'CaO và CO2', en: 'CaO and CO2' },
        { vi: 'Ca và CO2', en: 'Ca and CO2' },
        { vi: 'Ca(OH)2 và CO2', en: 'Ca(OH)2 and CO2' },
        { vi: 'CaO và H2O', en: 'CaO and H2O' },
      ],
      answer: 0,
      why: { vi: 'CaCO3 → CaO + CO2.', en: 'CaCO3 → CaO + CO2.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Phản ứng tôi vôi toả nhiều nhiệt.', en: 'Slaking lime gives out a lot of heat.' },
      answer: true,
      why: { vi: 'CaO + H2O → Ca(OH)2 toả nhiệt.', en: 'CaO + H2O → Ca(OH)2 is exothermic.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Vữa vôi để lâu ngoài không khí bị đông cứng do phản ứng với:', en: 'Lime mortar hardens in air by reacting with:' },
      options: [
        { vi: 'O2', en: 'O2' },
        { vi: 'N2', en: 'N2' },
        { vi: 'CO2', en: 'CO2' },
        { vi: 'H2', en: 'H2' },
      ],
      answer: 2,
      why: { vi: 'Ca(OH)2 + CO2 → CaCO3 + H2O.', en: 'Ca(OH)2 + CO2 → CaCO3 + H2O.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Vôi sống được dùng để:', en: 'Quicklime is used to:' },
      options: [
        { vi: 'khử chua đất trồng', en: 'sweeten sour soil' },
        { vi: 'làm phân đạm', en: 'make nitrogen fertiliser' },
        { vi: 'làm nhiên liệu', en: 'be a fuel' },
        { vi: 'làm chất tạo ngọt', en: 'sweeten food' },
      ],
      answer: 0,
      why: { vi: 'CaO có tính base, trung hoà acid trong đất.', en: 'CaO is basic and neutralises soil acid.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Nguyên liệu chính để sản xuất thuỷ tinh là:', en: 'The main raw materials for glass are:' },
      options: [
        { vi: 'cát, soda, đá vôi', en: 'sand, soda ash, limestone' },
        { vi: 'đất sét, than đá', en: 'clay, coal' },
        { vi: 'quặng sắt, than cốc', en: 'iron ore, coke' },
        { vi: 'bauxite, cryolite', en: 'bauxite, cryolite' },
      ],
      answer: 0,
      why: { vi: 'Nấu chảy cát (SiO2), soda (Na2CO3) và đá vôi (CaCO3).', en: 'Melt sand (SiO2), soda ash (Na2CO3) and limestone (CaCO3).' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Nguyên liệu chính để sản xuất xi măng là:', en: 'The main raw materials for cement are:' },
      options: [
        { vi: 'cát và soda', en: 'sand and soda ash' },
        { vi: 'đá vôi và đất sét', en: 'limestone and clay' },
        { vi: 'than và quặng sắt', en: 'coal and iron ore' },
        { vi: 'muối ăn và nước', en: 'salt and water' },
      ],
      answer: 1,
      why: { vi: 'Nung đá vôi với đất sét thành clinker rồi nghiền.', en: 'Fire limestone with clay into clinker, then grind.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Gốm sứ, thuỷ tinh, xi măng đều là sản phẩm của công nghiệp silicate.', en: 'Pottery, glass and cement are all products of the silicate industry.' },
      answer: true,
      why: { vi: 'Đều chế biến từ hợp chất của silicon.', en: 'All are made from silicon compounds.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Khai thác và nung đá vôi không ảnh hưởng tới môi trường.', en: 'Quarrying and burning limestone does not affect the environment.' },
      answer: false,
      why: { vi: 'Gây bụi, phát thải CO2, làm mất cảnh quan núi đá.', en: 'It makes dust, releases CO2 and scars the hills.' },
    },
  ],
}
