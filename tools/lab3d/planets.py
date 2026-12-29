"""Earth (real coastlines from global-land-mask), clouds and Moon textures, equirectangular."""
import os, numpy as np
from PIL import Image, ImageFilter
from global_land_mask import globe
import textures
OUT = textures.OUT
W, H = 2048, 1024
lat = np.linspace(90, -90, H)[:, None] * np.ones((1, W))
lon = np.linspace(-180, 180, W)[None, :] * np.ones((H, 1))
land = globe.is_land(np.clip(lat, -89.99, 89.99), np.clip(lon, -179.99, 179.99)).astype(float)
land = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), float) / 255
n = textures.noise(W, H, 8, 5, 21)
n2 = textures.noise(W, H, 24, 3, 22)
alat = np.abs(lat)
# land colours by latitude: deserts near 20–30°, green tropics, forests, tundra
green = np.array([62, 112, 52]); dark = np.array([40, 84, 40]); desert = np.array([196, 170, 116]); tundra = np.array([128, 120, 96])
dz = np.exp(-((alat - 24) / 9) ** 2) * (n > 0.45)
col = green[None, None] * (1 - n[..., None] * 0.4) + dark[None, None] * (n[..., None] * 0.4)
col = col * (1 - dz[..., None]) + desert[None, None] * dz[..., None]
tz = np.clip((alat - 55) / 15, 0, 1)[..., None]
col = col * (1 - tz) + tundra[None, None] * tz
ocean = np.array([18, 58, 120])[None, None] * (0.85 + 0.25 * n2[..., None]) * (1 - 0.25 * (alat[..., None] / 90))
shallow = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), float)[..., None] / 255
ocean = ocean * (1 - shallow * 0.5) + np.array([40, 110, 150])[None, None] * shallow * 0.5
earth = ocean * (1 - land[..., None]) + col * land[..., None]
ice = np.clip((alat - 72) / 6, 0, 1)[..., None] * (0.7 + 0.3 * n[..., None])
earth = earth * (1 - ice) + 245 * ice
Image.fromarray(np.clip(earth, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'earth.jpg'), quality=86)
# clouds (white with alpha), banded by latitude
c = textures.noise(W, H, 6, 6, 31)
band = 0.6 + 0.4 * np.cos(np.radians(lat) * 3) ** 2
a = np.clip((c * band - 0.5) * 3.2, 0, 1)
cl = np.dstack([np.full((H, W), 255), np.full((H, W), 255), np.full((H, W), 255), (a * 230)]).astype(float)
# seamless at the date line: cross-fade the edges with the map shifted half way round
x = np.arange(W)
mix = np.clip(1 - np.minimum(x, W - 1 - x) / (W * 0.12), 0, 1)[None, :, None]
cl = cl * (1 - mix) + np.roll(cl, W // 2, axis=1) * mix
# no clouds right at the poles, where the map pinches together
cl[..., 3] *= np.clip((0.92 - np.abs(np.linspace(-1, 1, H))[:, None]) / 0.2, 0, 1)
Image.fromarray(np.clip(cl, 0, 255).astype(np.uint8), 'RGBA').resize((1024, 512), Image.LANCZOS).save(os.path.join(OUT, 'clouds.png'))
# moon: grey with maria and craters
m = textures.noise(1024, 512, 4, 6, 41)
moon = 150 + 50 * (m - 0.5)
maria = textures.noise(1024, 512, 2, 3, 42) > 0.55
moon = np.where(maria, moon * 0.7, moon)
rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:512, 0:1024]
for _ in range(260):
    cx, cy, r = rng.integers(0, 1024), rng.integers(30, 482), rng.uniform(3, 24) * rng.uniform(0.3, 1)
    d = np.hypot((xx - cx), (yy - cy)) / r
    rim = np.exp(-((d - 1) / 0.18) ** 2) * 28
    bowl = (d < 1) * -18 * (1 - d ** 2)
    moon += rim + bowl
Image.fromarray(np.clip(moon, 0, 255).astype(np.uint8)).convert('RGB').save(os.path.join(OUT, 'moon.jpg'), quality=86)
print('ok')
