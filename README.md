# Lớp Khoa học tự nhiên thầy Lê Quang Quí 🧪

*(project folder: classroom-roulette)*

A chalkboard-style periodic table that picks which student answers the question
(*Ai sẽ trả lời câu hỏi?*). Students get elements in list order, in one of two modes
(a switch on the spin screen):

- **Use the whole table** (default): the table is shared out so every student gets the
  same number of elements — floor(118 ÷ class size). With 30 students that is 3 each:
  #1 owns H (1), Ga (31) and Pm (61), #2 owns He, Ge and Sm, … and elements 91–118 are unused.
- **Off**: one element each — #1 is H, #2 is He — and the rest of the table is unused. Hit **Spin** (or press **Space**),
the table glows through the students, and a card pops up with the student's name and a
fun fact about their element.

## Features

- **Spin screen**: full periodic table coloured by element group, every element lit. The
  glow shuffles across the table, slows down and lands on one element; that student's other
  elements light up too. Every student owns the same number of elements, and the winner is
  drawn per student, so the pick is fair. The colour key sits in the empty gap at the top of
  the table. Space spins and stops early.
- **Mystery card mode** (*Thẻ bí ẩn* — switch *Bảng | Thẻ bí ẩn* at the top): a big blank
  card is on screen from the start. Spin rolls every field like a slot machine, then they lock
  one by one — element type → period → the element (and its group) → the student — so the class
  can guess along; values still rolling only show options that fit the clues already locked.
  The finished card shows the fun fact with *Mark as tested* / *Absent*. The winner is drawn up
  front exactly like table mode, so the reveal never changes anyone's chance.
- **Teacher / student access**: a device that hasn't been unlocked only shows *Bảng tuần hoàn* and
  *Đoán nguyên tố* (what students open from the QR code). Tap **Giáo viên**, enter the teacher
  password once and that device stays unlocked; **Khóa** switches back to student view.
- **QR for students**: on *Bảng tuần hoàn* and *Đoán nguyên tố* (teacher only) — students scan it
  and get the same page on their phones. For a custom element set the link carries the set itself.
- **Question sets** (*Lớp học → Bộ câu hỏi*): write questions with optional audio (mp3), video
  (mp4) or a YouTube link. On *Trả lời câu hỏi* the floating **Câu hỏi** button (bottom-left)
  picks the set; after a student is picked, **Hiện câu hỏi** turns the winner card into the
  question — the name glides to the top-left, and for video / YouTube the popup grows to almost
  full screen. *Câu khác* draws another question; questions don't repeat until the set is used up.
  Audio/video files are stored in the browser (IndexedDB) on that computer only; the backup file
  keeps the text and YouTube links.
- **Question rounds**: next to the *Câu hỏi* button, **Bắt đầu vòng** starts a round with the chosen
  set. The question view has **Kiểm tra đáp án**, which reveals the answer saved with the question (text and/or audio, video or YouTube); questions or answers with video get a near-full-screen popup with everything else made small; then **✓ Trả lời đúng** / **✗ Trả lời sai**: grading marks the student,
  takes that question out of the round (the next spin only draws from the questions left) and
  plays fireworks for a right answer or a smoke-and-bubbles "fizzle" for a wrong one. *Câu khác*
  swaps the question without using it up. **Kết thúc vòng** (or answering the last question)
  shows the results — right/wrong counts, who answered what — with a CSV download. Rounds are
  saved, so a refresh doesn't lose them.
- **Team battle** (*Đấu đội*, top bar of *Trả lời câu hỏi*): split the class into 2–6 teams (random and balanced,
  click a name to move it, rename the teams; each team gets an element badge and colour — Natri, Clo, Oxi…). A
  scoreboard strip shows every team's score with a 👑 for the leader, a 🔥 streak counter and a floating "+10" when
  points land. Rules: *teams take turns* (the spin only lands on the team whose turn it is, skipping teams with nobody
  left), points per right answer (+5/+10/+20) and a streak bonus (+5 from the 3rd right answer in a row). Grading a
  question scores for the student's team; with no question set, the winner card gets *Trả lời đúng / sai* buttons for
  questions asked out loud. Click a team for ±1/±5 points, giving them the turn or undoing the last points.
  **🏆 Bảng xếp hạng** shows an animated podium, top students (MVP) and the latest points; **Kết thúc trận** crowns
  the winner with fireworks and keeps the result under *Các trận trước*. Battles are saved per class (they can run
  across several lessons) and included in the backup file. Logic: `src/battle.ts`.
