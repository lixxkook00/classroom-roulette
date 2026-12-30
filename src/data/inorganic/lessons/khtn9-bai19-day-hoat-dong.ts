import type { Lesson } from '../../organic/types'

// KHTN 9 (Kết nối tri thức) — Bài 19. Dãy hoạt động hoá học. Tiết 1: xây dựng dãy; tiết 2: ý nghĩa của dãy.

const HCL = 'rgba(200, 230, 255, 0.32)'
const CUSO4 = 'rgba(60, 140, 230, 0.55)'
const PINK = 'rgba(255, 80, 170, 0.5)'

export const KHTN9_BAI19: Lesson = {
  id: '9-19',
  number: { vi: 'KHTN 9 · Bài 19', en: 'Science 9 · Lesson 19' },
  title: { vi: 'Dãy hoạt động hoá học', en: 'The reactivity series' },
  sub: { vi: 'K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au — kim loại đứng trước càng hoạt động mạnh.', en: 'K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au — the earlier a metal comes, the more reactive it is.' },
  badge: 'K…Au',
  molecule: 'cuso4',
  compare: ['cuso4', 'feso4', 'znso4', 'agno3'],
  compareRows: [
    {
      label: { vi: 'Màu dung dịch', en: 'Solution colour' },
      values: {
        cuso4: { vi: 'xanh lam', en: 'blue' },
        feso4: { vi: 'lục nhạt', en: 'pale green' },
        znso4: { vi: 'không màu', en: 'colourless' },
        agno3: { vi: 'không màu', en: 'colourless' },
      },
    },
    {
      label: { vi: 'Kim loại đẩy được kim loại của muối', en: 'Metals that push out its metal' },
      values: {
        cuso4: { vi: 'Mg, Al, Zn, Fe… (đứng trước Cu)', en: 'Mg, Al, Zn, Fe… (before Cu)' },
        feso4: { vi: 'Mg, Al, Zn (đứng trước Fe)', en: 'Mg, Al, Zn (before Fe)' },
        znso4: { vi: 'Mg, Al (đứng trước Zn)', en: 'Mg, Al (before Zn)' },
        agno3: { vi: 'Cu, Fe, Zn… (đứng trước Ag)', en: 'Cu, Fe, Zn… (before Ag)' },
      },
    },
  ],
  periods: [
    { vi: 'Xây dựng dãy hoạt động hoá học', en: 'Building the series' },
    { vi: 'Ý nghĩa của dãy hoạt động hoá học', en: 'What the series tells us' },
  ],
  facts: [
    { label: { vi: 'Dãy', en: 'The series' }, value: { vi: 'K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au — mức độ hoạt động giảm dần từ trái sang phải', en: 'K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au — reactivity falls from left to right' } },
    { label: { vi: 'Với nước', en: 'With water' }, value: { vi: 'K, Na, Ca… tác dụng với nước ở nhiệt độ thường tạo base và H2', en: 'K, Na, Ca… react with water at room temperature to give a base and H2' } },
    { label: { vi: 'Với acid', en: 'With acids' }, value: { vi: 'Kim loại đứng trước H tác dụng với HCl, H2SO4 loãng giải phóng H2', en: 'Metals before H react with HCl or dilute H2SO4, giving off H2' } },
    { label: { vi: 'Với muối', en: 'With salts' }, value: { vi: 'Từ Mg trở đi, kim loại đứng trước đẩy kim loại đứng sau ra khỏi dung dịch muối', en: 'From Mg on, a metal pushes any metal after it out of its salt solution' } },
    { label: { vi: 'Mẹo nhớ', en: 'Memory aid' }, value: { vi: '"Khi Nào Cần May Áo Záp Sắt Phải Hỏi Cửa Hàng Á Âu"', en: 'Vietnamese mnemonic: "Khi Nào Cần May Áo Záp Sắt Phải Hỏi Cửa Hàng Á Âu"' } },
  ],

  reactions: [
    {
      id: 'sodium',
      title: { vi: 'Sodium tác dụng với nước', en: 'Sodium and water' },
      left: '2Na + 2H2O',
      right: '2NaOH + H2',
      scene: { kind: 'trough', water: 'nước + phenolphthalein', metal: { label: 'Na', color: '#d9dcd8' }, indicator: PINK },
      start: { vi: 'Thả mẩu sodium vào chậu nước', en: 'Drop a piece of sodium into the water' },
      hint: { vi: 'Nước có pha phenolphthalein. Màu hồng xuất hiện chứng tỏ tạo ra chất gì?', en: 'The water has phenolphthalein in it. What does pink tell you?' },
      observe: { vi: 'Mẩu sodium nóng chảy thành giọt tròn, chạy vòng quanh trên mặt nước, có khí thoát ra; nước chuyển hồng theo vệt chạy.', en: 'The sodium melts into a ball that skates around on the water, giving off gas; pink trails appear behind it.' },
      meaning: { vi: 'Sodium hoạt động rất mạnh: tác dụng với nước ở nhiệt độ thường tạo dung dịch base NaOH (phenolphthalein hoá hồng) và khí H2.', en: 'Sodium is very reactive: it reacts with cold water to make the base NaOH (pink phenolphthalein) and hydrogen.' },
    },
    {
      id: 'potassium',
      title: { vi: 'Potassium tác dụng với nước', en: 'Potassium and water' },
      left: '2K + 2H2O',
      right: '2KOH + H2',
      scene: { kind: 'trough', water: 'nước + phenolphthalein', metal: { label: 'K', color: '#cfd3cf' }, indicator: PINK, flame: '#c58bff' },
      start: { vi: 'Thả mẩu potassium vào chậu nước', en: 'Drop a piece of potassium into the water' },
      hint: { vi: 'K đứng trước Na trong dãy. Phản ứng sẽ mạnh hơn hay yếu hơn?', en: 'K comes before Na. Will it be more or less violent?' },
      observe: { vi: 'Potassium phản ứng dữ dội hơn sodium; khí H2 bốc cháy với ngọn lửa màu tím hoa cà.', en: 'Potassium reacts even more violently; the hydrogen catches fire with a lilac flame.' },
      meaning: { vi: 'K hoạt động mạnh hơn Na — đứng đầu dãy hoạt động hoá học.', en: 'K is more reactive than Na — it heads the reactivity series.' },
    },
    {
      id: 'acid',
      title: { vi: 'Mg, Fe, Cu trong acid', en: 'Mg, Fe and Cu in acid' },
      left: 'Mg + 2HCl',
      right: 'MgCl2 + H2',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'Mg', liquid: { label: 'HCl', color: HCL }, solid: { label: 'Mg', shape: 'ribbon', color: '#cfd6d0', dissolves: true }, rate: 1 },
          { label: 'Fe', liquid: { label: 'HCl', color: HCL, after: 'rgba(175, 220, 175, 0.45)' }, solid: { label: 'Fe', shape: 'granules', color: '#7d858c' }, rate: 0.3 },
          { label: 'Cu', liquid: { label: 'HCl', color: HCL }, solid: { label: 'Cu', shape: 'granules', color: '#c87a3a' }, rate: 0 },
        ],
      },
      start: { vi: 'Thả ba kim loại vào HCl', en: 'Drop the three metals into HCl' },
      hint: { vi: 'Xếp ba kim loại theo mức độ sủi bọt.', en: 'Rank the three by how hard they fizz.' },
      observe: { vi: 'Mg sủi bọt mạnh nhất, Fe sủi bọt chậm, Cu không phản ứng.', en: 'Mg fizzes hardest, Fe slowly, Cu not at all.' },
      meaning: { vi: 'Mức độ hoạt động: Mg > Fe > H > Cu. Kim loại đứng sau H không đẩy được H ra khỏi acid.', en: 'Reactivity: Mg > Fe > H > Cu. Metals after H cannot push hydrogen out of an acid.' },
      extra: { left: 'Fe + 2HCl', right: 'FeCl2 + H2', note: { vi: 'Ống sắt: phản ứng chậm hơn Mg.', en: 'The iron tube: slower than Mg.' } },
    },
    {
      id: 'displace',
      title: { vi: 'Kim loại nào đẩy được đồng?', en: 'Which metal pushes out copper?' },
      left: 'Zn + CuSO4',
      right: 'ZnSO4 + Cu',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'Zn', liquid: { label: 'CuSO4', color: CUSO4, after: 'rgba(200, 225, 240, 0.32)' }, solid: { label: 'Zn', shape: 'granules', color: '#9aa3ad', coat: '#b5592c' }, rate: 0 },
          { label: 'Fe', liquid: { label: 'CuSO4', color: CUSO4, after: 'rgba(160, 210, 170, 0.45)' }, solid: { label: 'Fe', shape: 'nail', color: '#8c949a', coat: '#b5592c' }, rate: 0 },
          { label: 'Ag', liquid: { label: 'CuSO4', color: CUSO4 }, solid: { label: 'Ag', shape: 'wire', color: '#d9dde2' }, rate: 0 },
        ],
      },
      start: { vi: 'Thả Zn, Fe, Ag vào ba ống CuSO4', en: 'Put Zn, Fe and Ag into three tubes of CuSO4' },
      hint: { vi: 'Kim loại nào bị phủ lớp đồng đỏ? Ống nào vẫn xanh?', en: 'Which metals get a red copper coat? Which tube stays blue?' },
      observe: { vi: 'Zn và Fe bị phủ lớp đồng màu đỏ, dung dịch nhạt màu; dây bạc không thay đổi.', en: 'Zn and Fe get a red copper coat and the blue fades; the silver wire does not change.' },
      meaning: { vi: 'Zn, Fe đứng trước Cu nên đẩy được Cu ra khỏi muối; Ag đứng sau Cu nên không phản ứng.', en: 'Zn and Fe come before Cu and push it out of the salt; Ag comes after Cu and does not react.' },
      extra: { left: 'Fe + CuSO4', right: 'FeSO4 + Cu', note: { vi: 'Ống đinh sắt.', en: 'The iron nail tube.' } },
    },
    {
      id: 'silver',
      title: { vi: 'Đồng đẩy bạc ra khỏi muối', en: 'Copper pushes out silver' },
      left: 'Cu + 2AgNO3',
      right: 'Cu(NO3)2 + 2Ag',
      scene: { kind: 'tube', liquid: { label: 'AgNO3', color: 'rgba(225, 232, 240, 0.3)', after: 'rgba(80, 150, 230, 0.45)' }, solid: { label: 'Cu', shape: 'wire', color: '#c87a3a', coat: '#d6d9dc' } },
      start: { vi: 'Nhúng dây đồng vào dung dịch AgNO3', en: 'Dip the copper wire into AgNO3' },
      hint: { vi: 'Cu đứng trước Ag. Lớp gì bám lên dây đồng? Dung dịch sẽ có màu gì?', en: 'Cu comes before Ag. What will coat the wire? What colour will the solution go?' },
      observe: { vi: 'Dây đồng được phủ lớp kim loại màu trắng bạc; dung dịch dần chuyển sang màu xanh lam.', en: 'The copper wire gets a silvery-white coat; the solution slowly turns blue.' },
      meaning: { vi: 'Cu hoạt động mạnh hơn Ag nên đẩy Ag ra khỏi muối; muối Cu(NO3)2 tạo thành có màu xanh.', en: 'Cu is more reactive than Ag and pushes it out; the Cu(NO3)2 formed is blue.' },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Kim loại nào tác dụng với nước ở nhiệt độ thường?', en: 'Which metals react with water at room temperature?' },
      items: [
        { label: 'Na', reacts: true, left: '2Na + 2H2O', right: '2NaOH + H2', why: { vi: 'Đầu dãy, rất mạnh.', en: 'Near the top, very reactive.' } },
        { label: 'Fe', reacts: false, why: { vi: 'Fe chỉ phản ứng với hơi nước ở nhiệt độ cao.', en: 'Fe only reacts with steam when very hot.' } },
        { label: 'K', reacts: true, left: '2K + 2H2O', right: '2KOH + H2', why: { vi: 'Mạnh nhất dãy.', en: 'The most reactive.' } },
        { label: 'Cu', reacts: false, why: { vi: 'Đứng sau H.', en: 'Comes after H.' } },
        { label: 'Ca', reacts: true, left: 'Ca + 2H2O', right: 'Ca(OH)2 + H2', why: { vi: 'Tạo Ca(OH)2 và H2.', en: 'Gives Ca(OH)2 and H2.' } },
        { label: 'Zn', reacts: false, why: { vi: 'Không phản ứng với nước ở nhiệt độ thường.', en: 'No reaction with cold water.' } },
      ],
    },
    {
      question: { vi: 'Phản ứng nào xảy ra được?', en: 'Which reactions happen?' },
      hint: { vi: 'Kim loại đứng trước đẩy kim loại đứng sau ra khỏi muối.', en: 'A metal pushes out any metal after it.' },
      items: [
        { label: 'Zn + FeSO4', reacts: true, left: 'Zn + FeSO4', right: 'ZnSO4 + Fe', why: { vi: 'Zn đứng trước Fe.', en: 'Zn comes before Fe.' } },
        { label: 'Cu + ZnSO4', reacts: false, why: { vi: 'Cu đứng sau Zn.', en: 'Cu comes after Zn.' } },
        { label: 'Fe + 2AgNO3', reacts: true, left: 'Fe + 2AgNO3', right: 'Fe(NO3)2 + 2Ag', why: { vi: 'Fe đứng trước Ag.', en: 'Fe comes before Ag.' } },
        { label: 'Ag + HCl', reacts: false, why: { vi: 'Ag đứng sau H.', en: 'Ag comes after H.' } },
        { label: 'Mg + 2HCl', reacts: true, left: 'Mg + 2HCl', right: 'MgCl2 + H2', why: { vi: 'Mg đứng trước H.', en: 'Mg comes before H.' } },
        { label: 'Cu + FeSO4', reacts: false, why: { vi: 'Cu đứng sau Fe.', en: 'Cu comes after Fe.' } },
      ],
    },
  ],

  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Dãy nào sắp xếp đúng theo chiều hoạt động hoá học giảm dần?', en: 'Which list is in order of falling reactivity?' },
      options: [
        { vi: 'K, Mg, Fe, Cu, Ag', en: 'K, Mg, Fe, Cu, Ag' },
        { vi: 'Cu, Fe, Mg, K, Ag', en: 'Cu, Fe, Mg, K, Ag' },
        { vi: 'Mg, K, Cu, Fe, Ag', en: 'Mg, K, Cu, Fe, Ag' },
        { vi: 'Ag, Cu, Fe, Mg, K', en: 'Ag, Cu, Fe, Mg, K' },
      ],
      answer: 0,
      why: { vi: 'Theo dãy K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au.', en: 'Following K, Na, Ca, Mg, Al, Zn, Fe, Pb, H, Cu, Ag, Au.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Trong dãy hoạt động hoá học, Cu đứng trước H.', en: 'In the reactivity series Cu comes before H.' },
      answer: false,
      why: { vi: 'Cu đứng sau H nên không tác dụng với HCl.', en: 'Cu comes after H, so it does not react with HCl.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Thả mẩu Na vào nước có phenolphthalein, hiện tượng là:', en: 'Sodium in water with phenolphthalein:' },
      options: [
        { vi: 'Na chìm xuống, không phản ứng', en: 'sinks without reacting' },
        { vi: 'Na chạy trên mặt nước, có khí thoát ra, nước hoá hồng', en: 'skates on the water, gives off gas, the water goes pink' },
        { vi: 'nước chuyển xanh lam', en: 'the water turns blue' },
        { vi: 'có kết tủa trắng', en: 'a white precipitate forms' },
      ],
      answer: 1,
      why: { vi: '2Na + 2H2O → 2NaOH + H2; NaOH làm phenolphthalein hoá hồng.', en: '2Na + 2H2O → 2NaOH + H2; NaOH turns phenolphthalein pink.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Kim loại hoạt động hoá học mạnh nhất trong các kim loại sau là:', en: 'The most reactive of these metals is:' },
      options: [
        { vi: 'Al', en: 'Al' },
        { vi: 'Zn', en: 'Zn' },
        { vi: 'Na', en: 'Na' },
        { vi: 'Fe', en: 'Fe' },
      ],
      answer: 2,
      why: { vi: 'Na đứng trước Al, Zn, Fe.', en: 'Na comes before Al, Zn and Fe.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Kim loại nào đẩy được Fe ra khỏi dung dịch FeSO4?', en: 'Which metal pushes Fe out of FeSO4 solution?' },
      options: [
        { vi: 'Cu', en: 'Cu' },
        { vi: 'Ag', en: 'Ag' },
        { vi: 'Zn', en: 'Zn' },
        { vi: 'Pb', en: 'Pb' },
      ],
      answer: 2,
      why: { vi: 'Zn đứng trước Fe.', en: 'Zn comes before Fe.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Nhúng dây đồng vào dung dịch AgNO3, dung dịch chuyển dần sang màu xanh.', en: 'Copper wire in AgNO3 slowly turns the solution blue.' },
      answer: true,
      why: { vi: 'Cu + 2AgNO3 → Cu(NO3)2 + 2Ag; Cu(NO3)2 có màu xanh.', en: 'Cu + 2AgNO3 → Cu(NO3)2 + 2Ag; Cu(NO3)2 is blue.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Để làm sạch bột Cu có lẫn bột Fe, có thể ngâm hỗn hợp trong:', en: 'To clean copper powder mixed with iron powder, soak it in:' },
      options: [
        { vi: 'nước', en: 'water' },
        { vi: 'dung dịch HCl dư', en: 'excess HCl' },
        { vi: 'dung dịch NaCl', en: 'NaCl solution' },
        { vi: 'dung dịch ZnSO4', en: 'ZnSO4 solution' },
      ],
      answer: 1,
      why: { vi: 'Fe tan trong HCl, Cu không tan; lọc lấy Cu.', en: 'Fe dissolves in HCl, Cu does not; filter off the Cu.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Phản ứng nào KHÔNG xảy ra?', en: 'Which reaction does NOT happen?' },
      options: [
        { vi: 'Fe + CuSO4', en: 'Fe + CuSO4' },
        { vi: 'Zn + 2HCl', en: 'Zn + 2HCl' },
        { vi: 'Cu + FeCl2', en: 'Cu + FeCl2' },
        { vi: 'Mg + ZnSO4', en: 'Mg + ZnSO4' },
      ],
      answer: 2,
      why: { vi: 'Cu đứng sau Fe nên không đẩy được Fe.', en: 'Cu comes after Fe, so it cannot push Fe out.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Thả Na vào dung dịch CuSO4 sẽ thu được Cu bám ngay lên mẩu Na.', en: 'Sodium dropped into CuSO4 is immediately coated with copper.' },
      answer: false,
      why: { vi: 'Na tác dụng với nước trước tạo NaOH; NaOH tác dụng với CuSO4 tạo kết tủa xanh Cu(OH)2.', en: 'Na reacts with the water first to make NaOH, which then gives a blue Cu(OH)2 precipitate.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Vì sao đồ trang sức thường làm bằng vàng, bạc?', en: 'Why is jewellery often made of gold or silver?' },
      options: [
        { vi: 'Vì chúng hoạt động mạnh', en: 'They are very reactive' },
        { vi: 'Vì chúng rất kém hoạt động, khó bị ăn mòn', en: 'They are very unreactive and hardly corrode' },
        { vi: 'Vì chúng nhẹ', en: 'They are light' },
        { vi: 'Vì chúng tan trong nước', en: 'They dissolve in water' },
      ],
      answer: 1,
      why: { vi: 'Ag, Au ở cuối dãy nên giữ được ánh kim lâu.', en: 'Ag and Au are at the end of the series, so they stay shiny.' },
    },
  ],
}
