"""Run: python3 tools/chem/inorg_mols.py (needs: pip install rdkit numpy).
Ball-and-stick data for the inorganic lab (src/data/inorganic/molecules.ts), from SMILES with RDKit,
plus small crystal lattices built by hand. Same shape as the organic molecules."""
import json, math, itertools
from rdkit import Chem
from rdkit.Chem import AllChem, rdDepictor
import numpy as np
from rdkit import RDLogger
RDLogger.DisableLog('rdApp.*')
rdDepictor.SetPreferCoordGen(True)

def G(smarts, vi, en, nvi, nen, pick=None, withH=False):
    return dict(smarts=smarts, label=(vi, en), note=(nvi, nen), pick=pick, withH=withH)

OH = lambda n_vi='', n_en='': G('[OX2;!$(O[#6,#16,#7,#15])][H]', 'nhóm –OH (hydroxide)' + n_vi, '–OH group (hydroxide)' + n_en,
    'Base gồm nguyên tử kim loại liên kết với nhóm hydroxide –OH. Khi tan trong nước, base tạo ra ion OH⁻ — chính ion này làm quỳ tím hoá xanh, phenolphthalein hoá hồng.',
    'A base is a metal atom joined to hydroxide –OH groups. Dissolved in water it gives OH⁻ ions — these turn litmus blue and phenolphthalein pink.')