- **3-D lab** (*Lab vô cơ*, *Lab hữu cơ*, *Hoá học*, *Vật lí*): every experiment stands on a real lab bench in a school
  lab room, with equipment modelled in Blender — test tubes in a wooden rack, stand and clamp, spirit lamp, gas
  burner with its hose, conical flask, burette on a white tile, and for physics an optical bench, a protractor disc
  with D-shaped blocks, a ray box and prism, a circuit board with AA cells, knife switch and meters whose needles
  move, a seesaw with slotted masses, a curved track, a loudspeaker, microphone and oscilloscope, and Sun–Earth–Moon
  in space lit only by the Sun. Glass refracts, flames and bulbs glow, the room is reflected in the glass. Physics
  labs have a **3D thực tế | Sơ đồ** switch (remembered on the device); the exact 2-D diagrams stay one tap away,
  and devices without WebGL get them automatically. The models are generated by the scripts in `tools/lab3d`.
  **🎥 Camera tự động** (on by default, a switch in the corner of every 3-D scene, remembered on the device): the
  camera glides in on whatever is happening — the drop falling into the tube, the bottom of the tube as the metal
  fizzes, the thermometer, the flame, the litmus paper at the mouth, the balance reading, the falling cube, the
  bulb that just lit — holds on the result, then eases back to the whole set-up. Dragging the view hands the camera
  to the teacher until the next step; "reduce motion" on the device keeps it still. Logic: `src/lab3d/autoCam.ts`.
- **Element sets** (*Lớp học → Bộ nguyên tố*): click elements on the table (or a whole group from
  the colour key, or "1–20") to build your own lists for *Đoán nguyên tố*.
- **Tabs**: *Trả lời câu hỏi* · *Bảng tuần hoàn* · *Đoán nguyên tố* · *Lab vô cơ* · *Lab hữu cơ* · *Hoá học* · *Vật lí* · *Lớp học*.
  Each tab has its own link (`/#/table`, `/#/guess`, `/#/inorganic`, `/#/lab`, `/#/chem`, `/#/physics`, `/#/classes`),
  so students can be sent straight to one.
- **Lab vô cơ** (inorganic chemistry lab, students can open it too, `/#/inorganic?bai=8-9`): the inorganic lessons of
  KHTN 8 and 9 (Kết nối tri thức), with the same five parts as *Lab hữu cơ* (*Phân tử*, *So sánh*, *Thí nghiệm*,
  *Ai phản ứng?* / *Phân loại*, *Luyện tập*):
  KHTN 8 *Bài 2* Phản ứng hoá học, *3* Mol và tỉ khối chất khí, *4* Dung dịch và nồng độ, *5* Định luật bảo toàn khối
  lượng và PTHH, *6* Tính theo PTHH, *7* Tốc độ phản ứng và chất xúc tác, *8* Acid, *9* Base. Thang pH, *10* Oxide,
  *11* Muối, *12* Phân bón hoá học; KHTN 9 *Bài 18* Tính chất chung của kim loại, *19* Dãy hoạt động hoá học, *20* Tách
  kim loại và hợp kim, *21* Phi kim và kim loại, *33* Hoá học vỏ Trái Đất, *34* Đá vôi, công nghiệp silicate, *35*
  Nhiên liệu hoá thạch, chu trình carbon. 83 experiments: metals racing in acid, sodium and potassium skating on
  water, sulfur, phosphorus, iron wool and sodium burning in gas jars, magnesium in the flame, thermite in a
  crucible, precipitates (Cu(OH)₂, BaSO₄, AgCl), CO₂ led into limewater, ammonia turning damp litmus at the mouth,
  thermometers for heat given out or taken in, a balance before and after pouring, gas balloons rising or sinking by
  molar mass, one mole of different substances side by side, a conductivity tester, MnO₂ relighting a glowing splint.
  The worksheet can add rows such as *Gốc acid*, *Loại oxide*, *Khối lượng mol* (worked out from the formula),
  *Độ tan*, *Loại phân*. Molecules include acids, bases, oxides, salts, fertilisers and crystal lattices (NaCl,
  Fe, Cu, Al, graphite, SiO₂).
