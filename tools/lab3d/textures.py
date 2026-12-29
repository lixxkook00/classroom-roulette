"""Procedural textures for the lab kit, drawn with numpy / Pillow (no downloads)."""
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.join(os.path.dirname(__file__), 'tex')
os.makedirs(OUT, exist_ok=True)
FONT = os.path.join(os.path.dirname(__file__), 'PatrickHand.ttf')
SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
rng = np.random.default_rng(7)


def noise(w, h, scale, octaves=4, seed=0):
    """Fractal value noise in 0..1, tileable."""
    r = np.random.default_rng(seed)
    out = np.zeros((h, w))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        n = max(2, int(scale * 2 ** o))
        g = r.random((n, n))
        img = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += amp * np.asarray(img) / 255.0
        tot += amp
        amp *= 0.5
    return out / tot


def save(arr, name, mode='RGB', q=90):
    p = os.path.join(OUT, name)
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode)
    img.save(p, quality=q) if name.endswith('.jpg') else img.save(p)
    return p


def bench():
    """Dark lab-bench epoxy: charcoal with a faint mottle and speckles; roughness in G."""
    W = 1024
    base = np.array([38, 42, 44], float)
    m = noise(W, W, 3, 5, 1)
    col = base[None, None, :] * (0.86 + 0.28 * m[..., None])
    sp = rng.random((W, W))
    col[sp > 0.9975] += 55
    col[(sp > 0.995) & (sp <= 0.9975)] += 22
    # fine scratches
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    for _ in range(160):
        x, y = rng.integers(0, W, 2)
        a = rng.normal(0.3, 0.25)
        L = rng.integers(20, 140)
        d.line([(x, y), (x + L * math.cos(a), y + L * math.sin(a))], fill=(58, 63, 66), width=1)
    img = img.filter(ImageFilter.GaussianBlur(0.4))
    p1 = os.path.join(OUT, 'bench.jpg')
    img.save(p1, quality=88)
    rough = 0.42 + 0.2 * noise(W, W, 4, 4, 2)
    rgb = np.stack([np.zeros_like(rough), rough * 255, np.zeros_like(rough)], -1)
    p2 = save(rgb, 'bench_rough.jpg')
    return p1, p2


def wood():
    """Light beech grain for the test-tube rack."""
    W, H = 512, 512
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(0, 1, W)[None, :]
    warp = noise(W, H, 3, 3, 3) * 6
    rings = np.sin((x * 28 + warp) * math.pi) * 0.5 + 0.5
    fine = noise(W, H, 40, 2, 4)
    t = 0.65 * rings ** 3 + 0.35 * fine
    light = np.array([214, 172, 120], float)
    dark = np.array([170, 122, 74], float)
    col = light * (1 - t[..., None]) + dark * t[..., None]
    return save(col, 'wood.jpg')


def enamel():
    """Hammered enamel for the cast-iron stand base / burner base."""
    W = 512
    n = noise(W, W, 18, 3, 5)
    col = np.array([52, 74, 86], float)[None, None, :] * (0.85 + 0.3 * n[..., None])
    return save(col, 'enamel.jpg')


def graduations(name, marks, label, w=1024, h=512, top=0.92, bottom=0.12):
    """White enamel scale printed on glassware (alpha PNG). marks = [(fraction of height, text)]."""
    img = Image.new('RGBA', (w, h), (255, 255, 255, 0))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(SANS, 26)
    fl = ImageFont.truetype(SANS, 30)
    x0 = int(w * 0.40)
    for frac, txt in marks:
        y = int(h * (1 - frac))
        d.line([(x0, y), (x0 + 70, y)], fill=(255, 255, 255, 235), width=4)
        if txt:
            d.text((x0 + 80, y - 15), txt, font=f, fill=(255, 255, 255, 235))
    # minor ticks between marks
    for a, b in zip(marks[:-1], marks[1:]):
        for k in range(1, 5):
            frac = a[0] + (b[0] - a[0]) * k / 5
            y = int(h * (1 - frac))
            d.line([(x0, y), (x0 + 36, y)], fill=(255, 255, 255, 220), width=3)
    if label:
        d.text((x0 + 10, int(h * (1 - bottom)) + 4), label, font=fl, fill=(255, 255, 255, 235))
    p = os.path.join(OUT, name)
    img.save(p)
    return p


def bottle_label(name, title, sub, color):
    """Paper label for a reagent bottle."""
    w, h = 512, 256
    img = Image.new('RGB', (w, h), (246, 242, 230))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, 46], fill=color)
    d.rectangle([0, h - 18, w, h], fill=color)
    ft = ImageFont.truetype(SANS, 64)
    fs = ImageFont.truetype(SANS, 26)
    tw = d.textlength(title, font=ft)
    d.text(((w - tw) / 2, 70), title, font=ft, fill=(30, 30, 30))
    sw = d.textlength(sub, font=fs)
    d.text(((w - sw) / 2, 160), sub, font=fs, fill=(70, 70, 70))
    p = os.path.join(OUT, name)
    img.save(p, quality=90)
    return p


def all_textures():
    t = {}
    t['bench'], t['bench_rough'] = bench()
    t['wood'] = wood()
    t['enamel'] = enamel()
    t['flask_scale'] = graduations('flask_scale.png', [(0.22, '50'), (0.42, '100'), (0.62, '150'), (0.80, '200')], '250 mL')
    t['beaker_scale'] = graduations('beaker_scale.png', [(0.2, '50'), (0.38, '100'), (0.56, '150'), (0.74, '200'), (0.9, '250')], '250 mL')
    t['label_hcl'] = bottle_label('label_hcl.jpg', 'HCl', 'Hydrochloric acid 1M', (196, 60, 52))
    t['label_naoh'] = bottle_label('label_naoh.jpg', 'NaOH', 'Sodium hydroxide 1M', (52, 98, 172))
    t['label_c2h5oh'] = bottle_label('label_c2h5oh.jpg', 'C2H5OH', 'Ethylic alcohol 96°', (64, 140, 86))
    return t