SPECS = [
 # acids
 dict(id='hcl', smi='Cl', vi='Hydrochloric acid (HCl)', en='Hydrochloric acid (HCl)', formula='HCl', condensed='H–Cl', elements='H, Cl',
      group=G('[Cl]', 'gốc acid –Cl (chloride)', 'acid radical –Cl (chloride)', 'Bỏ nguyên tử H đi, phần còn lại là gốc acid. HCl có 1 nguyên tử H; trong nước nó tạo ra ion H⁺ và ion Cl⁻.', 'Take away the H and what is left is the acid radical. HCl has one H; in water it gives H⁺ and Cl⁻ ions.')),
 dict(id='h2so4', smi='OS(=O)(=O)O', vi='Sulfuric acid', en='Sulfuric acid', formula='H2SO4', condensed='(HO)2SO2', elements='H, S, O',
      group=G('[OX2]S(=O)(=O)[OX2]', 'gốc acid =SO4 (sulfate)', 'acid radical =SO4 (sulfate)', 'Hai nguyên tử H gắn vào gốc acid =SO4 qua nguyên tử O. Trong nước, H2SO4 tạo ra 2 ion H⁺ và ion SO4²⁻.', 'Two H atoms are joined to the =SO4 radical through O atoms. In water H2SO4 gives 2 H⁺ ions and an SO4²⁻ ion.')),
 dict(id='hno3', smi='O[N+](=O)[O-]', vi='Nitric acid', en='Nitric acid', formula='HNO3', condensed='HO–NO2', elements='H, N, O',
      group=G('[OX2][N+](=O)[O-]', 'gốc acid –NO3 (nitrate)', 'acid radical –NO3 (nitrate)', 'Một nguyên tử H gắn vào gốc acid –NO3. Trong nước, HNO3 tạo ra ion H⁺ và ion NO3⁻.', 'One H atom is joined to the –NO3 radical. In water HNO3 gives H⁺ and NO3⁻ ions.')),
 dict(id='h3po4', smi='OP(=O)(O)O', vi='Phosphoric acid', en='Phosphoric acid', formula='H3PO4', condensed='(HO)3PO', elements='H, P, O',
      group=G('[OX2]P(=O)([OX2])[OX2]', 'gốc acid ≡PO4 (phosphate)', 'acid radical ≡PO4 (phosphate)', 'Ba nguyên tử H gắn vào gốc acid ≡PO4. Trong nước, H3PO4 tạo ra ion H⁺ và ion phosphate.', 'Three H atoms are joined to the ≡PO4 radical. In water H3PO4 gives H⁺ ions and phosphate ions.')),
 # bases
 dict(id='naoh', smi='O[Na]', vi='Sodium hydroxide', en='Sodium hydroxide', formula='NaOH', condensed='Na–O–H', elements='Na, O, H', group=OH()),
 dict(id='koh', smi='O[K]', vi='Potassium hydroxide', en='Potassium hydroxide', formula='KOH', condensed='K–O–H', elements='K, O, H', group=OH()),
 dict(id='caoh2', smi='O[Ca]O', vi='Calcium hydroxide', en='Calcium hydroxide', formula='Ca(OH)2', condensed='HO–Ca–OH', elements='Ca, O, H', group=OH(' — có 2 nhóm', ' — two of them')),
 dict(id='cuoh2', smi='O[Cu]O', vi='Copper(II) hydroxide', en='Copper(II) hydroxide', formula='Cu(OH)2', condensed='HO–Cu–OH', elements='Cu, O, H', group=OH(' — có 2 nhóm', ' — two of them')),
 dict(id='feoh3', smi='O[Fe](O)O', vi='Iron(III) hydroxide', en='Iron(III) hydroxide', formula='Fe(OH)3', condensed='Fe(OH)3', elements='Fe, O, H', group=OH(' — có 3 nhóm', ' — three of them')),
 dict(id='mgoh2', smi='O[Mg]O', vi='Magnesium hydroxide', en='Magnesium hydroxide', formula='Mg(OH)2', condensed='HO–Mg–OH', elements='Mg, O, H', group=OH(' — có 2 nhóm', ' — two of them')),
 # oxides
 dict(id='h2o', smi='O', vi='Nước', en='Water', formula='H2O', condensed='H–O–H', elements='H, O'),
 dict(id='cao', smi='[Ca]=O', vi='Calcium oxide (vôi sống)', en='Calcium oxide (quicklime)', formula='CaO', condensed='Ca=O', elements='Ca, O'),
 dict(id='na2o', smi='[Na]O[Na]', vi='Sodium oxide', en='Sodium oxide', formula='Na2O', condensed='Na–O–Na', elements='Na, O'),
 dict(id='mgo', smi='[Mg]=O', vi='Magnesium oxide', en='Magnesium oxide', formula='MgO', condensed='Mg=O', elements='Mg, O'),
 dict(id='cuo', smi='[Cu]=O', vi='Copper(II) oxide', en='Copper(II) oxide', formula='CuO', condensed='Cu=O', elements='Cu, O'),
 dict(id='fe2o3', smi='O=[Fe]O[Fe]=O', vi='Iron(III) oxide', en='Iron(III) oxide', formula='Fe2O3', condensed='O=Fe–O–Fe=O', elements='Fe, O'),
 dict(id='al2o3', smi='O=[Al]O[Al]=O', vi='Aluminium oxide', en='Aluminium oxide', formula='Al2O3', condensed='O=Al–O–Al=O', elements='Al, O'),
 dict(id='co2', smi='O=C=O', vi='Carbon dioxide', en='Carbon dioxide', formula='CO2', condensed='O=C=O', elements='C, O'),
 dict(id='co', smi='[C-]#[O+]', vi='Carbon monoxide', en='Carbon monoxide', formula='CO', condensed='C≡O', elements='C, O'),
 dict(id='so2', smi='O=S=O', vi='Sulfur dioxide', en='Sulfur dioxide', formula='SO2', condensed='O=S=O', elements='S, O'),
 dict(id='so3', smi='O=S(=O)=O', vi='Sulfur trioxide', en='Sulfur trioxide', formula='SO3', condensed='SO3', elements='S, O'),
 dict(id='p2o5', smi='O=P(=O)OP(=O)=O', vi='Diphosphorus pentoxide', en='Diphosphorus pentoxide', formula='P2O5', condensed='O2P–O–PO2', elements='P, O'),
 dict(id='mno2', smi='O=[Mn]=O', vi='Manganese dioxide', en='Manganese dioxide', formula='MnO2', condensed='O=Mn=O', elements='Mn, O'),
 # salts
 dict(id='caco3', smi='O=C1O[Ca]O1', vi='Calcium carbonate (đá vôi)', en='Calcium carbonate (limestone)', formula='CaCO3', condensed='CaCO3', elements='Ca, C, O',
      group=G('O=C(O)O', 'gốc acid =CO3 (carbonate)', 'acid radical =CO3 (carbonate)', 'Muối gồm kim loại (Ca) và gốc acid (=CO3). Gặp acid mạnh, gốc carbonate giải phóng khí CO2.', 'A salt is a metal (Ca) joined to an acid radical (=CO3). With a strong acid the carbonate gives off CO2 gas.')),
 dict(id='cuso4', smi='O=S1(=O)O[Cu]O1', vi='Copper(II) sulfate', en='Copper(II) sulfate', formula='CuSO4', condensed='CuSO4', elements='Cu, S, O',
      group=G('O=S(=O)(O)O', 'gốc acid =SO4 (sulfate)', 'acid radical =SO4 (sulfate)', 'Muối CuSO4 gồm kim loại Cu liên kết với gốc acid =SO4. Dung dịch có màu xanh lam của ion Cu²⁺.', 'CuSO4 is copper joined to the =SO4 radical. Its solution is blue from the Cu²⁺ ions.')),
 dict(id='baso4', smi='O=S1(=O)O[Ba]O1', vi='Barium sulfate', en='Barium sulfate', formula='BaSO4', condensed='BaSO4', elements='Ba, S, O',
      group=G('O=S(=O)(O)O', 'gốc acid =SO4 (sulfate)', 'acid radical =SO4 (sulfate)', 'BaSO4 là muối không tan: nó lắng xuống thành kết tủa trắng.', 'BaSO4 does not dissolve: it settles as a white precipitate.')),
 dict(id='na2so4', smi='[Na]OS(=O)(=O)O[Na]', vi='Sodium sulfate', en='Sodium sulfate', formula='Na2SO4', condensed='Na2SO4', elements='Na, S, O',
      group=G('O=S(=O)(O)O', 'gốc acid =SO4 (sulfate)', 'acid radical =SO4 (sulfate)', 'Hai nguyên tử Na thay cho hai nguyên tử H của acid H2SO4.', 'Two Na atoms take the place of the two H atoms of H2SO4.')),
 dict(id='agcl', smi='Cl[Ag]', vi='Silver chloride', en='Silver chloride', formula='AgCl', condensed='Ag–Cl', elements='Ag, Cl',
      group=G('[Cl]', 'gốc acid –Cl (chloride)', 'acid radical –Cl (chloride)', 'AgCl không tan, tạo kết tủa trắng — dùng để nhận ra ion chloride.', 'AgCl does not dissolve and forms a white precipitate — the test for chloride.')),
 dict(id='agno3', smi='[Ag]O[N+](=O)[O-]', vi='Silver nitrate', en='Silver nitrate', formula='AgNO3', condensed='AgNO3', elements='Ag, N, O',
      group=G('O[N+](=O)[O-]', 'gốc acid –NO3 (nitrate)', 'acid radical –NO3 (nitrate)', 'Muối nitrate đều tan trong nước.', 'All nitrates dissolve in water.')),
 dict(id='kno3', smi='[K]O[N+](=O)[O-]', vi='Potassium nitrate', en='Potassium nitrate', formula='KNO3', condensed='KNO3', elements='K, N, O',
      group=G('O[N+](=O)[O-]', 'gốc acid –NO3 (nitrate)', 'acid radical –NO3 (nitrate)', 'KNO3 cung cấp cả K và N cho cây: một loại phân bón hỗn hợp.', 'KNO3 gives plants both K and N: a compound fertiliser.')),
 dict(id='kcl', smi='Cl[K]', vi='Potassium chloride', en='Potassium chloride', formula='KCl', condensed='K–Cl', elements='K, Cl'),
 dict(id='fecl3', smi='Cl[Fe](Cl)Cl', vi='Iron(III) chloride', en='Iron(III) chloride', formula='FeCl3', condensed='FeCl3', elements='Fe, Cl'),
 dict(id='bacl2', smi='Cl[Ba]Cl', vi='Barium chloride', en='Barium chloride', formula='BaCl2', condensed='Cl–Ba–Cl', elements='Ba, Cl'),
 dict(id='feso4', smi='O=S1(=O)O[Fe]O1', vi='Iron(II) sulfate', en='Iron(II) sulfate', formula='FeSO4', condensed='FeSO4', elements='Fe, S, O'),
 dict(id='znso4', smi='O=S1(=O)O[Zn]O1', vi='Zinc sulfate', en='Zinc sulfate', formula='ZnSO4', condensed='ZnSO4', elements='Zn, S, O'),
 dict(id='nh4cl', smi='[NH4+].[Cl-]', vi='Ammonium chloride', en='Ammonium chloride', formula='NH4Cl', condensed='NH4Cl', elements='N, H, Cl',
      group=G('[NH4+]', 'ion ammonium NH4⁺', 'ammonium ion NH4⁺', 'Trong muối ammonium, ion NH4⁺ đứng ở vị trí của kim loại. Đun với base, nó giải phóng khí NH3 mùi khai.', 'In ammonium salts the NH4⁺ ion takes the place of a metal. Heated with a base it gives off ammonia gas.', withH=True)),
 dict(id='nh4no3', smi='[NH4+].[O-][N+](=O)[O-]', vi='Ammonium nitrate', en='Ammonium nitrate', formula='NH4NO3', condensed='NH4NO3', elements='N, H, O'),
 dict(id='urea', smi='NC(N)=O', vi='Urea (phân đạm)', en='Urea', formula='(NH2)2CO', condensed='(NH2)2CO', elements='C, H, N, O',
      group=G('[NX3]([H])[H]', 'nhóm –NH2', '–NH2 group', 'Urea có 2 nhóm –NH2: chứa khoảng 46% nitrogen, là loại phân đạm phổ biến nhất.', 'Urea has two –NH2 groups: about 46% nitrogen, the most widely used nitrogen fertiliser.', withH=True)),
 dict(id='kmno4', smi='[K]O[Mn](=O)(=O)=O', vi='Potassium permanganate', en='Potassium permanganate', formula='KMnO4', condensed='KMnO4', elements='K, Mn, O'),
 dict(id='h2o2', smi='OO', vi='Hydrogen peroxide', en='Hydrogen peroxide', formula='H2O2', condensed='H–O–O–H', elements='H, O'),
 dict(id='sio4', smi='[O-][Si]([O-])([O-])[O-]', vi='Nhóm SiO4 (đơn vị của silicate)', en='SiO4 unit (building block of silicates)', formula='SiO4', condensed='SiO4⁴⁻', elements='Si, O'),
 dict(id='na2co3', smi='[Na]OC(=O)O[Na]', vi='Sodium carbonate (soda)', en='Sodium carbonate (soda ash)', formula='Na2CO3', condensed='Na2CO3', elements='Na, C, O',
      group=G('O=C(O)O', 'gốc acid =CO3 (carbonate)', 'acid radical =CO3 (carbonate)', 'Soda Na2CO3 cùng cát SiO2 và đá vôi là nguyên liệu nấu thuỷ tinh.', 'Soda ash, sand (SiO2) and limestone are melted together to make glass.')),
 dict(id='k2so4', smi='[K]OS(=O)(=O)O[K]', vi='Potassium sulfate (phân kali)', en='Potassium sulfate (potash)', formula='K2SO4', condensed='K2SO4', elements='K, S, O',
      group=G('O=S(=O)(O)O', 'gốc acid =SO4 (sulfate)', 'acid radical =SO4 (sulfate)', 'K2SO4 là phân kali: cung cấp nguyên tố K cho cây.', 'K2SO4 is a potash fertiliser: it gives plants potassium.')),
 dict(id='cah2po42', smi='OP(=O)(O)O[Ca]OP(=O)(O)O', vi='Calcium dihydrogenphosphate (supephosphate)', en='Calcium dihydrogen phosphate (superphosphate)', formula='Ca(H2PO4)2', condensed='Ca(H2PO4)2', elements='Ca, H, P, O',
      group=G('OP(=O)(O)O', 'gốc –H2PO4 (dihydrogenphosphate)', '–H2PO4 radical (dihydrogen phosphate)', 'Supephosphate tan được trong nước nên cây hấp thụ được nguyên tố P (phân lân).', 'Superphosphate dissolves in water, so plants can take up its phosphorus.')),
 dict(id='nh42so4', smi='[NH4+].[NH4+].[O-]S(=O)(=O)[O-]', vi='Ammonium sulfate (phân SA)', en='Ammonium sulfate', formula='(NH4)2SO4', condensed='(NH4)2SO4', elements='N, H, S, O',
      group=G('[NH4+]', 'ion ammonium NH4⁺', 'ammonium ion NH4⁺', 'Phân đạm ammonium sulfate chứa ion NH4⁺; không bón chung với vôi vì sẽ mất đạm (thoát khí NH3).', 'Ammonium sulfate fertiliser contains NH4⁺; never spread it with lime, or the nitrogen escapes as ammonia.', withH=True)),
 dict(id='mgcl2', smi='Cl[Mg]Cl', vi='Magnesium chloride', en='Magnesium chloride', formula='MgCl2', condensed='Cl–Mg–Cl', elements='Mg, Cl'),
 dict(id='cucl2', smi='Cl[Cu]Cl', vi='Copper(II) chloride', en='Copper(II) chloride', formula='CuCl2', condensed='Cl–Cu–Cl', elements='Cu, Cl'),
 dict(id='zncl2', smi='Cl[Zn]Cl', vi='Zinc chloride', en='Zinc chloride', formula='ZnCl2', condensed='Cl–Zn–Cl', elements='Zn, Cl'),
 dict(id='fecl2', smi='Cl[Fe]Cl', vi='Iron(II) chloride', en='Iron(II) chloride', formula='FeCl2', condensed='Cl–Fe–Cl', elements='Fe, Cl'),
 dict(id='alcl3', smi='Cl[Al](Cl)Cl', vi='Aluminium chloride', en='Aluminium chloride', formula='AlCl3', condensed='AlCl3', elements='Al, Cl'),
 dict(id='cacl2', smi='Cl[Ca]Cl', vi='Calcium chloride', en='Calcium chloride', formula='CaCl2', condensed='Cl–Ca–Cl', elements='Ca, Cl'),
 dict(id='mgso4', smi='O=S1(=O)O[Mg]O1', vi='Magnesium sulfate', en='Magnesium sulfate', formula='MgSO4', condensed='MgSO4', elements='Mg, S, O'),
 dict(id='nh3', smi='N', vi='Ammonia', en='Ammonia', formula='NH3', condensed='NH3', elements='N, H'),
 # simple substances
 dict(id='o2', smi='O=O', vi='Oxygen', en='Oxygen', formula='O2', condensed='O=O', elements='O'),
 dict(id='h2', smi='[H][H]', vi='Hydrogen', en='Hydrogen', formula='H2', condensed='H–H', elements='H'),
 dict(id='cl2', smi='ClCl', vi='Chlorine', en='Chlorine', formula='Cl2', condensed='Cl–Cl', elements='Cl'),
 dict(id='n2', smi='N#N', vi='Nitrogen', en='Nitrogen', formula='N2', condensed='N≡N', elements='N'),
 dict(id='s8', smi='S1SSSSSSS1', vi='Sulfur (S8)', en='Sulfur (S8)', formula='S8', condensed='vòng 8 nguyên tử S', elements='S'),
]