- **Lab hữu cơ** (organic chemistry lab, students can open it too): every organic lesson of KHTN 9 (Kết nối tri thức,
  chapters 7–9) — *Bài 22* Giới thiệu về hợp chất hữu cơ, *23* Alkane, *24* Alkene, *25* Nguồn nhiên liệu,
  *26* Ethylic alcohol, *27* Acetic acid, *28* Lipid, *29* Glucose và saccharose, *30* Tinh bột và cellulose,
  *31* Protein, *32* Polymer. Pick the lesson at the top; the link remembers it (`/#/lab?bai=27`) and the teacher's
  **Chia sẻ** button shows a QR code for it. Each lesson gets the parts its data has:
  1. *Phân tử*: a 3-D ball-and-stick model (WebGL, three.js) — it turns by itself, drag to spin it, tap atoms;
     **Tìm nhóm –OH / –COOH / C=C / –CHO / –CO–NH–…** circles the functional group (fats show their long
     chains as R balls, as in (RCOO)₃C₃H₅),
     **Đếm nguyên tử** counts into the molecular formula, and it morphs into the structural formula.
  2. *So sánh*: a worksheet table comparing related molecules (e.g. butane · isobutane · cyclobutane for chain types,
     ethane · ethylene · propylene, glucose · saccharose) with the lesson's column hidden as "……" — tap a cell to reveal it.
  3. *Độ cồn* (Bài 26): pour ethanol and water into a beaker; *Thử thách* asks "add how much water for 25°?"
     or "make 200 mL of 60°" and shows the worked solution.
  4. *Thí nghiệm*: 3-D experiments (WebGL) — glassware and a stand on a lit bench with shadows, particle flames that
     light the scene, rising bubbles, falling and dissolving solids, drops, indicator paper and an inflating balloon — burning, sodium (+ burning splint "pop"), fermentation, litmus,
     Mg, CuO with heating, NaOH + phenolphthalein, limestone, limewater, a gas burner (methane, butane, ethylene;
     a yellow sooty flame when air is short), bromine water, saponification, the silver mirror, starch + iodine,
     egg white and milk setting, and a chain animation for polymerisation (ethylene → PE, propylene → PP) and
     hydrolysis (starch → glucose, protein → amino acids). Products stay **?** until the reaction plays.
  5. *Ai phản ứng?* / *Phân loại*: the class picks which substances react (e.g. Zn, KOH, ZnO, NaCl, MgCO₃, Cu), or
     sorts cards (organic or not, hydrocarbon or derivative, alkane, fossil fuel, foods rich in fat / starch /
     protein, natural or synthetic polymer, safe fuel and 5R habits), then **Kiểm tra** shows right/wrong with
     equations or reasons.
  6. *Luyện tập*: true/false and A–D questions from the lesson plan, filterable by *Tiết 1/2/3*, with sounds and a
     score (keys Đ/S or A–D, Space = next). Teachers get **🎯 Đưa vào "Trả lời câu hỏi"**, which saves the
     questions as a question set and selects it, so the spin picks who answers.

### Adding an organic chemistry lesson

Lessons are plain data in `src/data/organic/` — no component code needed:

1. Copy a file in `lessons/` (e.g. `bai27-acetic-acid.ts`) and change the content
   (title, facts, reactions, `whoReacts`, quiz). Types and comments are in `types.ts`.
2. If the lesson's molecule isn't in `molecules.ts` yet, add it there (atoms with `p: [x, y, z]` in Å for the
   3-D model and x/y in a 640 × 400 box for the structural formula, bonds with `2`/`3` for double/triple bonds,
   and the functional group to circle).
   Already there: methane, ethane, propane, butane, isobutane, cyclobutane, ethylene, propylene, acetylene,
   vinyl chloride, methyl alcohol, ethylic alcohol, acetic acid, glycerol, a fat (with R groups), glucose (chain
   and ring), saccharose, glycine and a dipeptide.
3. Import it in `src/data/organic/index.ts` and add it to `LESSONS`.
4. Run `npx tsx scripts/check-organic.ts`: it checks every molecule's bonds (C has 4, O 2…) and formula, that every
   equation balances, and that quiz answers and periods are valid.

### Adding an inorganic chemistry lesson

