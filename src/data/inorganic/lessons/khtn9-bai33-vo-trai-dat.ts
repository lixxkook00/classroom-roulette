import type { Lesson } from '../../organic/types'

// KHTN 9 (Kết nối tri thức) — Bài 33. Sơ lược về hoá học vỏ Trái Đất và khai thác tài nguyên từ vỏ Trái Đất.

const HCL = 'rgba(200, 230, 255, 0.32)'

export const KHTN9_BAI33: Lesson = {
  id: '9-33',
  number: { vi: 'KHTN 9 · Bài 33', en: 'Science 9 · Lesson 33' },
  title: { vi: 'Hoá học vỏ Trái Đất và khai thác tài nguyên', en: 'The chemistry of the Earth’s crust and its resources' },
  sub: { vi: 'Oxygen và silicon chiếm gần 3/4 khối lượng vỏ Trái Đất. Quặng, đá vôi, cát, than là tài nguyên quý — cần khai thác hợp lí.', en: 'Oxygen and silicon make up nearly three quarters of the crust. Ores, limestone, sand and coal are precious — use them wisely.' },
  badge: 'SiO2',
  molecule: 'sio2',
  compare: ['sio2', 'caco3', 'fe2o3', 'al2o3'],
  compareRows: [
    {
      label: { vi: 'Có trong', en: 'Found in' },
      values: {
        sio2: { vi: 'cát, thạch anh, đất sét', en: 'sand, quartz, clay' },
        caco3: { vi: 'đá vôi, đá phấn, đá hoa', en: 'limestone, chalk, marble' },
        fe2o3: { vi: 'quặng hematite', en: 'haematite ore' },
        al2o3: { vi: 'quặng bauxite', en: 'bauxite ore' },
      },
    },
    {
      label: { vi: 'Dùng để', en: 'Used for' },
      values: {
        sio2: { vi: 'thuỷ tinh, gốm, xi măng', en: 'glass, ceramics, cement' },
        caco3: { vi: 'vôi, xi măng, vật liệu xây dựng', en: 'lime, cement, building' },
        fe2o3: { vi: 'luyện gang, thép', en: 'making iron and steel' },
        al2o3: { vi: 'sản xuất nhôm', en: 'making aluminium' },
      },
    },
  ],
  periods: [
    { vi: 'Thành phần hoá học của vỏ Trái Đất', en: 'What the crust is made of' },
    { vi: 'Khai thác tài nguyên từ vỏ Trái Đất', en: 'Using the crust’s resources' },
  ],
  facts: [
    { label: { vi: 'Nguyên tố', en: 'Elements' }, value: { vi: 'O ≈ 46%, Si ≈ 28%, Al ≈ 8%, Fe ≈ 5%, Ca ≈ 4% khối lượng vỏ Trái Đất', en: 'By mass: O ≈ 46%, Si ≈ 28%, Al ≈ 8%, Fe ≈ 5%, Ca ≈ 4%' } },
    { label: { vi: 'Hợp chất', en: 'Compounds' }, value: { vi: 'Chủ yếu là oxide (SiO2, Al2O3, Fe2O3…), muối silicate, carbonate (CaCO3)', en: 'Mainly oxides (SiO2, Al2O3, Fe2O3…), silicates and carbonates (CaCO3)' } },
    { label: { vi: 'Tài nguyên', en: 'Resources' }, value: { vi: 'Khoáng sản (quặng kim loại, đá vôi, cát, đất sét), nhiên liệu hoá thạch (than, dầu mỏ, khí thiên nhiên)', en: 'Minerals (metal ores, limestone, sand, clay) and fossil fuels (coal, oil, natural gas)' } },
    { label: { vi: 'Ở Việt Nam', en: 'In Viet Nam' }, value: { vi: 'Than (Quảng Ninh), bauxite (Tây Nguyên), quặng sắt (Thái Nguyên, Hà Tĩnh), đá vôi (nhiều tỉnh miền Bắc), dầu khí (thềm lục địa phía Nam)', en: 'Coal (Quảng Ninh), bauxite (Central Highlands), iron ore (Thái Nguyên, Hà Tĩnh), limestone (northern provinces), oil and gas (southern continental shelf)' } },
    { label: { vi: 'Khai thác hợp lí', en: 'Use wisely' }, value: { vi: 'Tài nguyên không tái tạo: khai thác tiết kiệm, tái chế kim loại, phục hồi môi trường sau khai thác', en: 'These are non-renewable: mine sparingly, recycle metals, restore the land afterwards' } },
  ],

  reactions: [
    {
      id: 'elements',
      title: { vi: 'Nguyên tố nhiều nhất trong vỏ Trái Đất', en: 'The most common elements in the crust' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        title: 'Vỏ Trái Đất (% khối lượng)',
        items: [
          { label: 'O', amount: '≈ 46%', color: 'rgba(160, 200, 255, 0.5)', form: 'gas' },
          { label: 'Si', amount: '≈ 28%', color: '#8b8f96', form: 'crystal' },
          { label: 'Al', amount: '≈ 8%', color: '#c9cdd1', form: 'chunk' },
          { label: 'Fe', amount: '≈ 5%', color: '#7d858c', form: 'chunk' },
          { label: 'Ca', amount: '≈ 4%', color: '#e8e6dc', form: 'chunk' },
        ],
      },
      start: { vi: 'Xem thành phần vỏ Trái Đất', en: 'Show what the crust is made of' },
      hint: { vi: 'Đoán xem nguyên tố nào chiếm nhiều nhất? Nó ở dạng đơn chất hay hợp chất?', en: 'Guess which element is most common. Is it free or in compounds?' },
      observe: { vi: 'Oxygen chiếm khoảng 46%, silicon 28%, sau đó là nhôm, sắt, calcium.', en: 'Oxygen is about 46%, silicon 28%, then aluminium, iron and calcium.' },
      meaning: { vi: 'Trong vỏ Trái Đất, oxygen chủ yếu nằm trong các hợp chất (SiO2, silicate, oxide kim loại, carbonate) chứ không ở dạng khí.', en: 'In the crust, oxygen is mostly locked in compounds (SiO2, silicates, metal oxides, carbonates), not as a gas.' },
    },
    {
      id: 'minerals',
      title: { vi: 'Một số khoáng sản', en: 'Some minerals' },
      left: '',
      right: '',
      scene: {
        kind: 'samples',
        title: 'Khoáng sản',
        items: [
          { label: 'quặng sắt', amount: 'Fe2O3', color: '#7a3b2c', form: 'chunk' },
          { label: 'bauxite', amount: 'Al2O3', color: '#c0703f', form: 'chunk' },
          { label: 'đá vôi', amount: 'CaCO3', color: '#e2ded2', form: 'chunk' },
          { label: 'cát', amount: 'SiO2', color: '#d9c28c', form: 'powder' },
          { label: 'than đá', amount: 'C', color: '#1e1e20', form: 'chunk' },
        ],
      },
      start: { vi: 'Bày các mẫu khoáng sản', en: 'Lay out the mineral samples' },
      hint: { vi: 'Mỗi khoáng sản dùng để sản xuất gì?', en: 'What is each mineral used for?' },
      observe: { vi: 'Quặng sắt nâu đỏ, bauxite nâu cam, đá vôi trắng xám, cát vàng nhạt, than đá đen.', en: 'Iron ore is red-brown, bauxite orange-brown, limestone grey-white, sand pale yellow, coal black.' },
      meaning: { vi: 'Quặng sắt → gang, thép; bauxite → nhôm; đá vôi → vôi, xi măng; cát → thuỷ tinh; than đá → nhiên liệu. Đều là tài nguyên không tái tạo.', en: 'Iron ore → iron and steel; bauxite → aluminium; limestone → lime and cement; sand → glass; coal → fuel. None of them can be renewed.' },
    },
    {
      id: 'limestone',
      title: { vi: 'Nhận biết đá vôi', en: 'Testing for limestone' },
      left: 'CaCO3 + 2HCl',
      right: 'CaCl2 + CO2 + H2O',
      scene: { kind: 'tube', liquid: { label: 'HCl', color: HCL }, solid: { label: 'đá vôi', shape: 'chunk', color: '#e2ded2', dissolves: true }, bubbles: true, pipe: { label: 'nước vôi\ntrong', color: 'rgba(235, 240, 235, 0.3)', after: 'rgba(240, 240, 235, 0.85)' } },
      start: { vi: 'Nhỏ acid lên mẫu đá', en: 'Put the rock in acid' },
      hint: { vi: 'Đá vôi chứa carbonate. Khí gì thoát ra?', en: 'Limestone contains carbonate. Which gas comes off?' },
      observe: { vi: 'Mẫu đá sủi bọt mạnh; khí dẫn sang làm đục nước vôi trong.', en: 'The rock fizzes hard; the gas turns limewater milky.' },
      meaning: { vi: 'Đá chứa CaCO3 tác dụng với acid giải phóng CO2 — cách các nhà địa chất nhận ra đá vôi ngoài thực địa.', en: 'Rock containing CaCO3 gives off CO2 with acid — how geologists spot limestone in the field.' },
    },
    {
      id: 'sand',
      title: { vi: 'Cát hay đá vôi?', en: 'Sand or limestone?' },
      left: '',
      right: '',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'đá vôi', liquid: { label: 'HCl', color: HCL }, solid: { label: 'CaCO3', shape: 'chunk', color: '#e2ded2', dissolves: true }, rate: 0.9 },
          { label: 'cát', liquid: { label: 'HCl', color: HCL }, solid: { label: 'SiO2', shape: 'powder', color: '#d9c28c' }, rate: 0 },
        ],
      },
      start: { vi: 'Thả hai mẫu vào acid', en: 'Drop both samples into acid' },
      hint: { vi: 'SiO2 có tác dụng với HCl không?', en: 'Does SiO2 react with HCl?' },
      observe: { vi: 'Đá vôi sủi bọt và tan; cát không thay đổi.', en: 'The limestone fizzes and dissolves; the sand does not change.' },
      meaning: { vi: 'SiO2 rất bền, không tác dụng với HCl — vì thế cát bền vững trong tự nhiên, còn đá vôi bị nước mưa có CO2 hoà tan dần tạo hang động.', en: 'SiO2 is very stable and does not react with HCl — so sand lasts, while limestone is slowly dissolved by rain carrying CO2, forming caves.' },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Tài nguyên nào là tài nguyên không tái tạo?', en: 'Which resources cannot be renewed?' },
      hint: { vi: 'Không tái tạo: hình thành qua hàng triệu năm, dùng hết là mất.', en: 'Non-renewable: formed over millions of years, gone once used.' },
      yes: { vi: 'Không tái tạo', en: 'Non-renewable' },
      no: { vi: 'Tái tạo được', en: 'Renewable' },
      items: [
        { label: { vi: 'than đá', en: 'coal' }, reacts: true, why: { vi: 'Hình thành từ thực vật qua hàng triệu năm.', en: 'Formed from plants over millions of years.' } },
        { label: { vi: 'ánh sáng mặt trời', en: 'sunlight' }, reacts: false, why: { vi: 'Năng lượng tái tạo.', en: 'Renewable energy.' } },
        { label: { vi: 'quặng sắt', en: 'iron ore' }, reacts: true, why: { vi: 'Khoáng sản không tái tạo.', en: 'A non-renewable mineral.' } },
        { label: { vi: 'gió', en: 'wind' }, reacts: false, why: { vi: 'Năng lượng tái tạo.', en: 'Renewable energy.' } },
        { label: { vi: 'dầu mỏ', en: 'crude oil' }, reacts: true, why: { vi: 'Nhiên liệu hoá thạch.', en: 'A fossil fuel.' } },
        { label: { vi: 'gỗ rừng trồng', en: 'wood from planted forest' }, reacts: false, why: { vi: 'Có thể trồng lại.', en: 'It can be replanted.' } },
        { label: { vi: 'bauxite', en: 'bauxite' }, reacts: true, why: { vi: 'Quặng nhôm.', en: 'Aluminium ore.' } },
      ],
    },
  ],

  whoTab: { vi: 'Phân loại', en: 'Sort them' },
  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Nguyên tố chiếm khối lượng lớn nhất trong vỏ Trái Đất là:', en: 'The most abundant element in the crust by mass is:' },
      options: [
        { vi: 'Si', en: 'Si' },
        { vi: 'O', en: 'O' },
        { vi: 'Fe', en: 'Fe' },
        { vi: 'Al', en: 'Al' },
      ],
      answer: 1,
      why: { vi: 'Oxygen ≈ 46%.', en: 'Oxygen ≈ 46%.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Kim loại có nhiều nhất trong vỏ Trái Đất là:', en: 'The most abundant metal in the crust is:' },
      options: [
        { vi: 'Fe', en: 'Fe' },
        { vi: 'Al', en: 'Al' },
        { vi: 'Cu', en: 'Cu' },
        { vi: 'Ca', en: 'Ca' },
      ],
      answer: 1,
      why: { vi: 'Al ≈ 8%, nhiều hơn Fe ≈ 5%.', en: 'Al ≈ 8%, more than Fe ≈ 5%.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Thành phần chính của cát là SiO2.', en: 'Sand is mainly SiO2.' },
      answer: true,
      why: { vi: 'Cát, thạch anh là silicon dioxide.', en: 'Sand and quartz are silicon dioxide.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Thành phần chính của quặng bauxite là:', en: 'Bauxite is mainly:' },
      options: [
        { vi: 'Fe2O3', en: 'Fe2O3' },
        { vi: 'Al2O3', en: 'Al2O3' },
        { vi: 'CaCO3', en: 'CaCO3' },
        { vi: 'SiO2', en: 'SiO2' },
      ],
      answer: 1,
      why: { vi: 'Bauxite là quặng nhôm.', en: 'Bauxite is aluminium ore.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Trong vỏ Trái Đất, oxygen tồn tại chủ yếu ở dạng khí O2.', en: 'In the crust, oxygen is mostly O2 gas.' },
      answer: false,
      why: { vi: 'Chủ yếu nằm trong hợp chất: oxide, silicate, carbonate.', en: 'It is mostly in compounds: oxides, silicates, carbonates.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Tỉnh nào nổi tiếng với mỏ than lớn nhất Việt Nam?', en: 'Which province has Viet Nam’s biggest coalfield?' },
      options: [
        { vi: 'Quảng Ninh', en: 'Quảng Ninh' },
        { vi: 'Cà Mau', en: 'Cà Mau' },
        { vi: 'Đà Nẵng', en: 'Đà Nẵng' },
        { vi: 'An Giang', en: 'An Giang' },
      ],
      answer: 0,
      why: { vi: 'Bể than Quảng Ninh.', en: 'The Quảng Ninh coal basin.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Biện pháp nào giúp sử dụng tài nguyên khoáng sản bền vững?', en: 'Which helps use mineral resources sustainably?' },
      options: [
        { vi: 'Khai thác càng nhiều càng tốt', en: 'Mine as much as possible' },
        { vi: 'Tái chế kim loại, khai thác tiết kiệm', en: 'Recycle metals and mine sparingly' },
        { vi: 'Bỏ đi đồ kim loại cũ', en: 'Throw away old metal' },
        { vi: 'Không cần phục hồi đất sau khai thác', en: 'Never restore the land afterwards' },
      ],
      answer: 1,
      why: { vi: 'Khoáng sản không tái tạo nên phải tiết kiệm, tái chế.', en: 'Minerals cannot be renewed, so save and recycle.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Khai thác khoáng sản bừa bãi có thể gây sạt lở, ô nhiễm nguồn nước.', en: 'Careless mining can cause landslides and polluted water.' },
      answer: true,
      why: { vi: 'Cần khai thác có quy hoạch, xử lí chất thải.', en: 'Mining must be planned and its waste treated.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Nhỏ HCl lên một mẫu đá thấy sủi bọt khí làm đục nước vôi trong. Mẫu đá đó có chứa:', en: 'HCl on a rock gives a gas that turns limewater milky. The rock contains:' },
      options: [
        { vi: 'SiO2', en: 'SiO2' },
        { vi: 'CaCO3', en: 'CaCO3' },
        { vi: 'Fe2O3', en: 'Fe2O3' },
        { vi: 'Al2O3', en: 'Al2O3' },
      ],
      answer: 1,
      why: { vi: 'CaCO3 + 2HCl → CaCl2 + CO2 + H2O.', en: 'CaCO3 + 2HCl → CaCl2 + CO2 + H2O.' },
    },
  ],
}
