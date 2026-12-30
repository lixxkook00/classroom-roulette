import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Shot } from '../lab3d/autoCam'
import { LabCanvas } from '../lab3d/LabCanvas'
import { lathe, liquidMaterial, tintTowards } from '../lab3d/liquid'

/*
 * Titration in 3-D: a burette on a retort stand over a conical flask on a white tile. Every press of
 * a button lets drops fall (the tap turns open), the burette level goes down and the flask fills,
 * and the flask's colour eases to the indicator colour worked out by ph.ts.
 */

interface Props {
  /** CSS colour of the mixture (from liquidColor). */
  color: string
  /** mL in the flask and mL taken from the burette. */
  inFlask: number
  used: number
  /** Increments on every addition (drops are let fall). */
  drops: number
  /** Colour of what is in the burette. */
  titrantColor: string
  fallback: ReactNode
  label: string
}

const FLASK_ML_AT = (ml: number) => 0.62 + ml * 0.0115 // height of the liquid for a volume (matches the printed scale)
const cone = (y: number) => 2.35 + (0.52 - 2.35) * (y - 0.3) / (4.05 - 0.3)
const BURETTE_SCALE = 0.62
const TIP_Y = 7.6
const BURETTE_ML = 50

function flaskLiquid(level: number) {
  return lathe([
    [0, 0.14],
    [2.34, 0.14],
    [2.34, 0.3],
    [cone(level), level],
    [0, level],
  ])
}

