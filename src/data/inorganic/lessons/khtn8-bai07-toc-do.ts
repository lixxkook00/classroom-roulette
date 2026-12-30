import type { Lesson } from '../../organic/types'

// KHTN 8 (Kết nối tri thức) — Bài 7. Tốc độ phản ứng và chất xúc tác. Tiết 1: tốc độ phản ứng, các yếu tố ảnh hưởng;
// tiết 2: chất xúc tác.

const HCL = 'rgba(200, 230, 255, 0.32)'
const H2O2 = 'rgba(215, 235, 250, 0.3)'
const ZN = { label: 'Zn', shape: 'granules' as const, color: '#9aa3ad' }

export const KHTN8_BAI07: Lesson = {
  id: '8-7',
  number: { vi: 'KHTN 8 · Bài 7', en: 'Science 8 · Lesson 7' },
  title: { vi: 'Tốc độ phản ứng và chất xúc tác', en: 'Reaction rate and catalysts' },
  sub: { vi: 'Vì sao than tổ ong có nhiều lỗ, thức ăn để tủ lạnh lâu hỏng? Các yếu tố làm phản ứng nhanh hay chậm.', en: 'Why do coal briquettes have holes, and why does food last longer in the fridge? What makes reactions fast or slow.' },
  badge: 'MnO2',
  molecule: 'h2o2',
  compare: ['h2o2', 'h2o', 'o2', 'mno2'],
  compareRows: [
    {
      label: { vi: 'Trong 2H2O2 → 2H2O + O2 (xúc tác MnO2)', en: 'In 2H2O2 → 2H2O + O2 (MnO2 catalyst)' },
      values: {
        h2o2: { vi: 'chất tham gia', en: 'reactant' },
        h2o: { vi: 'sản phẩm', en: 'product' },
        o2: { vi: 'sản phẩm (làm que đóm bùng cháy)', en: 'product (relights a splint)' },
        mno2: { vi: 'chất xúc tác — không bị mất đi', en: 'catalyst — not used up' },
      },
    },
  ],
  periods: [
    { vi: 'Tốc độ phản ứng và các yếu tố ảnh hưởng', en: 'Reaction rate and what affects it' },
    { vi: 'Chất xúc tác', en: 'Catalysts' },
  ],
  facts: [
    { label: { vi: 'Tốc độ phản ứng', en: 'Reaction rate' }, value: { vi: 'Đại lượng đặc trưng cho sự nhanh hay chậm của phản ứng: lượng chất thay đổi trong một đơn vị thời gian', en: 'How fast a reaction goes: the change in amount of a substance per unit time' } },
    { label: { vi: 'Nồng độ', en: 'Concentration' }, value: { vi: 'Nồng độ chất tham gia càng lớn, phản ứng càng nhanh', en: 'The more concentrated the reactants, the faster' } },
    { label: { vi: 'Nhiệt độ', en: 'Temperature' }, value: { vi: 'Nhiệt độ càng cao, phản ứng càng nhanh (bảo quản thực phẩm trong tủ lạnh để làm chậm sự ôi thiu)', en: 'The hotter, the faster (food keeps longer in the fridge because spoiling slows)' } },
    { label: { vi: 'Diện tích bề mặt', en: 'Surface area' }, value: { vi: 'Chất rắn càng nhỏ (bề mặt tiếp xúc càng lớn), phản ứng càng nhanh — than tổ ong có nhiều lỗ', en: 'The finer the solid (more surface), the faster — that is why briquettes have holes' } },
    { label: { vi: 'Chất xúc tác', en: 'Catalyst' }, value: { vi: 'Làm tăng tốc độ phản ứng nhưng không bị biến đổi về lượng và chất sau phản ứng (MnO2, enzyme…)', en: 'Speeds a reaction up but is left unchanged in amount and kind (MnO2, enzymes…)' } },
  ],

  reactions: [
    {
      id: 'surface',
      title: { vi: 'Ảnh hưởng của diện tích bề mặt', en: 'Surface area' },
      left: 'Zn + 2HCl',
      right: 'ZnCl2 + H2',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'Zn viên', liquid: { label: 'HCl', color: HCL }, solid: ZN, rate: 0.3 },
          { label: 'Zn bột', liquid: { label: 'HCl', color: HCL }, solid: { ...ZN, shape: 'powder', dissolves: true }, rate: 1 },
        ],
      },
      start: { vi: 'Cho cùng lượng kẽm vào hai ống HCl', en: 'Add the same mass of zinc to both tubes' },
      hint: { vi: 'Cùng khối lượng kẽm, cùng acid. Ống nào sủi bọt mạnh hơn?', en: 'Same zinc, same acid. Which tube fizzes harder?' },
      observe: { vi: 'Ống kẽm bột sủi bọt mạnh hơn hẳn ống kẽm viên.', en: 'The powdered zinc fizzes far more than the granules.' },
      meaning: { vi: 'Chất rắn càng nhỏ thì diện tích bề mặt tiếp xúc càng lớn, phản ứng càng nhanh.', en: 'The finer the solid, the more surface touches the acid, so the faster it reacts.' },
    },
    {
      id: 'concentration',
      title: { vi: 'Ảnh hưởng của nồng độ', en: 'Concentration' },
      left: 'CaCO3 + 2HCl',
      right: 'CaCl2 + CO2 + H2O',
      scene: {
        kind: 'race',
        tubes: [
          { label: 'HCl 0,5 M', liquid: { label: 'HCl', color: HCL }, solid: { label: 'CaCO3', shape: 'chunk', color: '#ecebe4', dissolves: true }, rate: 0.3 },
          { label: 'HCl 2 M', liquid: { label: 'HCl', color: 'rgba(190, 222, 255, 0.4)' }, solid: { label: 'CaCO3', shape: 'chunk', color: '#ecebe4', dissolves: true }, rate: 0.95 },
        ],
      },
      start: { vi: 'Thả đá vôi vào hai ống acid', en: 'Drop limestone into both acids' },
      hint: { vi: 'Acid nào đặc hơn? Ống nào sủi bọt nhanh hơn?', en: 'Which acid is stronger? Which tube fizzes faster?' },
      observe: { vi: 'Ống HCl 2 M sủi bọt mạnh, đá vôi tan nhanh; ống HCl 0,5 M sủi bọt chậm.', en: 'The 2 M acid fizzes hard and the limestone dissolves fast; the 0.5 M tube fizzes slowly.' },
      meaning: { vi: 'Nồng độ chất tham gia càng lớn, tốc độ phản ứng càng nhanh.', en: 'The higher the concentration of a reactant, the faster the reaction.' },
    },
    {
      id: 'temperature',
      title: { vi: 'Ảnh hưởng của nhiệt độ', en: 'Temperature' },
      left: 'Zn + 2HCl',
      right: 'ZnCl2 + H2',
      scene: {
        kind: 'race',
        tubes: [
          { label: '25 °C', liquid: { label: 'HCl', color: HCL }, solid: ZN, rate: 0.3 },
          { label: '60 °C', liquid: { label: 'HCl', color: HCL }, solid: ZN, rate: 0.85 },
        ],
      },
      start: { vi: 'Thả kẽm vào acid nguội và acid ấm', en: 'Drop zinc into cool and warm acid' },
      hint: { vi: 'Ở nhiệt độ cao hơn, phản ứng nhanh hay chậm hơn?', en: 'Is the reaction faster or slower when it is hotter?' },
      observe: { vi: 'Ống 60 °C sủi bọt mạnh hơn nhiều so với ống 25 °C.', en: 'The 60 °C tube fizzes far more than the 25 °C one.' },
      meaning: { vi: 'Tăng nhiệt độ làm tăng tốc độ phản ứng. Ngược lại, hạ nhiệt độ (tủ lạnh) làm chậm phản ứng ôi thiu thực phẩm.', en: 'Raising the temperature speeds a reaction up. Cooling (a fridge) slows the reactions that spoil food.' },
    },
    {
      id: 'catalyst',
      title: { vi: 'Chất xúc tác MnO2', en: 'The catalyst MnO2' },
      left: '2H2O2',
      right: '2H2O + O2',
      cond: { vi: 'MnO2', en: 'MnO2' },
      scene: {
        kind: 'race',
        glow: true,
        tubes: [
          { label: 'H2O2', liquid: { label: 'H2O2', color: H2O2 }, rate: 0.06 },
          { label: 'H2O2 + MnO2', liquid: { label: 'H2O2', color: H2O2 }, solid: { label: 'MnO2', shape: 'powder', color: '#2a2622' }, rate: 1 },
        ],
      },
      start: { vi: 'Thêm một ít MnO2 vào ống thứ hai', en: 'Add a little MnO2 to the second tube' },
      hint: { vi: 'Ống nào sủi bọt mạnh? Khí gì làm que đóm còn tàn đỏ bùng cháy?', en: 'Which tube fizzes? Which gas relights a glowing splint?' },
      observe: { vi: 'Ống có MnO2 sủi bọt rất mạnh, que đóm còn tàn đỏ bùng cháy; ống không có MnO2 hầu như không thấy bọt khí. Sau phản ứng, MnO2 vẫn còn nguyên.', en: 'The tube with MnO2 fizzes hard and relights a glowing splint; the other hardly bubbles. Afterwards the MnO2 is still there.' },
      meaning: { vi: 'MnO2 là chất xúc tác: làm H2O2 phân huỷ nhanh tạo O2 nhưng không bị mất đi sau phản ứng.', en: 'MnO2 is a catalyst: it makes H2O2 break down quickly into O2 but is not used up.' },
    },
  ],

  whoReacts: [
    {
      question: { vi: 'Cách nào làm phản ứng xảy ra nhanh hơn?', en: 'Which of these make a reaction faster?' },
      hint: { vi: 'Nghĩ về nồng độ, nhiệt độ, diện tích bề mặt, chất xúc tác.', en: 'Think about concentration, temperature, surface area and catalysts.' },
      yes: { vi: 'Nhanh hơn', en: 'Faster' },
      no: { vi: 'Chậm hơn', en: 'Slower' },
      items: [
        { label: { vi: 'Đập nhỏ than trước khi đốt', en: 'Breaking up coal before burning it' }, reacts: true, why: { vi: 'Tăng diện tích bề mặt.', en: 'More surface area.' } },
        { label: { vi: 'Cất thực phẩm vào tủ lạnh', en: 'Keeping food in the fridge' }, reacts: false, why: { vi: 'Nhiệt độ thấp làm chậm sự ôi thiu.', en: 'Low temperature slows spoiling.' } },
        { label: { vi: 'Dùng acid đặc hơn', en: 'Using stronger acid' }, reacts: true, why: { vi: 'Tăng nồng độ.', en: 'Higher concentration.' } },
        { label: { vi: 'Thêm men (enzyme) khi ủ rượu', en: 'Adding yeast enzymes when brewing' }, reacts: true, why: { vi: 'Enzyme là chất xúc tác sinh học.', en: 'Enzymes are biological catalysts.' } },
        { label: { vi: 'Pha loãng dung dịch', en: 'Diluting the solution' }, reacts: false, why: { vi: 'Giảm nồng độ.', en: 'Lower concentration.' } },
        { label: { vi: 'Nấu thức ăn bằng nồi áp suất', en: 'Cooking in a pressure cooker' }, reacts: true, why: { vi: 'Nhiệt độ sôi cao hơn làm thức ăn chín nhanh.', en: 'The higher boiling temperature cooks food faster.' } },
        { label: { vi: 'Dùng cục đá vôi to thay cho bột', en: 'Using a big lump of limestone instead of powder' }, reacts: false, why: { vi: 'Giảm diện tích bề mặt.', en: 'Less surface area.' } },
      ],
    },
  ],

  whoTab: { vi: 'Nhanh hay chậm?', en: 'Faster or slower?' },
  quiz: [
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Tốc độ phản ứng cho biết:', en: 'Reaction rate tells us:' },
      options: [
        { vi: 'phản ứng có xảy ra hay không', en: 'whether a reaction happens' },
        { vi: 'phản ứng xảy ra nhanh hay chậm', en: 'how fast a reaction happens' },
        { vi: 'khối lượng sản phẩm', en: 'the mass of product' },
        { vi: 'màu của sản phẩm', en: 'the colour of the product' },
      ],
      answer: 1,
      why: { vi: 'Tốc độ phản ứng: sự nhanh, chậm của phản ứng.', en: 'Rate means how fast or slow.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Vì sao than tổ ong được làm có nhiều lỗ?', en: 'Why are coal briquettes made with holes?' },
      options: [
        { vi: 'Để nhẹ hơn', en: 'To make them lighter' },
        { vi: 'Tăng diện tích tiếp xúc với không khí, cháy tốt hơn', en: 'More surface touches the air, so they burn better' },
        { vi: 'Để tiết kiệm than', en: 'To save coal' },
        { vi: 'Để dễ vận chuyển', en: 'To carry them more easily' },
      ],
      answer: 1,
      why: { vi: 'Diện tích bề mặt lớn → phản ứng cháy nhanh hơn.', en: 'More surface → faster burning.' },
    },
    {
      kind: 'tf',
      period: 1,
      text: { vi: 'Bảo quản thực phẩm trong tủ lạnh làm chậm tốc độ phản ứng gây ôi thiu.', en: 'Keeping food in the fridge slows the reactions that spoil it.' },
      answer: true,
      why: { vi: 'Nhiệt độ thấp làm giảm tốc độ phản ứng.', en: 'Lower temperature means slower reactions.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Cho cùng một lượng Zn vào HCl. Trường hợp nào phản ứng nhanh nhất?', en: 'Same mass of Zn in HCl. Which is fastest?' },
      options: [
        { vi: 'Zn viên, HCl 1 M, 25 °C', en: 'Zn granules, 1 M HCl, 25 °C' },
        { vi: 'Zn bột, HCl 1 M, 25 °C', en: 'Zn powder, 1 M HCl, 25 °C' },
        { vi: 'Zn bột, HCl 2 M, 50 °C', en: 'Zn powder, 2 M HCl, 50 °C' },
        { vi: 'Zn viên, HCl 0,5 M, 20 °C', en: 'Zn granules, 0.5 M HCl, 20 °C' },
      ],
      answer: 2,
      why: { vi: 'Bột (bề mặt lớn), nồng độ cao, nhiệt độ cao đều làm tăng tốc độ.', en: 'Powder, high concentration and high temperature all speed it up.' },
    },
    {
      kind: 'mcq',
      period: 1,
      text: { vi: 'Yếu tố nào được dùng khi ta quạt gió vào bếp than?', en: 'Fanning a charcoal stove uses which factor?' },
      options: [
        { vi: 'Tăng nồng độ oxygen', en: 'More oxygen (concentration)' },
        { vi: 'Giảm nhiệt độ', en: 'Lower temperature' },
        { vi: 'Thêm chất xúc tác', en: 'A catalyst' },
        { vi: 'Giảm diện tích bề mặt', en: 'Less surface area' },
      ],
      answer: 0,
      why: { vi: 'Quạt đưa thêm không khí (oxygen) vào bếp.', en: 'Fanning brings in more air (oxygen).' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Chất xúc tác là chất:', en: 'A catalyst is a substance that:' },
      options: [
        { vi: 'làm giảm tốc độ phản ứng', en: 'slows a reaction down' },
        { vi: 'làm tăng tốc độ phản ứng và không bị biến đổi sau phản ứng', en: 'speeds a reaction up and is unchanged afterwards' },
        { vi: 'bị tiêu hao hết sau phản ứng', en: 'is used up' },
        { vi: 'luôn là sản phẩm của phản ứng', en: 'is always a product' },
      ],
      answer: 1,
      why: { vi: 'Chất xúc tác không bị thay đổi về lượng và chất.', en: 'A catalyst is unchanged in amount and kind.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Sau phản ứng phân huỷ H2O2, lượng MnO2 bị giảm đi.', en: 'After H2O2 breaks down, there is less MnO2.' },
      answer: false,
      why: { vi: 'MnO2 là chất xúc tác, lượng không đổi.', en: 'MnO2 is a catalyst; its amount does not change.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Khí thoát ra khi cho MnO2 vào H2O2 làm que đóm còn tàn đỏ bùng cháy. Đó là:', en: 'MnO2 in H2O2 gives a gas that relights a glowing splint. It is:' },
      options: [
        { vi: 'H2', en: 'H2' },
        { vi: 'O2', en: 'O2' },
        { vi: 'CO2', en: 'CO2' },
        { vi: 'N2', en: 'N2' },
      ],
      answer: 1,
      why: { vi: '2H2O2 → 2H2O + O2; oxygen duy trì sự cháy.', en: '2H2O2 → 2H2O + O2; oxygen keeps things burning.' },
    },
    {
      kind: 'tf',
      period: 2,
      text: { vi: 'Enzyme trong cơ thể là chất xúc tác sinh học.', en: 'Enzymes in the body are biological catalysts.' },
      answer: true,
      why: { vi: 'Ví dụ enzyme amylase trong nước bọt giúp thuỷ phân tinh bột.', en: 'E.g. amylase in saliva helps break down starch.' },
    },
    {
      kind: 'mcq',
      period: 2,
      text: { vi: 'Trong sản xuất rượu, men được dùng với vai trò:', en: 'In making wine, yeast acts as:' },
      options: [
        { vi: 'chất tham gia', en: 'a reactant' },
        { vi: 'chất xúc tác', en: 'a catalyst' },
        { vi: 'sản phẩm', en: 'a product' },
        { vi: 'dung môi', en: 'a solvent' },
      ],
      answer: 1,
      why: { vi: 'Enzyme trong men xúc tác quá trình lên men.', en: 'Enzymes in the yeast catalyse fermentation.' },
    },
  ],
}