Same idea, in `src/data/inorganic/`: copy a file in `lessons/` (ids look like `8-10` or `9-19`), import it in
`index.ts` and run `npx tsx scripts/check-inorganic.ts` (formulas match their atoms, every equation balances with
the smallest coefficients, scene colours are real colours, worksheet rows have a value for every column, quiz answers
and periods are valid). The ball-and-stick models in `molecules.ts` are generated by `tools/chem/inorg_mols.py`
(RDKit; run it with `python3 tools/chem/inorg_mols.py` after adding a SMILES line). Extra scene kinds for inorganic
experiments: `race` (2–3 tubes side by side, gas rate and dissolving speed per tube, optional glowing splint), `trough`
(Na, K on water with phenolphthalein), `fire` (gas jar with a deflagrating spoon, tongs in a burner flame, or a
crucible), `conduct`, `scale`, `balloons` and `samples`; the `tube` scene also takes a `precipitate`, a `thermo`
meter, a `pipe` to a second tube, `paper` at the mouth, a glowing-splint test and a dry solid that changes colour.

The lab tab loads three.js on demand (its own chunk), so the other tabs stay light. Experiments are described, not drawn: a `tube` scene takes a liquid (colour before/after), an optional solid
(`pellet`, `ribbon`, `powder`, `chunk`), drops from a dropper, indicator paper, heating, bubbles and a splint test;
`burn` (spirit lamp, dish or gas burner, optionally `sooty`) and `ferment` cover burning and fermentation, and
`chain` shows units joining into a polymer or a chain breaking into its units. Sorting games use `whoReacts` with
`yes` / `no` labels and card labels in both languages.
- **Góc Hoá học** (*Hoá học* tab, `/#/chem`, students can open it too; the teacher's **Chia sẻ** button shows a QR
  code for the menu or for one activity, e.g. `/#/chem?tool=balance`). Seven activities, each loaded on demand:
  1. *Cân bằng phương trình*: ▲ ▼ coefficients in front of each substance, a live atom-count table that turns green
     when both sides match, hints, three levels (73 equations: every equation in the app plus KHTN 8–9 extras).
     Balanced but not the smallest numbers is caught ("divide by 2").
  2. *Ghép ion*: a cation and an anion (Na⁺, NH₄⁺, Fe³⁺… / Cl⁻, SO₄²⁻, PO₄³⁻…); choose how many of each until the
     charge is 0, then pick the name from look-alikes (sulfate / sulfite / sulfide, iron(II) / iron(III)); shows
     whether it dissolves, from the solubility table.
  3. *Lắp ráp phân tử*: place C, H, O on a grid, tap a bond for single → double → triple; every valence must be used.
     The build is compared with the real structure, so CH₃–O–CH₃ for C₂H₆O is called out as an isomer. Right answers
     turn into the lab's 3-D model.
  4. *Dãy hoạt động kim loại*: Mg, Al, Zn, Fe, Cu, Ag × HCl, H₂SO₄, CuSO₄, AgNO₃, FeSO₄, ZnCl₂. The class predicts,
     then the 3-D tube plays it (bubbles + splint pop for acids, colour changes for salts); the balanced equation,
     what you see and why all come from the series K Na Ca Mg Al Zn Fe Pb (H) Cu Ag Au. A results grid fills in.
  5. *Acid – base & pH*: HCl, vinegar, NaOH, salt water or pure water; litmus, phenolphthalein or universal
     indicator; add drops / 1 mL / 5 mL of NaOH or HCl. pH comes from the real charge balance (acetic acid with
     Ka = 1.8·10⁻⁵), with a pH meter, a titration curve and a "neutralise it" challenge.
  6. *Tính theo phương trình*: a new problem every time (metal + acid → H₂ volume or salt mass, burning, CaCO₃,
     ethanol, Zn + CuSO₄, neutralisation volumes) with the 3-step solution revealed one step at a time. Gas
     volumes use 24.79 L/mol (25 °C, 1 bar); masses use the textbook's rounded atomic masses.
  7. *Xu hướng bảng tuần hoàn*: opens the smart periodic table in trend mode (below).

  The logic is in `src/chem/` (`formula.ts` parses formulas, balances equations and builds ionic formulas;
  `data.ts` holds the equations, ions, solubility, metals and trend values; `ph.ts` the pH maths; `stoich.ts` the
  problem generator). `npx tsx scripts/check-practice.ts` checks all of it: every equation balanced, pH against
  textbook values, and 6,000 generated calculation problems recomputed independently.
