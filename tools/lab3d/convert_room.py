"""room.exr / room_view.png → room.hdr (512×256 RGBE, reflections) + room.jpg (2048×1024, slightly blurred backdrop)."""
import os, sys
os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import cv2
import numpy as np
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), 'out')
dst = sys.argv[1] if len(sys.argv) > 1 else OUT
import bpy
img = bpy.data.images.load(os.path.join(OUT, 'room.exr'))
w, h = img.size
px = np.empty(w * h * 4, np.float32)
img.pixels.foreach_get(px)
rgb = px.reshape(h, w, 4)[::-1, :, :3]
exr = np.ascontiguousarray(rgb[:, :, ::-1])  # BGR for OpenCV
env = cv2.resize(exr, (512, 256), interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(dst, 'room.hdr'), env.astype(np.float32))

view = Image.open(os.path.join(OUT, 'room_view.png')).convert('RGB').resize((2048, 1024), Image.LANCZOS)
# blur with the seam wrapped (pad left/right with the opposite edge)
pad = 64
a = np.asarray(view)
wrapped = np.concatenate([a[:, -pad:], a, a[:, :pad]], axis=1)
blurred = np.asarray(Image.fromarray(wrapped).filter(ImageFilter.GaussianBlur(2.2)))[:, pad:-pad]
Image.fromarray(blurred).save(os.path.join(dst, 'room.jpg'), quality=82, optimize=True, progressive=True)
for f in ('room.hdr', 'room.jpg'):
    print(f, os.path.getsize(os.path.join(dst, f)))