if __name__ == '__main__':
    print(all_textures())


def chalkboard(w=2048, h=640):
    """Green board with chalk writing (subscripts drawn small and low), for the lab-room panorama."""
    rngc = np.random.default_rng(3)
    base = np.array([38, 74, 58], float)
    n = noise(w, h, 5, 4, 11)
    arr = base[None, None, :] * (0.85 + 0.3 * n[..., None])
    # old wiped chalk haze
    haze = noise(w, h, 2, 3, 12)
    arr += (haze[..., None] > 0.62) * 18
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    layer = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(layer)
    big = ImageFont.truetype(FONT, 96)
    mid = ImageFont.truetype(FONT, 74)
    sub = ImageFont.truetype(FONT, 50)

    def chem(x, y, text, f, fs):
        """Draws a formula, digits after letters as subscripts; '->' as an arrow."""
        i = 0
        prev_letter = False
        while i < len(text):
            if text.startswith('->', i):
                d.line([(x + 6, y + f.size * 0.55), (x + 70, y + f.size * 0.55)], fill=235, width=5)
                d.line([(x + 52, y + f.size * 0.4), (x + 72, y + f.size * 0.55), (x + 52, y + f.size * 0.7)], fill=235, width=5)
                x += 84
                i += 2
                prev_letter = False
                continue
            c = text[i]
            if c.isdigit() and prev_letter:
                d.text((x, y + f.size * 0.42), c, font=fs, fill=230)
                x += d.textlength(c, font=fs)
            else:
                d.text((x, y), c, font=f, fill=235)
                x += d.textlength(c, font=f)
                prev_letter = c.isalpha() or c == ')'
            i += 1
        return x

    d.text((70, 40), 'Bài 24: Alkene', font=big, fill=240)
    d.line([(70, 150), (640, 150)], fill=220, width=5)
    chem(90, 200, 'CH2=CH2 + Br2 -> CH2Br-CH2Br', mid, sub)
    chem(90, 320, 'C2H4 + 3O2 -> 2CO2 + 2H2O', mid, sub)
    chem(90, 440, 'nCH2=CH2 -> (-CH2-CH2-)n', mid, sub)
    # a little molecule drawing on the right
    cx, cy = 1560, 300
    pts = {'C1': (cx - 90, cy), 'C2': (cx + 90, cy)}
    for k, (x, y) in pts.items():
        d.text((x - 22, y - 46), 'C', font=mid, fill=240)
    d.line([(cx - 50, cy - 14), (cx + 60, cy - 14)], fill=235, width=5)
    d.line([(cx - 50, cy + 10), (cx + 60, cy + 10)], fill=235, width=5)
    for (dx, dy) in ((-1, -1), (-1, 1)):
        d.line([(cx - 110, cy - 4 + dy * 18), (cx - 190, cy + dy * 110)], fill=230, width=5)
        d.text((cx - 240, cy + dy * 120 - 40), 'H', font=mid, fill=240)
    for (dx, dy) in ((1, -1), (1, 1)):
        d.line([(cx + 110, cy - 4 + dy * 18), (cx + 190, cy + dy * 110)], fill=230, width=5)
        d.text((cx + 200, cy + dy * 120 - 40), 'H', font=mid, fill=240)
    d.text((1180, 520), 'KHTN 9', font=mid, fill=210)
    # chalk texture: break the strokes up
    m = np.asarray(layer, float) / 255
    grain = rngc.random((h, w))
    m = m * (0.55 + 0.45 * (grain > 0.35))
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255
    arr = np.asarray(img, float)
    arr = arr * (1 - m[..., None] * 0.85) + np.array([236, 240, 232])[None, None, :] * m[..., None] * 0.85
    p = os.path.join(OUT, 'chalkboard.jpg')
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(p, quality=90)
    return p


def periodic_poster(w=1024, h=640):
    """A colourful periodic-table poster (blocks only, no small text)."""
    img = Image.new('RGB', (w, h), (244, 240, 228))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(SANS, 44)
    d.text((40, 24), 'BẢNG TUẦN HOÀN', font=f, fill=(40, 60, 90))
    cols = {'s': (240, 150, 120), 'p': (150, 200, 150), 'd': (140, 180, 230), 'f': (230, 200, 120), 'n': (200, 170, 220)}
    layout = []
    for period in range(7):
        for g in range(18):
            if period == 0 and g not in (0, 17):
                continue
            if period in (1, 2) and 2 <= g <= 11:
                continue
            blk = 's' if g < 2 else ('d' if g < 12 else 'p')
            if g == 17:
                blk = 'n'
            layout.append((period, g, blk))
    cw, ch = (w - 80) / 18, (h - 200) / 9.3
    for p, g, b in layout:
        x, y = 40 + g * cw, 100 + p * ch
        d.rectangle([x + 2, y + 2, x + cw - 2, y + ch - 2], fill=cols[b])
    for r in range(2):
        for g in range(14):
            x, y = 40 + (g + 3) * cw, 100 + (7.4 + r) * ch
            d.rectangle([x + 2, y + 2, x + cw - 2, y + ch - 2], fill=cols['f'])
    p = os.path.join(OUT, 'poster.jpg')
    img.save(p, quality=90)
    return p