- **Góc Vật lí** (*Vật lí* tab, for students and the projector): the physics strand of KHTN 6–9, as hands-on
  simulations. Each opens from the menu or a link (`/#/physics?tool=lens`), and the teacher can show a QR for any one.
  1. *Thấu kính & ảnh* (lớp 9): drag the object in front of a converging or diverging lens, change f and h; the three
     key rays are drawn and the image appears, with real/virtual, upright/inverted, bigger/smaller and d′, h′ from
     1/f = 1/d + 1/d′. One-tap positions: beyond 2f, at 2f, between f and 2f, at F, inside f (with camera / projector /
     magnifier uses).
  2. *Khúc xạ & lăng kính* (lớp 9): drag a laser across air / water / glass / diamond; shows i, r, sin i / sin r,
     bending toward or away from the normal, the critical angle and total internal reflection. Prism mode splits white
     light into 7 colours with real crown-glass indices (the gap between colours is drawn wider, and says so).
  3. *Sóng âm* (lớp 7): plays a real tone (40–2000 Hz, quiet by default) and draws its wave; higher frequency → higher
     pitch, bigger amplitude → louder; period, a guitar timbre, and the hearing range (infrasound / ultrasound, elephant,
     dog, bat).
  4. *Mạch điện* (lớp 8–9): series, parallel or mixed; battery 1.5–12 V, switch K, ammeter, a voltmeter on whichever
     part you tap; bulbs glow by their power and burn out above twice their rating; add or remove bulbs and resistors.
     Every reading comes from Ohm's law, with a table of R, U, I, P for each part.
  5. *Năng lượng* (lớp 8–9): a ball rolls in a half-pipe; bars show potential, kinetic and (with friction) heat
     energy, and the total stays constant.
  6. *Nổi hay chìm?* (lớp 8): pick a 10 cm cube (cork … gold) and a liquid (oil, water, salt water, mercury); the
     class guesses, then it drops; P and F_A arrows, how much is under water, and surprises like iron floating on mercury.
  7. *Cân bằng đòn bẩy* (lớp 8): place weights on a seesaw to balance it (moment = F·d), two levels plus free play.
  8. *Mặt Trời & Mặt Trăng* (lớp 6–7): day and night as the Earth turns (sun rises in the East), and the Moon's phases
     through a lunar month with the lunar day (Rằm, Trung thu).
  9. *Luyện giải bài tập*: a new numeric problem every time (speed, echo, density, pressure, Archimedes, levers, work,
     power, energy, Ohm, series / parallel, kWh bills, transformers, refraction), filtered by grade, with the steps
     revealed one at a time and answers accepted within rounding.

  The maths is in `src/physics/math.ts` (g = 10 N/kg, P = 10·m, d = 10·D as in the textbook) and
  `src/physics/problems.ts`; `npx tsx scripts/check-physics.ts` checks the lens, refraction, circuit, floating,
  lever, Moon-phase and energy maths against hand-worked values and recomputes 8,000 generated problems.
- **Trend modes on the periodic table** (*Xem theo: Nhóm nguyên tố · Bán kính · Độ âm điện · Năng lượng ion hoá*, at the
  top of *Bảng tuần hoàn*): the same table recoloured by atomic radius (with balls sized by the radius),
  electronegativity or first ionisation energy, with each value on its tile. Switching flips every tile over in order
  of its value, so the colour scale visibly "fills up" from low to high; the gap at the top of the table shows the
  scale and the direction across a period / down a group, with one line on why underneath. Tooltips and the element
  card show the values (the card highlights the one on screen). The link remembers the mode (`/#/table?trend=en`).
  Data covers Z 1–86 (`src/data/trends.ts`, sources listed there); period 7 and its f-block are marked
  "no data". On phones the switch shrinks to icons with the active mode's name.
- **Smart periodic table** (*Bảng tuần hoàn thông minh*, for students): click any element for
  its name with IPA (phiên âm) and an English pronunciation button — UK or US accent, normal or
  slow (browser voices), a 3-D stage (WebGL, loaded on demand) with two views — *Nguyên tử*: a nucleus of
  protons and neutrons with electrons orbiting on tilted shells (drag to turn), and *Ngoài đời*: what the element
  looks like in real life (a lump or bar of metal, crystals, powder, a glowing gas tube, a liquid, mercury beads…)
  with one line on where students meet it (`src/data/looks.ts`) — p⁺/n⁰/e⁻ counts and electrons per shell,
  atomic number, mass, period/group, state at 25 °C, electron configuration, fun fact and key
  equations (with conditions like t°, xt). Search by symbol, English or Vietnamese name or
  number (accents optional); click the colour key to filter by group; ← → moves between elements.
- **Guess the element** (*Đoán nguyên tố*): 9 clues from hard to easy — type, state, period,
  group, electron configuration, mass, fun fact (name hidden), atomic number, first letter.
  10 points minus one per clue; a wrong guess opens the next clue. Guesses accept symbol,
  English/Vietnamese name (with or without accents) or number. Four levels (1–20, 1–36,
  1–86, all). Space = next clue.
