import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { dotTexture, setSpriteText, textSprite, type ThreeCtx } from '../../components/organic/three/common'
import { loadLabTexture } from '../../lab3d/assets'
import { LabCanvas } from '../../lab3d/LabCanvas'

/*
 * Sun, Earth and Moon in space, lit only by the Sun (from the left), so day and night and the Moon's
 * phases come straight from the lighting:
 *  - Day & night: the Earth seen from above the North Pole, spinning west → east; the pin is Việt Nam
 *    (16° N, 106° E) and turns into the sunlight at 6 h and out of it at 18 h.
 *  - Moon: the Moon goes round the Earth; the half facing the Sun is always lit.
 */

export interface SkyProps {
  mode: 'day' | 'moon'
  hour: number
  /** Moon's orbit angle as in the 2-D drawing (π = between Earth and Sun). */
  moonAngle: number
  labels: { you: string; sunlight: string; north: string }
  fallback: ReactNode
  label: string
}

const SUN_DIR = new THREE.Vector3(-1, 0, 0)
const VN_LAT = THREE.MathUtils.degToRad(16)
const VN_LON = 106

function stars(count: number): THREE.Points {
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(300 + Math.random() * 100)
    pos.set([v.x, v.y, v.z], i * 3)
    const b = 0.5 + Math.random() * 0.5
    const warm = Math.random()
    col.set([b, b * (0.92 + warm * 0.08), b * (0.85 + (1 - warm) * 0.15)], i * 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, sizeAttenuation: true, transparent: true, depthWrite: false }))
}

function sunAndLight(ctx: ThreeCtx, at: THREE.Vector3, size: number) {
  const light = new THREE.DirectionalLight(0xfff4e0, 3.2)
  light.position.copy(SUN_DIR).multiplyScalar(100)
  ctx.scene.add(light)
  ctx.scene.add(new THREE.AmbientLight(0x223044, 0.12)) // a hint of earthshine so the night side isn't pure black
  const sun = new THREE.Mesh(new THREE.SphereGeometry(size, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.8), toneMapped: false }))
  sun.position.copy(at)
  ctx.scene.add(sun)
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xffc860, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  glow.scale.setScalar(size * 5.5)
  glow.position.copy(at)
  ctx.scene.add(glow)
  ctx.scene.add(stars(1400))
}

function globe(radius: number) {
  const earth = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 }))
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 96, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, roughness: 1 }))
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.035, 64, 48),
    new THREE.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: 0.05, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  void loadLabTexture('earth.jpg').then((t) => {
    ;(earth.material as THREE.MeshStandardMaterial).map = t
    ;(earth.material as THREE.MeshStandardMaterial).needsUpdate = true
  })
  void loadLabTexture('clouds.webp').then((t) => {
    const m = clouds.material as THREE.MeshStandardMaterial
    m.map = t
    m.alphaMap = null
    m.needsUpdate = true
  })
  earth.add(clouds)
  return { earth, clouds, atmo }
}

/** Direction of a latitude/longitude on three.js's sphere UVs (longitude 0 at +x, east towards −z). */
function latLon(lat: number, lonDeg: number) {
  const lon = THREE.MathUtils.degToRad(lonDeg)
  return new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon))
}

export function SkyScene3D(props: SkyProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      key={props.mode}
      className="sky-3d"
      stage={{ space: true, bloom: 0.7 }}
      label={props.label}
      fallback={props.fallback}
      setup={(ctx) => (props.mode === 'day' ? buildDay(ctx, live) : buildMoon(ctx, live))}
    />
  )
}

