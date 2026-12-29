import * as THREE from 'three'

/**
 * Taps and hovers on 3-D objects (a tap is a press and release without dragging the view).
 * Returns a cleanup function.
 */
export function onPick(
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  targets: () => THREE.Object3D[],
  handlers: { tap?: (hit: THREE.Intersection | null) => void; hover?: (hit: THREE.Intersection | null) => void },
): () => void {
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  let down: { x: number; y: number } | null = null
  const cast = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    return ray.intersectObjects(targets(), true)[0] ?? null
  }
  const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY })
  const onUp = (e: PointerEvent) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) handlers.tap?.(cast(e))
    down = null
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !down) {
      const hit = cast(e)
      canvas.style.cursor = hit ? 'pointer' : ''
      handlers.hover?.(hit)
    }
  }
  const onLeave = () => handlers.hover?.(null)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerleave', onLeave)
  return () => {
    canvas.removeEventListener('pointerdown', onDown)
    canvas.removeEventListener('pointerup', onUp)
    canvas.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerleave', onLeave)
  }
}
