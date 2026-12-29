import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { dotTexture, setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'
import type { Stage } from '../../lab3d/stage'
import type { ThreeCtx } from '../../components/organic/three/common'

/*
 * Refraction in 3-D, the way it is done with a school optics kit (modelled in cm, half scale):
 *  - Boundary: an upright protractor disc with D-shaped blocks of the two media on it. The laser rides
 *    on the rim and always aims at the centre, so it crosses the curved face head-on (no bending there)
 *    and only the flat boundary refracts — exactly the textbook picture. Drag the laser round the rim.
 *  - Prism: a ray box sends white light (or a red laser) into a glass prism; the colours fan out onto a
 *    white card.
 */

export type MediumKind = 'air' | 'water' | 'glass' | 'diamond'

export interface BoundaryProps {
  top: MediumKind
  bottom: MediumKind
  iDeg: number
  rDeg: number | null
  reflOpacity: number
  onAngle: (deg: number) => void
  labels: { top: string; bottom: string; normal: string; i: string; r: string }
  fallback: ReactNode
  label: string
}

const DISC_R = 20
const BLOCK_R = 13
const BLOCK_T = 3
const BEAM_Z = 1.9
const PIVOT_Y = 24 // disc centre above the bench (cm)

function mediumMaterial(m: MediumKind): THREE.MeshPhysicalMaterial | null {
  switch (m) {
    case 'air':
      return null
    case 'water':
      return new THREE.MeshPhysicalMaterial({ color: 0x5aa8ff, transparent: true, opacity: 0.42, roughness: 0.05, clearcoat: 1, depthWrite: false, envMapIntensity: 1.2 })
    case 'glass':
      return new THREE.MeshPhysicalMaterial({ color: 0xb8efe2, transparent: true, opacity: 0.45, roughness: 0.02, clearcoat: 1, depthWrite: false, envMapIntensity: 1.5 })
    case 'diamond':
      return new THREE.MeshPhysicalMaterial({ color: 0xe8e0ff, transparent: true, opacity: 0.55, roughness: 0, metalness: 0.1, clearcoat: 1, depthWrite: false, envMapIntensity: 3, iridescence: 0.6 })
  }
}

function protractorTexture(): THREE.CanvasTexture {
  const S = 1024
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const cx = S / 2
  const R = S / 2 - 6
  g.fillStyle = '#f6f4ec'
  g.beginPath()
  g.arc(cx, cx, R, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#26443a'
  g.lineWidth = 6
  g.stroke()
  g.fillStyle = '#26443a'
  g.font = 'bold 30px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let d = 0; d < 360; d++) {
    // angles measured from the vertical normal, like the lesson
    const a = (d * Math.PI) / 180
    const sx = Math.sin(a)
    const sy = -Math.cos(a)
    const L = d % 10 === 0 ? 46 : d % 5 === 0 ? 30 : 16
    g.lineWidth = d % 10 === 0 ? 4 : 2
    g.beginPath()
    g.moveTo(cx + sx * R, cx + sy * R)
    g.lineTo(cx + sx * (R - L), cx + sy * (R - L))
    g.stroke()
    if (d % 10 === 0) {
      const v = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d
      g.fillText(String(v), cx + sx * (R - 78), cx + sy * (R - 78))
    }
  }
  // the normal and the boundary
  g.setLineDash([18, 14])
  g.lineWidth = 4
  g.strokeStyle = 'rgba(38,68,58,0.7)'
  g.beginPath()
  g.moveTo(cx, 40)
  g.lineTo(cx, S - 40)
  g.stroke()
  g.setLineDash([])
  g.lineWidth = 5
  g.beginPath()
  g.moveTo(40, cx)
  g.lineTo(S - 40, cx)
  g.stroke()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  // the cylinder cap's UVs run a quarter turn from the picture's
  t.center.set(0.5, 0.5)
  t.rotation = Math.PI / 2
  return t
}

/** A bright beam (core + soft glow) between two points; returns the group so it can be faded. */
function beamBetween(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, color: THREE.ColorRepresentation, width = 0.22): THREE.Group {
  const g = new THREE.Group()
  const len = a.distanceTo(b)
  if (len < 0.01) return g
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
  const core = new THREE.Mesh(new THREE.CylinderGeometry(width, width, len, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false, depthWrite: false }))
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(width * 3, width * 3, len, 12), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }))
  ;(core.material as THREE.MeshBasicMaterial).color.set(color).lerp(new THREE.Color(0xffffff), 0.55)
  for (const m of [core, glow]) {
    m.quaternion.copy(q)
    m.position.copy(a).lerp(b, 0.5)
    m.renderOrder = 8
    g.add(m)
  }
  parent.add(g)
  return g
}
function disposeGroup(g: THREE.Object3D) {
  g.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) m.geometry.dispose()
    if (m.isMesh || (o as THREE.Sprite).isSprite) (m.material as THREE.Material).dispose()
  })
  g.parent?.remove(g)
}