BOND_PX = 148
VAL = {'C':4,'H':1,'O':2,'N':3,'Cl':1,'S':None,'P':None,'Si':4,'Na':1,'K':1,'Ca':2,'Mg':2,'Ba':2,'Al':3,'Fe':None,'Cu':2,'Zn':2,'Ag':1,'Mn':None}

def layout2d(m):
    rdDepictor.Compute2DCoords(m)
    conf = m.GetConformer()
    Q = np.array([[conf.GetAtomPosition(i).x, conf.GetAtomPosition(i).y] for i in range(m.GetNumAtoms())])
    if np.isnan(Q).any():
        Q = np.array([[i * 1.0, 0.0] for i in range(m.GetNumAtoms())])
    if m.GetNumBonds():
        bl = np.mean([np.linalg.norm(Q[b.GetBeginAtomIdx()]-Q[b.GetEndAtomIdx()]) for b in m.GetBonds()])
        if bl < 1e-6:
            Q = np.array([[-BOND_PX / 2 + i * BOND_PX, 0.0] for i in range(m.GetNumAtoms())])
        else:
            Q = Q / bl * BOND_PX
    if np.ptp(Q[:,1]) > np.ptp(Q[:,0]): Q = Q[:, ::-1] * np.array([1, -1])
    Q[:,1] *= -1
    span = max(np.ptp(Q[:,0]) / 560, np.ptp(Q[:,1]) / 330, 1)
    Q /= span
    Q -= (Q.min(axis=0) + Q.max(axis=0)) / 2
    return Q + np.array([320, 200])