export function PhScene3D(props: Props) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })

  return (
    <LabCanvas
      className="ph-3d"
      label={props.label}
      fallback={props.fallback}
      stage={{ props: true }}
      autoCam
      setup={(ctx, stage) => {
        const { scene } = ctx
        const root = new THREE.Group()
        scene.add(root)

        // white tile + conical flask (with its printed scale)
        const tile = stage.part('tile')
        if (tile) root.add(tile)
        const base = tile ? 0.3 : 0
        const flask = stage.part('flask') ?? new THREE.Mesh(lathe([[0, 0], [2.5, 0], [0.62, 4.1], [0.62, 6.5], [0, 6.5]]), stage.glass())
        flask.position.y = base
        root.add(flask)
        const liqMat = liquidMaterial(live.current.color)
        let level = FLASK_ML_AT(live.current.inFlask)
        const liquid = new THREE.Mesh(flaskLiquid(level), liqMat)
        liquid.position.y = base
        liquid.renderOrder = 2
        root.add(liquid)

        // stand behind, with a burette clamp reaching forward
        const stand = stage.part('stand')
        if (stand) {
          stand.position.set(0, 0, -3.6)
          stand.rotation.y = -Math.PI / 2
          root.add(stand)
        }
        const steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a4, metalness: 0.9, roughness: 0.3 })
        const armY = 15.2
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 16), steel)
        arm.rotation.x = Math.PI / 2
        arm.position.set(0, armY, -1.8)
        const boss = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.6), steel)
        boss.position.set(0, armY, -3.6)
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 10, 32), steel)
        ring.rotation.x = Math.PI / 2
        ring.position.set(0, armY, 0)
        for (const m of [arm, boss, ring]) m.castShadow = true
        root.add(arm, boss, ring)

        // burette (tip just inside the flask neck), with the liquid inside going down as it is used
        const burette = stage.part('burette')
        const bur = new THREE.Group()
        bur.position.y = base + TIP_Y
        bur.scale.setScalar(BURETTE_SCALE)
        root.add(bur)
        if (burette) bur.add(burette)
        const key = burette?.getObjectByName('buretteKey') ?? null
        const tubeMat = liquidMaterial(live.current.titrantColor)
        const tubeLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1, 24), tubeMat)
        tubeLiquid.renderOrder = 2
        bur.add(tubeLiquid)
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.2, 3.6, 12), tubeMat)
        tip.position.y = 2.0
        bur.add(tip)
        // scale: 0 mL at y = 25, 50 mL at y = 5 (burette units)
        const topY = (used: number) => 25 - (Math.min(BURETTE_ML, used) / BURETTE_ML) * 20
        const setTube = (used: number) => {
          const y1 = topY(used)
          tubeLiquid.scale.y = y1 - 4.0
          tubeLiquid.position.y = (y1 + 4.0) / 2
        }
        setTube(live.current.used)

        // falling drops + ripples
        const dropGeo = new THREE.SphereGeometry(0.1, 14, 10)
        const falling: { m: THREE.Mesh; y: number; v: number }[] = []
        const ripples: { m: THREE.Mesh; t: number }[] = []
        const ringGeo = new THREE.RingGeometry(0.8, 1, 40)
        let seenDrops = live.current.drops
        let pending = 0
        let tapOpen = 0
        let spawnT = 0
        // auto camera: on the burette tip and the flask while drops fall, a beat on the colour, then back
        let sinceDrops = 99
        const dropShot: Shot = { target: new THREE.Vector3(0, base + 5.2, 0), radius: 4.6 }
        const flaskShot: Shot = { target: new THREE.Vector3(0, base + 2.6, 0), radius: 4.2 }

        return {
          target: new THREE.Vector3(0, 8.2, 0),
          radius: 9.2,
          dir: new THREE.Vector3(0.2, 0.16, 1),
          focus: () => (pending > 0 || falling.length ? dropShot : sinceDrops < 1.6 ? flaskShot : null),
          update: (dt) => {
            const p = live.current
            sinceDrops = pending > 0 || falling.length ? 0 : sinceDrops + dt
            if (p.drops !== seenDrops) {
              pending += 3
              seenDrops = p.drops
            }
            // tap opens while drops are falling
            tapOpen += ((pending > 0 || falling.length ? 1 : 0) - tapOpen) * Math.min(1, dt * 8)
            if (key) key.rotation.x = (tapOpen * Math.PI) / 2
            spawnT -= dt
            if (pending > 0 && spawnT <= 0) {
              const m = new THREE.Mesh(dropGeo, tubeMat)
              m.scale.set(1, 1.3, 1)
              root.add(m)
              falling.push({ m, y: base + TIP_Y - 0.05, v: 0 })
              pending--
              spawnT = 0.22
            }
            const surface = base + level
            for (const d of falling) {
              d.v += 22 * dt
              d.y -= d.v * dt
              d.m.position.set(0, d.y, 0)
              if (d.y <= surface) {
                root.remove(d.m)
                d.y = -99
                const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }))
                r.rotation.x = -Math.PI / 2
                r.position.set(0, surface + 0.01, 0)
                root.add(r)
                ripples.push({ m: r, t: 0 })
              }
            }
            for (let i = falling.length - 1; i >= 0; i--) if (falling[i].y < -50) falling.splice(i, 1)
            for (const r of ripples) {
              r.t += dt
              const u = r.t / 0.6
              r.m.scale.setScalar(0.1 + u * Math.max(0.2, cone(level) - 0.1))
              ;(r.m.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - u)
            }
            for (let i = ripples.length - 1; i >= 0; i--)
              if (ripples[i].t > 0.6) {
                root.remove(ripples[i].m)
                ;(ripples[i].m.material as THREE.Material).dispose()
                ripples.splice(i, 1)
              }
            // level and colour ease to the new values
            const want = FLASK_ML_AT(p.inFlask)
            if (Math.abs(want - level) > 0.002) {
              level += (want - level) * Math.min(1, dt * 4)
              liquid.geometry.dispose()
              liquid.geometry = flaskLiquid(level)
            }
            tintTowards(liqMat, p.color, dt, 2.5)
            tintTowards(tubeMat, p.titrantColor, dt, 4)
            setTube(p.used)
          },
          dispose: () => {
            dropGeo.dispose()
            ringGeo.dispose()
          },
        }
      }}
    />
  )
}