- **Winner card**: element tile, student name, a fun fact, all of the student's elements,
  and three actions:
  *Mark as tested*, *Spin again*, *Absent — skip* (skips them for the rest of the session).
- **Tested last time**: students marked as tested sit out until the marks are cleared.
  When everyone has had a turn, the app offers to start a new round.
- **Element tooltips**: hover any element for its name, group, mass, period/group and the
  student who owns it (and whether they were tested or are absent).
- **Smart list import**: press *Import a list*, or just Ctrl+V anywhere on the class page.
  Paste cells from Excel / Google Sheets, a list from Word or Zalo, or drop a .csv / .txt
  file. It detects the header row and which columns hold the name (joins *Họ đệm* + *Tên*),
  skips STT / ID / date / gender columns, fixes ALL-CAPS names, strips numbering and flags
  duplicates — with a live preview before adding.
- **Class manager**: create, rename and delete classes; reorder, edit and remove students;
  tick or untick "tested last time" by hand.
- **Backup**: everything is saved in the browser (localStorage). Export or import a JSON
  file to move the classes to another computer.
- **Vietnamese / English**: switch with the VI | EN toggle on the class page; the choice is remembered.
  Vietnamese shows IUPAC names as in the new textbooks, plus the familiar name where there
  is one (e.g. *Iron (sắt)*), and groups the Vietnamese-textbook way (*Nhóm VIIIB*).
- **Always fits the screen**: the table scales to the window; nothing scrolls the page
  (the student list scrolls inside its own box).
- Screens slide between each other, and switching *Bảng ⇄ Thẻ bí ẩn* animates too: the old
  view shrinks away, the table's elements fly in as a wave from H, or the card flips in
  (View Transitions API, with a fallback).
- Vietnamese by default; credit *Thực hiện bởi thầy Lê Quang Quí* floats in the bottom-right.
- Chalk-styled dropdowns, switches and checkboxes instead of the browser defaults.
- Sound effects with a mute toggle; respects "reduce motion".

## Performance on old devices

- **Đồ hoạ 3D** (*Lớp học*, left column): *Tự động / Nhẹ / Đầy đủ*. Auto looks at the device (cores, memory, GPU name,
  phone) and, if a 3-D canvas still cannot hold ~30 fps, switches the whole app to *Nhẹ* and remembers it on that
  device. *Nhẹ* = pixel ratio 1, no shadows or antialiasing, 30 fps, fewer particles, still thumbnails. A link with
  `?q=low` or `?q=high` forces it once (`src/perf.ts`).
- 3-D canvases pause when the tab is hidden or the canvas is scrolled out of view.
- The 3-D lab assets (`public/lab3d`, about 1.4 MB in all: kits ~0.8 MB meshopt-compressed, room panorama 0.4 MB,
  planet maps 0.2 MB) download once, the first time a lab opens, and are cached. *Nhẹ* swaps the refracting glass for
  plain see-through glass and turns off the glow (bloom) and shadows.
- Students' phones only download the table and the game: the teacher screens, the QR code library, the organic lab and
  three.js are separate chunks loaded when first used.

## Phones