def build(spec):
    m = Chem.AddHs(Chem.MolFromSmiles(spec['smi']))
    m3 = Chem.Mol(m)
    if m.GetNumAtoms() > 1:
        ps = AllChem.ETKDGv3(); ps.randomSeed = 7
        ok = AllChem.EmbedMolecule(m3, ps)
        if ok != 0:
            ps.useRandomCoords = True
            ok = AllChem.EmbedMolecule(m3, ps)
        assert ok == 0, spec['id']
        try:
            if AllChem.UFFHasAllMoleculeParams(m3): AllChem.UFFOptimizeMolecule(m3, maxIters=2000)
        except Exception: pass
        conf3 = m3.GetConformer()
        P = np.array([list(conf3.GetAtomPosition(i)) for i in range(m.GetNumAtoms())])
    else:
        P = np.zeros((1,3))
    P -= P.mean(axis=0)
    if len(P) > 2:
        u, s, vt = np.linalg.svd(P, full_matrices=False)
        P = P @ vt.T
    Q = layout2d(m)
    kinds, counts, ids = [], {}, []
    for a in m.GetAtoms():
        k = a.GetSymbol()
        kinds.append(k)
        counts[k] = counts.get(k, 0) + 1
        ids.append(f"{k.lower()}{counts[k]}")
    atoms = [dict(id=ids[i], kind=kinds[i], x=round(float(Q[i,0])), y=round(float(Q[i,1])), p=[round(float(v),2) for v in P[i]]) for i in range(len(ids))]
    bonds = []
    for b in m.GetBonds():
        o = {Chem.BondType.SINGLE:1, Chem.BondType.DOUBLE:2, Chem.BondType.TRIPLE:3}[b.GetBondType()]
        bonds.append([ids[b.GetBeginAtomIdx()], ids[b.GetEndAtomIdx()]] + ([o] if o > 1 else []))
    out = dict(id=spec['id'], name=dict(vi=spec['vi'], en=spec['en']), formula=spec['formula'], condensed=spec['condensed'], elements=spec['elements'], atoms=atoms, bonds=bonds)
    # valence check (charged atoms and multi-valent elements skipped)
    deg = {a['id']:0 for a in atoms}
    for b in bonds:
        o = b[2] if len(b) > 2 else 1
        deg[b[0]] += o; deg[b[1]] += o
    for i, a in enumerate(atoms):
        v = VAL[a['kind']]
        if v is None or m.GetAtomWithIdx(i).GetFormalCharge() != 0: continue
        assert deg[a['id']] == v, (spec['id'], a, deg[a['id']])
    g = spec.get('group')
    if g:
        patt = Chem.MolFromSmarts(g['smarts'])
        matches = m.GetSubstructMatches(patt)
        assert matches, (spec['id'], g['smarts'])
        idx = list(matches[0])
        if g.get('pick'): idx = [idx[i] for i in g['pick']]
        if g.get('withH'):
            for i in list(idx):
                for nb in m.GetAtomWithIdx(i).GetNeighbors():
                    if nb.GetSymbol() == 'H' and nb.GetIdx() not in idx: idx.append(nb.GetIdx())
        pts = Q[idx]
        c = pts.mean(axis=0)
        if len(idx) > 1:
            d = pts - c
            w, v = np.linalg.eigh(d.T @ d)
            ax = v[:, -1]
            ang = math.degrees(math.atan2(ax[1], ax[0]))
            if ang > 90: ang -= 180
            if ang < -90: ang += 180
            rx = float(np.ptp(d @ ax))/2 + 74
            ry = float(np.ptp(d @ v[:, 0]))/2 + 66
        else:
            ang, rx, ry = 0, 74, 66
        ring = dict(cx=round(float(c[0])), cy=round(float(c[1])), rx=round(rx), ry=round(ry))
        if abs(ang) > 3: ring['rotate'] = round(ang)
        out['group'] = dict(atoms=[ids[i] for i in idx], label=dict(vi=g['label'][0], en=g['label'][1]), note=dict(vi=g['note'][0], en=g['note'][1]), ring=ring,
                            labelAt=dict(x=round(float(c[0])), y=round(min(380, float(c[1] + max(rx, ry) + 40)))))
    return out

