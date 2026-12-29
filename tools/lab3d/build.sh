#!/usr/bin/env bash
# Rebuilds the 3-D lab assets in public/lab3d from these Blender scripts.
# Needs Python 3.13 with: bpy==5.2.6 numpy pillow opencv-python-headless global-land-mask
# and Node (for gltf-transform). The room panorama takes a while (about 20 min on 2 CPU cores);
# pass --skip-room to keep the current one.
set -euo pipefail
cd "$(dirname "$0")"
PY=${PY:-python3.13}
DEST=../../public/lab3d
mkdir -p tex out "$DEST"

$PY textures.py
$PY kit.py
$PY physics.py
$PY planets.py
if [[ "${1:-}" != "--skip-room" ]]; then
  $PY room.py
  $PY convert_room.py "$DEST"
fi

# meshopt geometry + WebP textures; keep material names (the app swaps glass by name, so no palettes)
for k in kit physics; do
  npx --yes @gltf-transform/cli optimize "out/$k.glb" "$DEST/$k.glb" \
    --compress meshopt --texture-compress webp --texture-size 1024 \
    --simplify false --flatten false --join false --instance false --palette false
done

$PY - <<'EOF'
from PIL import Image
D = '../../public/lab3d/'
Image.open('tex/earth.jpg').save(D + 'earth.jpg', quality=82, optimize=True, progressive=True)
Image.open('tex/moon.jpg').save(D + 'moon.jpg', quality=82, optimize=True, progressive=True)
Image.open('tex/clouds.png').save(D + 'clouds.webp', quality=70, method=6)
EOF
ls -la "$DEST"
