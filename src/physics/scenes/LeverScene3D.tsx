import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'
import { onPick } from '../../lab3d/picking'

/*
 * The seesaw in 3-D (modelled in cm, shown at half scale): a wooden beam on an A-frame, brass hooks every
 * 10 cm, slotted iron masses hanging straight down from the hooks whatever the tilt. Tap a hook to hang
 * the selected mass there (tap again to take it off) — the same rules as the 2-D game.
 */

export interface LeverWeight {
  id: number
  pos: number
  kg: number
  fixed: boolean
}

export interface LeverProps {
  weights: LeverWeight[]
  /** Degrees, positive = right side down (as in the 2-D drawing). */
  tilt: number
  balanced: boolean
  /** Positions that can't be used (the puzzle's left side). */
  locked: (pos: number) => boolean
  selectedKg: number
  onPlace: (pos: number) => void
  labels: { left: string; right: string }
  fallback: ReactNode
  label: string
}

const PEGS = 5
const PIVOT_Y = 24
/** The A-frame stands on a 14 cm riser so a full stack of masses clears the bench even when tilted. */
const RISER = 14
const DISC = 1.15
const DISC_R = 3

export function LeverScene3D(props: LeverProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      kit="physics.glb"
      className="lev-3d"
      label={props.label}
      fallback={props.fallback}
      setup={(ctx, stage) => {
        const root = new THREE.Group()
        root.scale.setScalar(0.5)
        ctx.scene.add(root)
        const riser = new THREE.Mesh(new RoundedBoxGeometry(38, RISER, 20, 3, 0.8), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.55, metalness: 0.1 }))
        riser.position.y = RISER / 2
        riser.castShadow = riser.receiveShadow = true
        root.add(riser)
        const fulcrum = stage.part('fulcrum')
        if (fulcrum) {
          fulcrum.position.y = RISER
          root.add(fulcrum)
        }
        const beamPivot = new THREE.Group()
        beamPivot.position.y = RISER + PIVOT_Y
        root.add(beamPivot)
        const beam = stage.part('beam') ?? new THREE.Mesh(new THREE.BoxGeometry(112, 4.4, 3.2), new THREE.MeshStandardMaterial({ color: 0xa8743f }))
        beamPivot.add(beam)

        // invisible tap targets above each hook, moving with the beam
        const hits: THREE.Mesh[] = []
        const hitMat = new THREE.MeshBasicMaterial({ visible: false })
        for (let pos = -PEGS; pos <= PEGS; pos++) {
          if (pos === 0) continue
          const h = new THREE.Mesh(new THREE.BoxGeometry(9, 34, 10), hitMat)
          h.position.set(pos * 10, -12, 0)
          h.userData.pos = pos
          beamPivot.add(h)
          hits.push(h)
        }
        // position numbers on the beam
        for (let pos = -PEGS; pos <= PEGS; pos++) {
          if (pos === 0) continue
          const n = textSprite(String(Math.abs(pos)), { size: 3.4 })
          n.position.set(pos * 10, 5.4, 2)
          beamPivot.add(n)
        }

        // hanging masses: one hanger per hook, a disc per kg (yours orange, the puzzle's blue)
        const discGeo = new THREE.CylinderGeometry(DISC_R, DISC_R, DISC * 0.9, 36)
        const rodGeo = new THREE.CylinderGeometry(0.15, 0.15, 1, 8)
        const fixedMat = new THREE.MeshStandardMaterial({ color: 0x4f78b8, metalness: 0.6, roughness: 0.35 })
        const mineMat = new THREE.MeshStandardMaterial({ color: 0xd98a3a, metalness: 0.6, roughness: 0.35 })
        const ghostMat = new THREE.MeshStandardMaterial({ color: 0xf6e27a, transparent: true, opacity: 0.45, depthWrite: false })
        const brass = new THREE.MeshStandardMaterial({ color: 0xd4a85a, metalness: 1, roughness: 0.3 })
        const hangers = new Map<number, THREE.Group>()
        const kgLabels = new Map<number, THREE.Sprite>()
        let builtKey = ''
        let hover: number | null = null
        let ghost: THREE.Group | null = null
        const makeStack = (list: { kg: number; fixed: boolean }[], mat?: THREE.Material) => {
          const g = new THREE.Group()
          const total = list.reduce((a, w) => a + w.kg, 0)
          // the group's origin is the hook: a short hanger rod, then the slotted masses
          const rod = new THREE.Mesh(rodGeo, brass)
          rod.scale.y = 2.4 + total * DISC
          rod.position.y = -(2.4 + total * DISC) / 2
          g.add(rod)
          let y = -2.2 - DISC / 2
          for (const w of list)
            for (let k = 0; k < w.kg; k++) {
              const d = new THREE.Mesh(discGeo, mat ?? (w.fixed ? fixedMat : mineMat))
              d.position.y = y
              d.castShadow = true
              g.add(d)
              y -= DISC
            }
          return g
        }
        const rebuild = () => {
          hangers.forEach((g) => root.remove(g))
          hangers.clear()
          kgLabels.forEach((s) => root.remove(s))
          kgLabels.clear()
          for (let pos = -PEGS; pos <= PEGS; pos++) {
            const list = live.current.weights.filter((w) => w.pos === pos)
            if (!list.length) continue
            const g = makeStack(list)
            root.add(g)
            hangers.set(pos, g)
            const lbl = textSprite(list.map((w) => `${w.kg} kg`).join(' + '), { size: 3.2, color: list.some((w) => !w.fixed) ? '#ffd29a' : '#bcd4ff' })
            root.add(lbl)
            kgLabels.set(pos, lbl)
          }
        }

        const mLeft = textSprite('', { size: 4.2, color: '#bcd4ff' })
        const mRight = textSprite('', { size: 4.2, color: '#ffd29a' })
        mLeft.position.set(-36, 4, 14)
        mRight.position.set(36, 4, 14)
        root.add(mLeft, mRight)
        let lk = ''
        let angle = 0
        const hook = new THREE.Vector3()

        const stop = onPick(ctx.canvas, ctx.camera, () => hits, {
          tap: (hit) => {
            const pos = hit?.object.userData.pos as number | undefined
            if (pos !== undefined && !live.current.locked(pos)) live.current.onPlace(pos)
          },
          hover: (hit) => {
            const pos = hit?.object.userData.pos as number | undefined
            hover = pos !== undefined && !live.current.locked(pos) ? pos : null
          },
        })

        return {
          target: new THREE.Vector3(0, 10.5, 0),
          radius: 16,
          extent: new THREE.Vector2(33, 16),
          dir: new THREE.Vector3(0.1, 0.16, 1),
          update: (dt, t) => {
            const p = live.current
            const key = p.weights.map((w) => `${w.id}:${w.pos}:${w.kg}`).join(',')
            if (key !== builtKey) {
              builtKey = key
              rebuild()
            }
            if (p.labels.left + p.labels.right !== lk) {
              lk = p.labels.left + p.labels.right
              setSpriteText(mLeft, p.labels.left, '#bcd4ff', 4.2)
              setSpriteText(mRight, p.labels.right, '#ffd29a', 4.2)
            }
            // ease the tilt, with a little overshoot like a real beam
            const want = -THREE.MathUtils.degToRad(p.tilt)
            angle += (want - angle) * Math.min(1, dt * 3.5)
            beamPivot.rotation.z = angle + (p.balanced ? Math.sin(t * 2) * 0.002 : 0)
            beamPivot.updateMatrixWorld()
            root.updateMatrixWorld()
            const place = (g: THREE.Object3D, pos: number) => {
              hook.set(pos * 10 + 0.5, -4.2, 0)
              beamPivot.localToWorld(hook)
              root.worldToLocal(hook)
              g.position.copy(hook)
              g.rotation.z = Math.sin(t * 1.7 + pos) * 0.01
            }
            hangers.forEach((g, pos) => place(g, pos))
            kgLabels.forEach((s, pos) => {
              const g = hangers.get(pos)
              const n = p.weights.filter((w) => w.pos === pos).reduce((a, w) => a + w.kg, 0)
              if (g) s.position.set(g.position.x, g.position.y - 6.2 - n * DISC, 4)
            })
            // ghost of the selected mass under the hovered hook
            if (ghost) {
              root.remove(ghost)
              ghost = null
            }
            if (hover !== null) {
              const below = p.weights.filter((w) => w.pos === hover).reduce((a, w) => a + w.kg, 0)
              ghost = makeStack([{ kg: p.selectedKg, fixed: false }], ghostMat)
              place(ghost, hover)
              ghost.position.y -= below * DISC
              root.add(ghost)
            }
          },
          dispose: () => {
            stop()
            discGeo.dispose()
            rodGeo.dispose()
          },
        }
      }}
    />
  )
}