- **Rotate button** (top bar, on touch devices held upright, also under the periodic table): shows the app in landscape. On Android it uses real fullscreen + orientation lock; on iPhone (which can't lock) the whole app is rotated 90° in place, with media queries, `vh/vw` and 3-D touches remapped (`src/rotate.ts`). Tap again to go back. Turning the phone physically also works.
- **3-D quality**: phones are no longer treated as low-end by default (they usually show one model at a time), and canvases render at up to 2× pixel ratio. The frame-rate watchdog still drops a struggling phone to low quality automatically.
- Layouts: element popup goes side-by-side in landscape; the lab puts experiment chips in a row with the 3-D scene first.

## Run it locally

```bash
pnpm install
pnpm dev
```

## Site address & SEO

The live address is used for the search/sharing tags, `robots.txt` and `sitemap.xml`.
Default: `https://lequangqui-classroom.vercel.app`. To use a different one (or your own
domain), set **`VITE_SITE_URL`** in Vercel → *Project → Settings → Environment Variables*
(no trailing slash), then redeploy.

Included: Vietnamese title/description/keywords, a share image for Zalo/Facebook
(`public/og-image.png`, 1200×630), structured data (schema.org `WebApplication`), app icons and a
web manifest (students can "Add to Home Screen" — it opens on the periodic table), and a
per-tab browser title. After the first deploy, add the site in Google Search Console and submit
`/sitemap.xml`.

## Teacher password

Default: **`thayqui2026`** (capitals, spaces and accents don't matter — "Thầy Quí 2026" works too).

Change it for the live site in Vercel → *Project → Settings → Environment Variables*:
add `VITE_TEACHER_PIN` = your password, then redeploy. Locally, put `VITE_TEACHER_PIN=...` in a
`.env.local` file. Only a hash of the password is built into the app, and changing it locks every
device again.

Note: this keeps students out of the teacher screens on their own phones; it is not bank-grade
security. Without a Google sign-in, class lists only live in that browser.

## Teacher accounts (Google sign-in)

Teachers can sign in with their Gmail (*Giáo viên → Đăng nhập bằng Google*). Each teacher then gets
their own private account: classes, students, spin settings, question sets, element sets, running
rounds and team battles, and battle history are saved to it automatically and open on any computer,
phone or projector PC they sign in on. The password still works as before for using the app without
an account (it shows that browser's own data).

- **Moving what's already on a computer:** the first time a teacher signs in on a device, a list of
  the classes and sets saved in that browser appears with checkboxes (the sample class is unticked).
  Ticked items are copied into the account, together with each class's round, battle and history.
  Nothing is deleted from the device. The list can be opened again any time from the account menu
  (top right) or *Lớp học → Chuyển dữ liệu từ máy này*; items already in the account are marked and
  replace the account's copy if ticked.
- **Saving:** changes save about a second after they're made (the dot by the teacher's name is
  yellow while saving, green when saved). Without internet the app keeps working and uploads
  when the connection is back. Two devices signed in to the same account update each other live
  (if both edit at the same moment, the later save wins).
- **Signing out** (account menu) removes the account's data from that device, so it's safe on a
  shared school computer.
- Uploaded audio / video files still stay on the device they were added on; YouTube links travel
  with the questions.
- Students never sign in, and their phones never download the sign-in code.

Without the Firebase settings below the sign-in button doesn't appear and everything works as before.

### Setting it up (once, about 10 minutes, free)

1. Go to <https://console.firebase.google.com>, sign in with your Google account and click
   **Create a project** (e.g. `lop-khtn-thay-qui`). Google Analytics isn't needed.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, choose a support
   email, **Save**.
3. Still in Authentication: **Settings → Authorized domains → Add domain**, add your site address
   without `https://` (e.g. `lequangqui-classroom.vercel.app`, and any custom domain). `localhost` is
   already there for testing.
4. **Build → Firestore Database → Create database**: pick a location close to you
   (e.g. `asia-southeast1` (Singapore)), start in **production mode**.
5. In Firestore, open the **Rules** tab, replace everything with the contents of
   [`firestore.rules`](firestore.rules) and click **Publish**. This is what keeps each teacher's
   data private.
6. **Project settings** (gear icon) → **Your apps → Web (`</>`)**, give it a name, register (no
   Hosting needed). Copy the four values from the `firebaseConfig` it shows.
7. In Vercel → *Project → Settings → Environment Variables*, add:

   | Name | Value from `firebaseConfig` |
   | --- | --- |
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

   then **Deployments → ⋯ → Redeploy**. For your own computer, put the same lines in `.env.local`
   (see `.env.example`).

These values aren't secret (they're in every Firebase web app); the security rules from step 5 are
what protect the data. The free Spark plan is far more than a school needs: each save is one small
write.

To see the data: Firebase console → Firestore → `teachers` (one document per teacher, named by their
account id, showing their email and number of classes).

## Deploy to Vercel

1. Push this folder to GitHub.
2. In Vercel, **Add New → Project** and import the repo.
3. Vercel detects Vite automatically (build: `npm run build`, output: `dist`). Click **Deploy**.

No server is needed; environment variables are optional (teacher password, and the Firebase
settings for Google sign-in, see above). The app uses hash URLs (`#/classes`), so no rewrite
rules are needed either.

## Project layout

```
src/
  data/elements.ts          118 elements: symbol, name, mass, group, position, fun fact (EN)
  data/facts.vi.ts          Vietnamese fun facts and traditional names
  data/chem.ts              electron configurations, states, equations, guess matching
  data/trends.ts            radius, electronegativity, ionisation energy (Z 1–86) for the trend modes
  speech.ts                 English pronunciation, UK / US voices (Web Speech API)
  data/pronunciation.ts     IPA (UK + US) for all 118 names
  pin.ts                    teacher password hashing (shared with vite.config.ts)
  media.ts                  IndexedDB storage for question audio/video, YouTube link parsing
  i18n.tsx                  VI/EN strings, language toggle
  store.ts                  classes & students, saved to localStorage
  battle.ts                 team battle: scores, streaks, turns, ranking
  smartImport.ts            turns pasted sheets / lists / CSV into clean names
  sound.ts                  tiny Web Audio tick / lock / win sounds
  util.ts                   random helpers, Space-key handling
  components/
    PeriodicTable.tsx       the table grid
    SpinScreen.tsx          spin animation, Space shortcut, landed banner
    WinnerModal.tsx         the fun-fact popup
    ExploreScreen.tsx       smart periodic table tab
    ElementDetail.tsx       element card: facts, pronunciation, equations
    GuessScreen.tsx         guess-the-element game
    chemText.tsx            formulas with subscripts, configurations, equations
    BohrAtom.tsx            animated Bohr model
    ElementSetsPanel.tsx    teacher's element sets editor
    QrDialog.tsx            QR code for students
    PinDialog.tsx           teacher password prompt
    QuestionSetsPanel.tsx   question-set editor (text, mp3, mp4, YouTube)
    QuestionPicker.tsx      floating question-set button on the spin screen
    QuestionStage.tsx       the question view (name top-left, question, media)
    MediaView.tsx           audio / video / YouTube player
    Celebration.tsx         fireworks (correct) / fizzle (wrong) overlay
    RoundSummary.tsx        end-of-round results + CSV
    CardMode.tsx            mystery card: slot-machine reveal, clue by clue
    BattleSetup.tsx         team battle: split the class, names, rules
    TeamScoreboard.tsx      live team scores under the title
    Leaderboard.tsx         podium, top students, past battles
    ClassesScreen.tsx       class & student manager
    ImportDialog.tsx        paste / drop a class list with live preview
    controls.tsx            chalk dropdown and switch
    AccountMenu.tsx         signed-in teacher's chip: save status, move data, sign out
    ImportLocalDialog.tsx   pick which classes / sets on this device go into the account
  cloud/                    teacher accounts: Google sign-in, saving to Firestore, moving local data
  chem/                     Hoá học tab: games, labs, formula parser, pH and problem maths
  physics/                  Vật lí tab: lens, refraction, sound, circuits, energy, floating, lever, Sun & Moon, trainer
  physics/scenes/           the 3-D views of the physics labs (driven by the same state as the 2-D diagrams)
  lab3d/                    3-D lab stage: asset loading, room backdrop, glass, bloom, LabCanvas, picking helpers,
                            the auto camera (autoCam.ts) and its 🎥 switch
  data/organic/             Lab hữu cơ lessons, molecules, and the lesson types shared by both labs
  data/inorganic/           Lab vô cơ lessons (KHTN 8–9) and generated molecules
  components/organic/       the lab screen (both labs) and its 3-D scenes (scene/kit, organic, inorganic)
  index.css                 chalkboard theme
public/lab3d/               Blender-made kits (GLB), lab-room panorama, planet maps
tools/lab3d/                the Blender scripts that make them (see tools/lab3d/README.md)
tools/chem/inorg_mols.py    makes src/data/inorganic/molecules.ts from SMILES with RDKit
```

## Checking the chemistry data

```bash
npx tsx scripts/check-chem.ts
npx tsx scripts/check-organic.ts
npx tsx scripts/check-inorganic.ts
```

Checks that every electron configuration and shell list adds up to Z electrons, that every
equation is balanced, that all 118 elements have IPA, and that typed guesses ("Fe", "sắt", "sat", "iron", "26") resolve correctly.

## Checking the physics maths

```bash
npx tsx scripts/check-physics.ts
```

Checks thin-lens images, refraction and critical angles, series / parallel / mixed circuits (power in = power out),
floating fractions, lever balance, Moon phases, energy conservation, and recomputes 8,000 generated problems.

## Checking the account logic

```bash
npx tsx scripts/check-cloud.ts
```

Checks that saving to the account record and reading it back loses nothing (battle history is
stored per class), and that moving this device's classes into an account copies the right things:
picked classes with their round / battle / history, settings only into a fresh account, same id
replaces, nothing changed that wasn't picked.