def lattice(id, vi, en, formula, condensed, elements, sites, a, note, bond_cut, scale_2d=1.0):
    """sites: list of (kind, (x,y,z) in cell units); a = cell edge (Å). 2×2×2-ish block, centred."""
    pts = []
    for (k, f) in sites:
        pts.append((k, np.array(f, float) * a))
    P = np.array([p for _, p in pts]); P -= P.mean(axis=0)
    kinds = [k for k, _ in pts]
    # 2-D: a slightly turned isometric view
    rot = np.array([[math.cos(0.5), 0, math.sin(0.5)], [0, 1, 0], [-math.sin(0.5), 0, math.cos(0.5)]])
    tilt = np.array([[1, 0, 0], [0, math.cos(0.35), -math.sin(0.35)], [0, math.sin(0.35), math.cos(0.35)]])
    R2 = (P @ rot.T @ tilt.T)[:, :2]
    span = max(np.ptp(R2[:,0]) / 520, np.ptp(R2[:,1]) / 320)
    Q = R2 / span; Q[:,1] *= -1; Q -= (Q.min(axis=0) + Q.max(axis=0)) / 2; Q += np.array([320, 200])
    counts, ids = {}, []
    for k in kinds:
        counts[k] = counts.get(k, 0) + 1; ids.append(f"{k.lower()}{counts[k]}")
    atoms = [dict(id=ids[i], kind=kinds[i], x=round(float(Q[i,0])), y=round(float(Q[i,1])), p=[round(float(v),2) for v in P[i]]) for i in range(len(ids))]
    bonds = []
    for i, j in itertools.combinations(range(len(P)), 2):
        if np.linalg.norm(P[i]-P[j]) <= bond_cut + 1e-6: bonds.append([ids[i], ids[j]])
    return dict(id=id, name=dict(vi=vi, en=en), formula=formula, condensed=condensed, elements=elements, atoms=atoms, bonds=bonds, lattice=dict(vi=note[0], en=note[1]))

