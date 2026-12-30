import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'
import { Arrow3D, Bubbles3D, Ripples3D } from '../../lab3d/helpers'
import { cssToColor } from '../../lab3d/liquid'

/*
 * Sink or float in 3-D (1 unit = 1 cm): a 40 × 20 × 24 cm glass tank, liquid to 18 cm, a 10 cm cube.
 * The cube really falls: gravity, then buoyancy for the part under the surface and water drag, so it
 * bobs to the same resting depth the lab computes (submerged share = D(object) / D(liquid)).
 */

export interface FloatProps {
  matId: string
  matColor: string
  rhoObj: number
  liqId: string
  liqColor: string
  rhoLiq: number
  dropped: boolean
  settled: boolean
  weight: number
  buoyancy: number
  fullBuoyancy: number
  labels: { p: string; a: string; rho: string; liquid: string }
  fallback: ReactNode
  label: string
}

const SIDE = 10
const SURFACE = 18
const FLOOR = 0.4
const START = 34

function cubeMaterial(id: string, color: string): THREE.MeshPhysicalMaterial {
  const c = new THREE.Color(color)
  switch (id) {
    case 'ice':
      return new THREE.MeshPhysicalMaterial({ color: 0xe8f7ff, roughness: 0.12, transmission: 0.85, thickness: 6, ior: 1.31, envMapIntensity: 1.2 })
    case 'aluminium':
      return new THREE.MeshPhysicalMaterial({ color: 0xd8dde2, metalness: 1, roughness: 0.28 })
    case 'iron':
      return new THREE.MeshPhysicalMaterial({ color: 0x6e757c, metalness: 0.9, roughness: 0.45 })
    case 'gold':
      return new THREE.MeshPhysicalMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.18 })
    case 'plastic':
      return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.6 })
    case 'brick':
      return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.95 })
    default:
      return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.8, sheen: 0.3 })
  }
}

function liquidMat(id: string, color: string): THREE.MeshPhysicalMaterial {
  if (id === 'mercury') return new THREE.MeshPhysicalMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.08, envMapIntensity: 1.3 })
  const { color: c, alpha } = cssToColor(color)
  return new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: Math.min(0.6, alpha * 0.85), roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, envMapIntensity: 1.4 })
}