function buildDay(ctx: ThreeCtx, live: { current: SkyProps }) {
  const R = 6
  sunAndLight(ctx, new THREE.Vector3(-21, 0, 0), 2.4)
  const { earth, clouds, atmo } = globe(R)
  ctx.scene.add(earth, atmo)
  // Việt Nam pin
  const vn = latLon(VN_LAT, VN_LON)
  const pin = new THREE.Group()
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }))
  stalk.position.y = 0.55
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.3), toneMapped: false }))
  ball.position.y = 1.15
  pin.add(stalk, ball)
  pin.position.copy(vn).multiplyScalar(R)
  pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vn)
  earth.add(pin)
  const you = textSprite('', { size: 1.1, color: '#ffe08a' })
  ctx.scene.add(you)
  // spin arrow round the North Pole
  const arc = new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => {
    const a = -0.4 + (i / 19) * 1.6
    return new THREE.Vector3(Math.cos(a) * (R * 0.62), R * 0.86, -Math.sin(a) * (R * 0.62))
  }))
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0x7fe0e8, transparent: true, opacity: 0.85, toneMapped: false })
  const arrow = new THREE.Mesh(new THREE.TubeGeometry(arc, 40, 0.09, 8), arrowMat)
  const tipPt = arc.getPoint(1)
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 16), arrowMat)
  head.position.copy(tipPt)
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), arc.getTangent(1))
  ctx.scene.add(arrow, head)
  const north = textSprite('', { size: 0.9, color: '#cfe6ff' })
  north.position.set(0, R * 1.18, 0)
  ctx.scene.add(north)
  const sunText = textSprite('', { size: 1.2, color: '#ffe08a' })
  sunText.position.set(-21, 0, 4.6)
  ctx.scene.add(sunText)
  let lk = ''
  const wp = new THREE.Vector3()
  return {
    target: new THREE.Vector3(-4, 0, 0.5),
    radius: 12,
    extent: new THREE.Vector2(20, 10.5),
    dir: new THREE.Vector3(0, 1, 0.2),
    orbit: { minPolar: 0.05, maxPolar: 1.55, minAzimuth: -Math.PI, maxAzimuth: Math.PI },
    update: (dt: number) => {
      const p = live.current
      // local time h ↔ angle from the midnight direction (+x), counter-clockwise seen from above
      earth.rotation.y = THREE.MathUtils.degToRad(p.hour * 15 - VN_LON)
      clouds.rotation.y += dt * 0.01
      const k = `${p.labels.you}|${p.labels.north}|${p.labels.sunlight}`
      if (k !== lk) {
        lk = k
        setSpriteText(you, p.labels.you, '#ffe08a', 1.1)
        setSpriteText(north, p.labels.north, '#cfe6ff', 0.9)
        setSpriteText(sunText, p.labels.sunlight, '#ffe08a', 1.2)
      }
      ball.getWorldPosition(wp)
      you.position.copy(wp).add(new THREE.Vector3(0, 1.1, 0)).addScaledVector(wp.clone().setY(0).normalize(), 1.4)
    },
  }
}

function buildMoon(ctx: ThreeCtx, live: { current: SkyProps }) {
  const RE = 3.2
  const ORBIT = 13
  sunAndLight(ctx, new THREE.Vector3(-25, 0, 0), 2.4)
  const { earth, clouds, atmo } = globe(RE)
  earth.rotation.y = 2.2
  ctx.scene.add(earth, atmo)
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }))
  void loadLabTexture('moon.jpg').then((t) => {
    ;(moon.material as THREE.MeshStandardMaterial).map = t
    ;(moon.material as THREE.MeshStandardMaterial).needsUpdate = true
  })
  ctx.scene.add(moon)
  // orbit ring + the 8 named positions
  const ring = new THREE.Mesh(new THREE.TorusGeometry(ORBIT, 0.035, 8, 160), new THREE.MeshBasicMaterial({ color: 0x9fb8ad, transparent: true, opacity: 0.45 }))
  ring.rotation.x = Math.PI / 2
  ctx.scene.add(ring)
  for (let k = 0; k < 8; k++) {
    const t = (k / 8) * 2 * Math.PI + Math.PI
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: 0xcfe6dd }))
    d.position.set(Math.cos(t) * ORBIT, 0, -Math.sin(t) * ORBIT)
    ctx.scene.add(d)
  }
  // line of sight Earth → Moon
  const sight = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineDashedMaterial({ color: 0xffe08a, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0.8 }))
  ctx.scene.add(sight)
  const sunText = textSprite('', { size: 1.5, color: '#ffe08a' })
  sunText.position.set(-25, 0, 5)
  ctx.scene.add(sunText)
  let lk = ''
  return {
    target: new THREE.Vector3(-5.5, 0, 1.5),
    radius: 16,
    extent: new THREE.Vector2(21, 13),
    dir: new THREE.Vector3(0, 1.4, 1),
    orbit: { minPolar: 0.1, maxPolar: 1.5, minAzimuth: -Math.PI, maxAzimuth: Math.PI },
    update: (dt: number) => {
      const p = live.current
      const a = p.moonAngle
      moon.position.set(Math.cos(a) * ORBIT, 0, -Math.sin(a) * ORBIT)
      moon.rotation.y = a + Math.PI // tidally locked: the same face towards the Earth
      clouds.rotation.y += dt * 0.02
      earth.rotation.y += dt * 0.05
      const g = sight.geometry as THREE.BufferGeometry
      g.setFromPoints([moon.position.clone().normalize().multiplyScalar(RE * 1.2), moon.position.clone().multiplyScalar(1 - 1.6 / ORBIT)])
      sight.computeLineDistances()
      if (p.labels.sunlight !== lk) {
        lk = p.labels.sunlight
        setSpriteText(sunText, p.labels.sunlight, '#ffe08a', 1.5)
      }
    },
  }
}