def grid(n, fn):
    return [s for i in range(n) for j in range(n) for k in range(n) for s in fn(i, j, k)]

LATTICES = []
# rock salt, 3 × 3 × 3 ions
LATTICES.append(lattice('naclLattice', 'Sodium chloride (muối ăn)', 'Sodium chloride (table salt)', 'NaCl', 'Na⁺Cl⁻ — mạng tinh thể ion', 'Na, Cl',
    [('Na' if (i+j+k) % 2 == 0 else 'Cl', (i, j, k)) for i in range(3) for j in range(3) for k in range(3)], 2.8,
    ('Tinh thể NaCl: mỗi ion Na⁺ (tím) được bao quanh bởi 6 ion Cl⁻ (xanh lá) và ngược lại. Tỉ lệ Na : Cl = 1 : 1 → công thức NaCl.',
     'An NaCl crystal: each Na⁺ ion (purple) is surrounded by 6 Cl⁻ ions (green) and the other way round. Na : Cl = 1 : 1 → NaCl.'), 2.81))
# body-centred cubic iron, 2 × 2 × 2 cells
bcc = set()
for i in range(3):
    for j in range(3):
        for k in range(3): bcc.add((i, j, k))
for i in range(2):
    for j in range(2):
        for k in range(2): bcc.add((i+0.5, j+0.5, k+0.5))
