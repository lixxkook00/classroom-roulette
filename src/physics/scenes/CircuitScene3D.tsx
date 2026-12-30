import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { dotTexture, setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'
import { onPick } from '../../lab3d/picking'
import type { Stage } from '../../lab3d/stage'

/*
 * The circuit on a wooden board (modelled in cm, shown at half scale), laid out exactly like the 2-D
 * diagram: AA cells (one per 1.5 V), the knife switch K, the ammeter, bulbs on ceramic bases and
 * resistors. Bulbs glow with their power, meter needles swing to the readings, the voltmeter sits in
 * front of the selected part with its two leads, and yellow dots run along the wires at a speed that
 * grows with the current. Tap a part to measure it, tap K to open or close the circuit.
 */

type Pt = [number, number]

export interface CircuitPart {
  kind: 'bulb' | 'resistor'
  label: string
  /** 0..1 brightness (bulbs). */
  glow: number
  burnt: boolean
}

export interface CircuitProps {
  parts: CircuitPart[]
  /** Positions in the 2-D diagram's coordinates (1000 × 520), so both views match. */
  places: { at: Pt; vertical: boolean }[]
  wires: { pts: Pt[]; current: number }[]
  closed: boolean
  cells: number
  uLabel: string
  amps: number
  ampLabel: string
  sel: number
  volts: number
  voltLabel: string
  onSelect: (i: number) => void
  onToggle: () => void
  fallback: ReactNode
  label: string
}

const KX = 0.066 // cm per diagram unit
const toBoard = (p: Pt) => new THREE.Vector3((p[0] - 500) * KX, 0.7, (p[1] - 260) * KX)
const LEFT = 110
const MID = 260
const BOT = 410
const TOP = 110
const A_MAX = 2.5
const V_MAX = 15
const SWEEP = THREE.MathUtils.degToRad(65)

/** A clone of a kit part with its own copies of the given materials (so each can glow on its own). */
function ownMaterials(o: THREE.Object3D, names: string[]): Record<string, THREE.MeshStandardMaterial> {
  const out: Record<string, THREE.MeshStandardMaterial> = {}
  o.traverse((c) => {
    const m = c as THREE.Mesh
    if (!m.isMesh) return
    const mat = m.material as THREE.MeshStandardMaterial
    const key = names.find((n) => mat.name === n || c.name === n)
    if (!key) return
    out[key] ??= mat.clone()
    m.material = out[key]
  })
  return out
}

function polyLength(pts: THREE.Vector3[]) {
  let s = 0
  for (let i = 1; i < pts.length; i++) s += pts[i].distanceTo(pts[i - 1])
  return s
}
function pointAt(pts: THREE.Vector3[], d: number, out: THREE.Vector3) {
  for (let i = 1; i < pts.length; i++) {
    const seg = pts[i].distanceTo(pts[i - 1])
    if (d <= seg) return out.lerpVectors(pts[i - 1], pts[i], seg ? d / seg : 0)
    d -= seg
  }
  return out.copy(pts[pts.length - 1])
}

export function CircuitScene3D(props: CircuitProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      kit="physics.glb"
      className="cir-3d"
      label={props.label}
      fallback={props.fallback}
      autoCam
      setup={(ctx, stage) => buildCircuit(ctx.scene, ctx.canvas, ctx.camera, stage, live)}
    />
  )
}