/** The laser pen alone (its stand hidden), aperture at the origin pointing +x. */
function laserPen(stage: Stage): THREE.Object3D {
  const l = stage.part('laser') ?? new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 12).rotateZ(Math.PI / 2).translate(-6, 0, 0), new THREE.MeshStandardMaterial({ color: 0x222 }))
  for (const n of ['laserPost', 'laserBase', 'laserClamp']) {
    const o = l.getObjectByName(n)
    if (o) o.visible = false
  }
  return l
}

export function BoundaryScene3D(props: BoundaryProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return <LabCanvas kit="physics.glb" className="refr-3d" label={props.label} fallback={props.fallback} setup={(ctx, stage) => buildBoundary(ctx, stage, live)} />
}

function buildBoundary(ctx: ThreeCtx, stage: Stage, live: { current: BoundaryProps }) {
  const root = new THREE.Group()
  root.scale.setScalar(0.5)
  ctx.scene.add(root)
  const disc = new THREE.Group()
  disc.position.y = PIVOT_Y
  root.add(disc)
  // stand: a heavy foot and a post behind the disc
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b3035, roughness: 0.5, metalness: 0.3 })
  const foot = new THREE.Mesh(new RoundedBoxGeometry(26, 2, 12, 3, 0.6), dark)
  foot.position.set(0, 1, -2)
  foot.castShadow = foot.receiveShadow = true
  root.add(foot)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, PIVOT_Y - 1, 20), new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.25 }))
  post.position.set(0, (PIVOT_Y + 1) / 2, -1.8)
  root.add(post)
  // protractor disc
  const face = new THREE.Mesh(new THREE.CylinderGeometry(DISC_R, DISC_R, 0.6, 96).rotateX(Math.PI / 2), [
    new THREE.MeshStandardMaterial({ color: 0x26443a, roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ map: protractorTexture(), roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ color: 0x26443a }),
  ])
  // CylinderGeometry groups: 0 side, 1 top cap, 2 bottom cap; after rotateX the top cap faces +z
  face.castShadow = face.receiveShadow = true
  disc.add(face)

  // D-shaped media blocks on the disc face
  const half = (up: boolean) => {
    const sh = new THREE.Shape()
    sh.absarc(0, 0, BLOCK_R, up ? 0 : Math.PI, up ? Math.PI : Math.PI * 2, false)
    sh.closePath()
    const geo = new THREE.ExtrudeGeometry(sh, { depth: BLOCK_T, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 2, curveSegments: 64 })
    geo.translate(0, 0, 0.4)
    return geo
  }
  const topGeo = half(true)
  const botGeo = half(false)
  const topBlock = new THREE.Mesh(topGeo)
  const botBlock = new THREE.Mesh(botGeo)
  topBlock.renderOrder = botBlock.renderOrder = 5
  disc.add(topBlock, botBlock)
  let mediaKey = ''

  // laser on the rim
  const laser = laserPen(stage)
  disc.add(laser)
  const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xff3a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  dot.scale.setScalar(3)
  dot.position.set(0, 0, BEAM_Z)
  disc.add(dot)

  const beams = new THREE.Group()
  disc.add(beams)
  const arcs = new THREE.Group()
  disc.add(arcs)
  const iText = textSprite('', { size: 2.2, color: '#ffd84d' })
  const rText = textSprite('', { size: 2.2, color: '#7fe0e8' })
  const topText = textSprite('', { size: 2.2 })
  const botText = textSprite('', { size: 2.2 })
  const nText = textSprite('', { size: 1.8, color: '#26443a' })
  ;[iText, rText, topText, botText, nText].forEach((s) => disc.add(s))
  topText.position.set(-DISC_R - 9, 7, 0)
  botText.position.set(-DISC_R - 9, -7, 0)
  nText.material.depthTest = true
  nText.position.set(4, DISC_R - 8.2, 0.5)
  let key = ''
  let labelKey = ''

  // drag the laser round the upper-left quarter
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const plane = new THREE.Plane()
  const hitP = new THREE.Vector3()
  let dragging = false
  const cast = (e: PointerEvent) => {
    const r = ctx.canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, ctx.camera)
  }
  const down = (e: PointerEvent) => {
    cast(e)
    if (ray.intersectObject(laser, true).length) {
      dragging = true
      ctx.canvas.setPointerCapture(e.pointerId)
      e.stopImmediatePropagation()
    }
  }
  const move = (e: PointerEvent) => {
    cast(e)
    if (!dragging) {
      ctx.canvas.style.cursor = ray.intersectObject(laser, true).length ? 'grab' : ''
      return
    }
    const n = new THREE.Vector3(0, 0, 1).transformDirection(disc.matrixWorld)
    plane.setFromNormalAndCoplanarPoint(n, disc.localToWorld(new THREE.Vector3(0, 0, BEAM_Z)))
    if (ray.ray.intersectPlane(plane, hitP)) {
      const p = disc.worldToLocal(hitP.clone())
      const a = (Math.atan2(-p.x, p.y) * 180) / Math.PI
      live.current.onAngle(Math.round(Math.max(0, Math.min(85, a))))
    }
  }
  const up = () => (dragging = false)
  ctx.canvas.addEventListener('pointerdown', down, { capture: true })
  ctx.canvas.addEventListener('pointermove', move)
  ctx.canvas.addEventListener('pointerup', up)

  const rad = THREE.MathUtils.degToRad
  const arcLine = (from: number, to: number, radius: number, down: boolean, color: string) => {
    const pts: THREE.Vector3[] = []
    for (let k = 0; k <= 24; k++) {
      const a = rad(from + ((to - from) * k) / 24)
      pts.push(new THREE.Vector3(Math.sin(a) * radius, (down ? -1 : 1) * Math.cos(a) * radius, BEAM_Z + 0.05))
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, depthTest: false }))
    l.renderOrder = 9
    arcs.add(l)
  }

  return {
    target: new THREE.Vector3(-2, PIVOT_Y * 0.5 * 0.95, 0),
    radius: 13,
    extent: new THREE.Vector2(17, 13),
    dir: new THREE.Vector3(0.1, 0.12, 1),
    orbit: { minAzimuth: -0.6, maxAzimuth: 0.6 },
    update: () => {
      const p = live.current
      const mk = p.top + p.bottom
      if (mk !== mediaKey) {
        mediaKey = mk
        for (const [b, m] of [
          [topBlock, p.top],
          [botBlock, p.bottom],
        ] as const) {
          const mat = mediumMaterial(m)
          b.visible = !!mat
          if (mat) {
            ;(b.material as THREE.Material).dispose?.()
            b.material = mat
          }
        }
      }
      const lk = `${p.labels.top}|${p.labels.bottom}|${p.labels.normal}`
      if (lk !== labelKey) {
        labelKey = lk
        setSpriteText(topText, p.labels.top, undefined, 2.2)
        setSpriteText(botText, p.labels.bottom, undefined, 2.2)
        setSpriteText(nText, p.labels.normal, '#26443a', 1.8)
      }
      const k = `${p.iDeg}|${p.rDeg}|${p.reflOpacity.toFixed(2)}|${p.labels.i}|${p.labels.r}`
      if (k === key) return
      key = k
      // laser on the rim, aiming at the centre
      const i = rad(p.iDeg)
      const rim = DISC_R - 1.5
      const src = new THREE.Vector3(-Math.sin(i) * rim, Math.cos(i) * rim, BEAM_Z)
      laser.position.copy(src)
      laser.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), src.clone().negate().setZ(0).normalize())
      // beams
      while (beams.children.length) disposeGroup(beams.children[0])
      while (arcs.children.length) disposeGroup(arcs.children[0])
      const O = new THREE.Vector3(0, 0, BEAM_Z)
      beamBetween(beams, src, O, 0xff3a2a)
      const refl = new THREE.Vector3(Math.sin(i) * (DISC_R - 2), Math.cos(i) * (DISC_R - 2), BEAM_Z)
      const rb = beamBetween(beams, O, refl, 0xff3a2a, 0.18)
      rb.children.forEach((m) => (((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity *= p.reflOpacity))
      if (p.rDeg !== null) {
        const r = rad(p.rDeg)
        beamBetween(beams, O, new THREE.Vector3(Math.sin(r) * (DISC_R - 2), -Math.cos(r) * (DISC_R - 2), BEAM_Z), 0xff3a2a)
      }
      if (p.iDeg > 2) arcLine(-p.iDeg, 0, 7, false, '#ffd84d')
      if (p.rDeg !== null && p.rDeg > 2) arcLine(0, p.rDeg, 7, true, '#7fe0e8')
      setSpriteText(iText, p.labels.i, '#ffd84d', 2.2)
      setSpriteText(rText, p.labels.r, '#7fe0e8', 2.2)
      iText.position.set(-Math.sin(i / 2) * 10.5 - 1.5, Math.cos(i / 2) * 10.5, BEAM_Z + 1)
      iText.visible = p.iDeg > 2
      if (p.rDeg !== null) {
        const r = rad(p.rDeg)
        rText.position.set(Math.sin(r / 2) * 10.5 + 1.5, -Math.cos(r / 2) * 10.5, BEAM_Z + 1)
      }
      rText.visible = p.rDeg !== null && p.rDeg > 2
    },
    dispose: () => {
      ctx.canvas.removeEventListener('pointerdown', down, { capture: true })
      ctx.canvas.removeEventListener('pointermove', move)
      ctx.canvas.removeEventListener('pointerup', up)
      topGeo.dispose()
      botGeo.dispose()
    },
  }
}