LATTICES.append(lattice('feLattice', 'Sắt (mạng tinh thể kim loại)', 'Iron (a metal crystal)', 'Fe', 'Fe — mạng tinh thể kim loại', 'Fe',
    [('Fe', p) for p in sorted(bcc)], 2.87,
    ('Trong kim loại, các nguyên tử xếp sát nhau thành mạng tinh thể; các electron chuyển động tự do giữa chúng. Nhờ các electron tự do này mà kim loại dẫn điện, dẫn nhiệt, có ánh kim và dễ dát mỏng.',
     'In a metal the atoms pack closely in a crystal and electrons move freely between them. These free electrons make metals conduct electricity and heat, shine and bend without breaking.'), 2.49))
# face-centred cubic copper / aluminium
fcc = set()
for i in range(3):
    for j in range(3):
        for k in range(3): fcc.add((i, j, k))
for i in range(2):
    for j in range(2):
        for k in range(2):
            fcc.update({(i+0.5, j+0.5, k), (i+0.5, j, k+0.5), (i, j+0.5, k+0.5)})
fcc |= {(i+0.5, j+0.5, 2) for i in range(2) for j in range(2)} | {(i+0.5, 2, k+0.5) for i in range(2) for k in range(2)} | {(2, j+0.5, k+0.5) for j in range(2) for k in range(2)}
LATTICES.append(lattice('cuLattice', 'Đồng (mạng tinh thể kim loại)', 'Copper (a metal crystal)', 'Cu', 'Cu — mạng tinh thể kim loại', 'Cu',
    [('Cu', p) for p in sorted(fcc)], 3.61,
    ('Đồng có mạng tinh thể lập phương tâm mặt: các nguyên tử xếp rất sát nhau. Đồng dẫn điện tốt chỉ sau bạc nên được dùng làm dây điện.',
     'Copper atoms pack in a face-centred cubic crystal. Copper conducts electricity better than any metal except silver, so it is used for wires.'), 2.56))