export function FloatScene3D(props: FloatProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      autoCam
      kit="physics.glb"
      className="flt-3d"
      label={props.label}
      fallback={props.fallback}
      setup={(ctx, stage) => {
        // modelled in cm; half scale puts it on the same bench as the chemistry kit (1 unit ≈ 2 cm)
        const root = new THREE.Group()
        root.scale.setScalar(0.5)
        ctx.scene.add(root)
        const tank = stage.part('tank')
        if (tank) root.add(tank)

        // liquid block + its surface
        let liqKey = ''
        const liqGeo = new THREE.BoxGeometry(39.2, SURFACE - FLOOR, 19.2)
        const liquid = new THREE.Mesh(liqGeo, liquidMat('water', 'rgba(90,170,255,0.4)'))
        liquid.position.y = FLOOR + (SURFACE - FLOOR) / 2
        liquid.renderOrder = 2
        root.add(liquid)
        const liqLabel = textSprite('', { size: 2.2 })
        liqLabel.position.set(11, 3.2, 11)
        root.add(liqLabel)

        // cube
        let cubeKey = ''
        const cube = new THREE.Mesh(new THREE.BoxGeometry(SIDE, SIDE, SIDE, 1, 1, 1), cubeMaterial('wood', '#a8743f'))
        cube.castShadow = true
        root.add(cube)
        const rhoLabel = textSprite('', { size: 2.2, color: '#f6e27a' })
        root.add(rhoLabel)

        const arrowP = new Arrow3D(0xff6b5a, 0.35)
        const arrowA = new Arrow3D(0x6fd6ff, 0.35)
        root.add(arrowP.group, arrowA.group)
        const ripples = new Ripples3D(root)
        const bubbles = new Bubbles3D(root)

        // simple physics of the cube's centre height
        let y = START + SIDE / 2
        let v = 0
        let wasDropped = false
        let tSince = 0

        return {
          target: new THREE.Vector3(0, 7.5, 0),
          radius: 12.5,
          dir: new THREE.Vector3(0.18, 0.28, 1),
          focus: () => (live.current.dropped && tSince < 4.2 ? { target: new THREE.Vector3(0, Math.max(y, FLOOR + 7), 0), radius: 9 } : null),
          update: (dt, t) => {
            const p = live.current
            if (p.liqId !== liqKey) {
              liqKey = p.liqId
              ;(liquid.material as THREE.Material).dispose()
              liquid.material = liquidMat(p.liqId, p.liqColor)
              setSpriteText(liqLabel, p.labels.liquid, undefined, 2.2)
            }
            if (p.matId !== cubeKey) {
              cubeKey = p.matId
              ;(cube.material as THREE.Material).dispose()
              cube.material = cubeMaterial(p.matId, p.matColor)
              setSpriteText(rhoLabel, p.labels.rho, '#f6e27a', 2.2)
            }
            if (p.dropped && !wasDropped) {
              y = START + SIDE / 2
              v = 0
              tSince = 0
            }
            wasDropped = p.dropped
            const g = 981
            // real time even at a low frame rate, in small steps so the bobbing stays stable
            const span = Math.min(dt, 0.1)
            const steps = Math.max(1, Math.ceil(span / (1 / 240)))
            if (!p.dropped) {
              y += (START + SIDE / 2 - y) * Math.min(1, dt * 6)
              v = 0
            } else {
              tSince += dt
              // sub-step for stability
              for (let s = 0; s < steps; s++) {
                const h = span / steps
                const bottom = y - SIDE / 2
                const under = Math.max(0, Math.min(SIDE, SURFACE - bottom)) / SIDE
                const wasAbove = bottom > SURFACE
                // acceleration in cm/s²: gravity, buoyancy (share under the surface), drag in the liquid
                const a = -g + g * (p.rhoLiq / p.rhoObj) * under - v * (under > 0 ? 6 + 4 * under : 0.2)
                v += a * h
                y += v * h
                if (y - SIDE / 2 < FLOOR) {
                  y = FLOOR + SIDE / 2
                  v = Math.max(0, -v * 0.15)
                }
                if (wasAbove && y - SIDE / 2 <= SURFACE) {
                  ripples.add(0, SURFACE, 0, 14)
                  for (let k = 0; k < 18; k++) bubbles.spawn(new THREE.Vector3((Math.random() - 0.5) * 10, SURFACE - 2 - Math.random() * 6, (Math.random() - 0.5) * 8), SURFACE, 0.2 + Math.random() * 0.3)
                }
              }
              // a gentle bob once floating
              if (p.settled && p.rhoObj < p.rhoLiq) y += Math.sin(t * 2.2) * 0.02
            }
            cube.position.set(0, y, 0)
            cube.rotation.z = p.dropped ? Math.sin(tSince * 3) * Math.exp(-tSince * 2) * 0.08 : 0
            rhoLabel.position.set(-SIDE / 2 - 5, y + SIDE / 2 - 1, SIDE / 2)

            // force arrows, to one scale: the bigger of P and the full buoyant force = 12 cm
            const show = p.settled
            arrowP.group.visible = arrowA.group.visible = show
            if (show) {
              const k = 12 / Math.max(p.weight, p.fullBuoyancy)
              const c = new THREE.Vector3(0, y, SIDE / 2 + 0.6)
              arrowP.set(c.clone().add(new THREE.Vector3(-2.2, 0, 0)), new THREE.Vector3(0, -1, 0), Math.max(1.5, p.weight * k))
              arrowA.set(c.clone().add(new THREE.Vector3(2.2, 0, 0)), new THREE.Vector3(0, 1, 0), Math.max(1.5, p.buoyancy * k))
              if (!arrowP.label || arrowP.label.userData.text !== p.labels.p) {
                arrowP.setLabel(p.labels.p, '#ffb3a8', 2.4)
                arrowP.label!.userData.text = p.labels.p
              }
              if (!arrowA.label || arrowA.label.userData.text !== p.labels.a) {
                arrowA.setLabel(p.labels.a, '#bdeeff', 2.4)
                arrowA.label!.userData.text = p.labels.a
              }
              arrowP.label!.position.x -= 4
              arrowA.label!.position.x += 4
            }
            ripples.update(dt)
            bubbles.update(dt)
          },
          dispose: () => liqGeo.dispose(),
        }
      }}
    />
  )
}