/* ------------------------------------------------------------------ prism */

type V = [number, number]
export interface PrismRay {
  color: string
  pts: V[]
  out: V | null
}
export interface PrismProps {
  rays: PrismRay[]
  white: boolean
  fallback: ReactNode
  label: string
}

const PK = 20 / 340 // cm per drawing unit (the drawing's prism side is 340; this prism is 20 cm)
const PRISM_BASE_Y = 414
const PRISM_LIFT = 9 // prism base above the bench (cm)
const toP = (p: V) => new THREE.Vector3((p[0] - 500) * PK, PRISM_LIFT + (PRISM_BASE_Y - p[1]) * PK, 0)
const CARD_X = 26

export function PrismScene3D(props: PrismProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return <LabCanvas kit="physics.glb" className="refr-3d" label={props.label} fallback={props.fallback} setup={(ctx, stage) => buildPrism(ctx, stage, live)} />
}

function buildPrism(ctx: ThreeCtx, stage: Stage, live: { current: PrismProps }) {
  const root = new THREE.Group()
  root.scale.setScalar(0.5)
  ctx.scene.add(root)
  const dark = new THREE.MeshStandardMaterial({ color: 0x24292e, roughness: 0.55, metalness: 0.2 })
  // prism on a stand
  const prism = stage.part('prism')
  if (prism) {
    prism.scale.set(2, 2, 2)
    prism.position.y = PRISM_LIFT
    root.add(prism)
  }
  const table = new THREE.Mesh(new RoundedBoxGeometry(24, 1, 14, 3, 0.3), dark)
  table.position.y = PRISM_LIFT - 0.5
  table.castShadow = table.receiveShadow = true
  root.add(table)
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, PRISM_LIFT - 1, 24), dark)
  stem.position.y = (PRISM_LIFT - 1) / 2
  root.add(stem)
  // ray box on the left (its slit is where the white beam starts)
  const box = new THREE.Group()
  const body = new THREE.Mesh(new RoundedBoxGeometry(9, 6, 6, 3, 0.6), dark)
  box.add(body)
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }))
  slit.position.x = 4.52
  slit.rotation.y = Math.PI / 2
  box.add(slit)
  root.add(box)
  // white card on the right
  const card = new THREE.Mesh(new RoundedBoxGeometry(0.5, 20, 14, 2, 0.2), new THREE.MeshStandardMaterial({ color: 0xb9b8b2, roughness: 0.95 }))
  card.position.set(CARD_X + 0.3, PRISM_LIFT + 1, 0)
  card.castShadow = true
  root.add(card)
  const cardFoot = new THREE.Mesh(new RoundedBoxGeometry(6, 1, 10, 2, 0.3), dark)
  cardFoot.position.set(CARD_X + 0.3, 0.5, 0)
  root.add(cardFoot)
  const cardPost = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, PRISM_LIFT - 9, 12), dark)
  cardPost.position.set(CARD_X + 0.3, (PRISM_LIFT - 9) / 2 + 1, 0)
  root.add(cardPost)

  const beams = new THREE.Group()
  root.add(beams)
  let key = ''
  return {
    // from the light's side, so the spectrum on the card is in view
    target: new THREE.Vector3(-1, (PRISM_LIFT + 8) * 0.5, 0),
    radius: 14,
    extent: new THREE.Vector2(18.5, 8),
    dir: new THREE.Vector3(-0.55, 0.24, 1),
    orbit: { minAzimuth: -1.1, maxAzimuth: 0.6 },
    update: () => {
      const p = live.current
      const k = JSON.stringify(p.rays)
      if (k === key) return
      key = k
      while (beams.children.length) disposeGroup(beams.children[0])
      p.rays.forEach((r, idx) => {
        const a = toP(r.pts[0])
        const b = toP(r.pts[1])
        if (idx === 0) {
          // the incoming beam starts at the ray box's slit
          const dir = b.clone().sub(a).normalize()
          const start = b.clone().addScaledVector(dir, -22)
          box.position.copy(start).addScaledVector(dir, -4.6)
          box.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir)
          beamBetween(beams, start, b, p.white ? 0xffffff : r.color, 0.3)
        }
        if (r.pts[2]) {
          const c = toP(r.pts[2])
          beamBetween(beams, b, c, r.color, 0.16)
          if (r.out) {
            let d = toP(r.out)
            // stop at the card and leave a coloured spot
            if (d.x > CARD_X) d = c.clone().lerp(d, (CARD_X - c.x) / (d.x - c.x))
            beamBetween(beams, c, d, r.color, 0.2)
            const spot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: r.color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
            spot.position.set(d.x - 0.2, d.y, 0)
            spot.scale.setScalar(3.4)
            beams.add(spot)
          }
        }
      })
    },
  }
}