function buildCircuit(scene: THREE.Scene, canvas: HTMLCanvasElement, camera: THREE.Camera, stage: Stage, live: { current: CircuitProps }) {
  const root = new THREE.Group()
  root.scale.setScalar(0.5)
  root.position.y = 1 // the board is 2 cm thick and its origin is its top face
  scene.add(root)
  const board = stage.part('board')
  if (board) {
    // finer, calmer grain than the beam's wood
    board.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = (m.material as THREE.MeshStandardMaterial).clone()
      if (mat.map) {
        mat.map = mat.map.clone()
        mat.map.wrapS = mat.map.wrapT = THREE.RepeatWrapping
        mat.map.repeat.set(2.6, 2.6)
        mat.map.needsUpdate = true
      }
      mat.color.setRGB(1.08, 1.04, 0.98)
      m.material = mat
    })
    root.add(board)
  }

  const wireMat = new THREE.MeshStandardMaterial({ color: 0xc8402e, roughness: 0.45 })
  const leadRed = new THREE.MeshStandardMaterial({ color: 0xd03a2a, roughness: 0.4 })
  const leadBlack = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.4 })
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xffe27a })
  const dotGeo = new THREE.SphereGeometry(0.42, 10, 8)
  const MAX_DOTS = 160
  const dots = new THREE.InstancedMesh(dotGeo, dotMat, MAX_DOTS)
  dots.frustumCulled = false
  root.add(dots)

  // fixed parts: battery pack, switch, ammeter, voltmeter
  const battery = new THREE.Group()
  root.add(battery)
  const battText = textSprite('', { size: 2.6, color: '#f6e27a' })
  root.add(battText)
  const sw = stage.part('switch')
  const blade = sw?.getObjectByName('switchBlade') ?? null
  const swPos = toBoard([(LEFT + 330) / 2 + 60, BOT])
  if (sw) {
    sw.position.set(swPos.x, 0, swPos.z)
    root.add(sw)
  }
  const swText = textSprite('K', { size: 2.6 })
  swText.position.set(swPos.x, 6, swPos.z)
  root.add(swText)
  const amm = stage.part('ammeter')
  const ammNeedle = amm?.getObjectByName('ammeterNeedle') ?? null
  const ammPos = toBoard([LEFT + 110, TOP])
  if (amm) {
    amm.position.set(ammPos.x, 0, ammPos.z)
    root.add(amm)
  }
  const ammText = textSprite('', { size: 2.6, color: '#7fe0e8' })
  ammText.position.set(ammPos.x, 10.5, ammPos.z)
  root.add(ammText)
  const volt = stage.part('voltmeter')
  const voltNeedle = volt?.getObjectByName('voltmeterNeedle') ?? null
  if (volt) {
    volt.scale.setScalar(0.8)
    root.add(volt)
  }
  const voltText = textSprite('', { size: 2.6, color: '#ffb38f' })
  root.add(voltText)
  let leads: THREE.Mesh[] = []

  // rebuilt when the layout changes
  let built = ''
  let group = new THREE.Group()
  root.add(group)
  let wires: { pts: THREE.Vector3[]; len: number }[] = []
  let bulbs: { mats: Record<string, THREE.MeshStandardMaterial>; halo: THREE.Sprite; light: THREE.PointLight | null; at: THREE.Vector3 }[] = []
  let hitboxes: THREE.Mesh[] = []
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })
  const ends: [THREE.Vector3, THREE.Vector3][] = []

  const rebuild = (p: CircuitProps) => {
    root.remove(group)
    group.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && m.geometry.type === 'TubeGeometry') m.geometry.dispose()
    })
    group = new THREE.Group()
    root.add(group)
    wires = p.wires.map((w) => {
      const pts = w.pts.map(toBoard)
      const path = new THREE.CurvePath<THREE.Vector3>()
      for (let i = 1; i < pts.length; i++) path.add(new THREE.LineCurve3(pts[i - 1], pts[i]))
      const tube = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, pts.length * 12), 0.28, 8), wireMat)
      tube.castShadow = true
      group.add(tube)
      return { pts, len: polyLength(pts) }
    })
    bulbs = []
    hitboxes = []
    ends.length = 0
    p.parts.forEach((part, i) => {
      const place = p.places[i]
      const at = toBoard(place.at)
      const o = stage.part(part.kind === 'bulb' ? 'bulb' : 'resistor')
      if (o) {
        o.position.set(at.x, 0, at.z)
        if (place.vertical) o.rotation.y = Math.PI / 2
        group.add(o)
      }
      const half = new THREE.Vector3(3, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), place.vertical ? Math.PI / 2 : 0)
      ends.push([at.clone().sub(half).setY(1.6), at.clone().add(half).setY(1.6)])
      const hit = new THREE.Mesh(new THREE.BoxGeometry(8, 9, 8), hitMat)
      hit.position.set(at.x, 4, at.z)
      hit.userData.part = i
      group.add(hit)
      hitboxes.push(hit)
      const t = textSprite(part.label, { size: 2.3 })
      t.position.set(at.x + (place.vertical ? 6.5 : 0), part.kind === 'bulb' ? 9.6 : 5, at.z + (place.vertical ? 0 : -3.2))
      t.userData.label = part.label
      t.name = `label${i}`
      group.add(t)
      if (part.kind === 'bulb' && o) {
        const mats = ownMaterials(o, ['filament', 'bulbGlass'])
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
        halo.position.set(at.x, 5.3, at.z)
        group.add(halo)
        const light = bulbs.length < 3 ? new THREE.PointLight(0xffc870, 0, 24, 2) : null
        if (light) {
          light.position.set(at.x, 5.3, at.z)
          group.add(light)
        }
        bulbs.push({ mats, halo, light, at })
      } else bulbs.push({ mats: {}, halo: new THREE.Sprite(), light: null, at })
    })
    // battery pack: one AA cell per 1.5 V, in rows of four
    battery.clear()
    const bp = toBoard([LEFT, MID])
    for (let k = 0; k < p.cells; k++) {
      const c = stage.part('cell')
      if (!c) break
      const col = Math.floor(k / 4)
      const row = k % 4
      const rows = Math.min(4, p.cells)
      c.position.set(bp.x - col * 7 + (p.cells > 4 ? 3.5 : 0), 0, bp.z + (row - (rows - 1) / 2) * 3.1)
      battery.add(c)
    }
    battText.position.set(bp.x + (p.cells > 4 ? 8 : 6), 3.2, bp.z)
  }

  const stop = onPick(canvas, camera, () => [...hitboxes, ...(sw ? [sw] : [])], {
    tap: (hit) => {
      if (!hit) return
      let o: THREE.Object3D | null = hit.object
      while (o && o.userData.part === undefined && o !== sw) o = o.parent
      if (!o) return
      if (o === sw) live.current.onToggle()
      else live.current.onSelect(o.userData.part as number)
    },
  })

  let bladeAngle = 0
  let ammAngle = SWEEP
  let voltAngle = SWEEP
  let keys = ''
  const tmp = new THREE.Vector3()
  const m4 = new THREE.Matrix4()
  const phase: number[] = []
  // auto camera: when the switch is flipped, in on the bulb (the selected part, or the first bulb) for a moment
  let wasClosed = live.current.closed
  let sinceToggle = 99
  const focusAt = new THREE.Vector3()

  return {
    target: new THREE.Vector3(0, 1.5, 1),
    radius: 18,
    extent: new THREE.Vector2(18.5, 8.5),
    dir: new THREE.Vector3(0.05, 0.85, 1),
    orbit: { minPolar: 0.55, maxPolar: 1.35 },
    focus: () => {
      if (sinceToggle > 2.4) return null
      const p = live.current
      const i = p.sel >= 0 && p.parts[p.sel] ? p.sel : p.parts.findIndex((x) => x.kind === 'bulb')
      const s = i >= 0 ? group.getObjectByName(`label${i}`) : undefined
      if (!s) return null
      s.getWorldPosition(focusAt)
      return { target: focusAt.clone().setY(focusAt.y - 1.5), radius: 8 }
    },
    update: (dt: number, t: number) => {
      const p = live.current
      if (p.closed !== wasClosed) {
        wasClosed = p.closed
        sinceToggle = 0
      } else sinceToggle += dt
      const key = `${p.places.map((x) => x.at.join(',') + x.vertical).join('|')}|${p.parts.map((x) => x.kind).join()}|${p.cells}|${p.wires.length}`
      if (key !== built) {
        built = key
        rebuild(p)
      }
      // labels that change
      p.parts.forEach((part, i) => {
        const s = group.getObjectByName(`label${i}`) as THREE.Sprite | undefined
        if (s && s.userData.label !== part.label) {
          s.userData.label = part.label
          setSpriteText(s, part.label, undefined, 2.3)
        }
      })
      const k2 = `${p.uLabel}|${p.ampLabel}|${p.voltLabel}`
      if (k2 !== keys) {
        keys = k2
        setSpriteText(battText, p.uLabel, '#f6e27a', 2.6)
        setSpriteText(ammText, p.ampLabel, '#7fe0e8', 2.6)
        setSpriteText(voltText, p.voltLabel, '#ffb38f', 2.6)
      }

      // switch blade, meter needles
      bladeAngle += ((p.closed ? 0 : 0.95) - bladeAngle) * Math.min(1, dt * 8)
      if (blade) blade.rotation.z = bladeAngle
      ammAngle += (SWEEP - Math.min(1, p.amps / A_MAX) * 2 * SWEEP - ammAngle) * Math.min(1, dt * 5)
      voltAngle += (SWEEP - Math.min(1, p.volts / V_MAX) * 2 * SWEEP - voltAngle) * Math.min(1, dt * 5)
      if (ammNeedle) ammNeedle.rotation.z = ammAngle
      if (voltNeedle) voltNeedle.rotation.z = voltAngle

      // bulbs
      p.parts.forEach((part, i) => {
        const b = bulbs[i]
        if (!b || part.kind !== 'bulb') return
        const g = part.burnt ? 0 : part.glow
        const fil = b.mats.filament
        if (fil) {
          fil.emissive.setRGB(1, 0.62, 0.25)
          fil.emissiveIntensity = g > 0.01 ? 0.6 + g * 2.4 : 0
        }
        const gl = b.mats.bulbGlass as THREE.MeshPhysicalMaterial | undefined
        if (gl) {
          gl.color.set(part.burnt ? 0x4a4440 : 0xffffff)
          gl.emissive?.setRGB(1, 0.85, 0.55)
          gl.emissiveIntensity = g * 0.1
        }
        b.halo.visible = g > 0.02
        b.halo.scale.setScalar(4 + g * 9)
        b.halo.material.opacity = Math.min(0.8, g * 0.8)
        if (b.light) b.light.intensity = g * 70
      })

      // voltmeter in front of the selected part, with its two leads
      const sel = Math.min(p.sel, p.parts.length - 1)
      const place = p.places[sel]
      if (volt && place && ends[sel]) {
        const at = toBoard(place.at)
        const vp = place.vertical ? new THREE.Vector3(at.x, 0, 16) : new THREE.Vector3(at.x, 0, 1.5)
        volt.position.lerp(vp, Math.min(1, dt * 6))
        voltText.position.set(volt.position.x, 8.8, volt.position.z)
        leads.forEach((l) => {
          root.remove(l)
          l.geometry.dispose()
        })
        leads = []
        const posts = [new THREE.Vector3(-2.1, 6, 1.2), new THREE.Vector3(2.1, 6, 1.2)].map((v) => v.add(volt.position))
        ends[sel].forEach((e, k) => {
          const a = posts[k]
          const mid = a.clone().lerp(e, 0.5)
          mid.y += 5
          const curve = new THREE.CatmullRomCurve3([a, mid, e])
          const lead = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.22, 6), k ? leadBlack : leadRed)
          root.add(lead)
          leads.push(lead)
        })
      }

      // current dots
      let n = 0
      wires.forEach((w, wi) => {
        const cur = p.closed ? (p.wires[wi]?.current ?? 0) : 0
        if (cur <= 1e-6) return
        const count = Math.max(2, Math.round(w.len / 4.5))
        phase[wi] = ((phase[wi] ?? 0) + dt * (4 + cur * 14)) % w.len
        for (let j = 0; j < count && n < MAX_DOTS; j++) {
          pointAt(w.pts, (phase[wi] + (j * w.len) / count) % w.len, tmp)
          m4.makeTranslation(tmp.x, tmp.y + 0.05 * Math.sin(t * 9 + j), tmp.z)
          dots.setMatrixAt(n++, m4)
        }
      })
      dots.count = n
      dots.instanceMatrix.needsUpdate = true
    },
    dispose: () => {
      stop()
      dotGeo.dispose()
    },
  }
}