LATTICES.append(lattice('alLattice', 'Nhôm (mạng tinh thể kim loại)', 'Aluminium (a metal crystal)', 'Al', 'Al — mạng tinh thể kim loại', 'Al',
    [('Al', p) for p in sorted(fcc)], 4.05,
    ('Nhôm nhẹ, dẫn điện, dẫn nhiệt tốt, dễ dát mỏng (giấy nhôm). Bề mặt nhôm có lớp Al2O3 mỏng, bền bảo vệ.',
     'Aluminium is light, conducts electricity and heat well and rolls into thin foil. A thin, tough Al2O3 layer protects its surface.'), 2.87))
# graphite: two layers of hexagons
gr = []
import math as _m
acc = 1.42
for layer, dz in ((0, 0.0), (1, 3.35)):
    for i in range(-1, 3):
        for j in range(-1, 2):
            ox = i * acc * 3**0.5 + (j % 2) * acc * 3**0.5 / 2 + layer * acc * 3**0.5 / 2
            oy = j * acc * 1.5
            for ang in (90, 150):
                x = ox + acc * _m.cos(_m.radians(ang)); y = oy + acc * _m.sin(_m.radians(ang))
                gr.append((round(x, 2), round(y, 2), dz))
gr = sorted(set(gr))
gr = [p for p in gr if abs(p[0] - 2.4) < 4.0 and abs(p[1] - 0.8) < 2.9]
LATTICES.append(lattice('graphite', 'Than chì (graphite)', 'Graphite', 'C', 'C — các lớp vòng 6 cạnh', 'C',
    [('C', (x / 1.0, z / 1.0, y / 1.0)) for (x, y, z) in gr], 1.0,
    ('Than chì gồm các lớp nguyên tử C xếp thành vòng 6 cạnh; các lớp trượt lên nhau dễ dàng (làm ruột bút chì). Than chì là phi kim nhưng dẫn điện được.',
     'Graphite is layers of carbon atoms in hexagons that slide over each other (pencil "lead"). It is a non-metal, yet it conducts electricity.'), 1.43))

# silicon dioxide (β-cristobalite): Si on diamond sites, an O between each pair of Si — one cubic cell
dia = set()
for (x, y, z) in [(0,0,0),(0,.5,.5),(.5,0,.5),(.5,.5,0)]:
    for (dx, dy, dz) in itertools.product((0, 1), repeat=3):
        p = (x+dx, y+dy, z+dz)
        if max(p) <= 1: dia.add(p)
    q = (x+.25, y+.25, z+.25); dia.add(q)
dia = sorted(dia)
si_o = []
for i, j in itertools.combinations(range(len(dia)), 2):
    if abs(np.linalg.norm(np.array(dia[i]) - np.array(dia[j])) - 3**0.5/4) < 1e-6:
        si_o.append(tuple((np.array(dia[i]) + np.array(dia[j])) / 2))
LATTICES.append(lattice('sio2', 'Silicon dioxide (cát, thạch anh)', 'Silicon dioxide (sand, quartz)', 'SiO2', 'SiO2 — mạng tinh thể', 'Si, O',
    [('Si', p) for p in dia] + [('O', p) for p in si_o], 7.16,
    ('Trong SiO2, mỗi nguyên tử Si liên kết với 4 nguyên tử O, mỗi O nối hai Si: tạo thành một mạng rất bền. Tỉ lệ Si : O = 1 : 2 → SiO2. Cát, thạch anh là SiO2.',
     'In SiO2 each Si atom is bonded to 4 O atoms and each O links two Si atoms, making one very strong network. Si : O = 1 : 2 → SiO2. Sand and quartz are SiO2.'), 1.6))

res = [build(s) for s in SPECS] + LATTICES
out = ["// Generated by tools/chem/inorg_mols.py (RDKit for the molecules; the crystals are built by hand). Do not edit by hand.",
       "import type { Molecule } from '../organic/types'", "",
       "/** Ball-and-stick models for the inorganic lab: acids, bases, oxides, salts, simple substances and small crystal lattices. */",
       "export const INORGANIC_MOLECULES: Record<string, Molecule> = {"]
for o in res:
    s = json.dumps(o, ensure_ascii=False, indent=2)
    out.append(f"  {o['id']}: " + s.replace('\n', '\n  ') + ' as Molecule,')
out.append('}')
import os
dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'inorganic', 'molecules.ts')
open(dest, 'w').write('\n'.join(out) + '\n')
for o in res: print(o['id'], len(o['atoms']), len(o['bonds']), o.get('group', {}).get('atoms'))
