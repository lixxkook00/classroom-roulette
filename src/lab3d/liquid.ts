import * as THREE from 'three'

/** CSS colour (hex, rgb() or rgba()) → THREE colour + alpha. */
export function cssToColor(c: string): { color: THREE.Color; alpha: number } {
  const m = /rgba?\(([^)]+)\)/.exec(c)
  if (m) {
    const [r, g, b, a = '1'] = m[1].split(',').map((x) => x.trim())
    return { color: new THREE.Color(Number(r) / 255, Number(g) / 255, Number(b) / 255).convertSRGBToLinear(), alpha: Number(a) }
  }
  return { color: new THREE.Color(c), alpha: 1 }
}

/** A liquid that can change colour: opaque enough to read on a projector, glossy on top. */
export function liquidMaterial(c: string): THREE.MeshPhysicalMaterial {
  const { color, alpha } = cssToColor(c)
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity: liquidOpacity(alpha),
    roughness: 0.12,
    metalness: 0,
    clearcoat: 0.4,
    envMapIntensity: 0.6,
    depthWrite: false,
  })
}

export const liquidOpacity = (alpha: number) => (alpha >= 0.99 ? 0.92 : Math.min(0.9, Math.max(0.35, alpha + 0.2)))

/** Eases a liquid's colour towards a CSS colour (call every frame). */
export function tintTowards(m: THREE.MeshPhysicalMaterial, c: string, dt: number, speed = 3) {
  const { color, alpha } = cssToColor(c)
  const k = Math.min(1, dt * speed)
  m.color.lerp(color, k)
  m.opacity += (liquidOpacity(alpha) - m.opacity) * k
}

/** Surface of revolution from (radius, height) points, closed at the axis. */
export const lathe = (pts: [number, number][], segs = 56) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs)
