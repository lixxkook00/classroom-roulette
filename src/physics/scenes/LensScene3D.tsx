import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { dotTexture, setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'

/*
 * The lens lab on an optical bench (modelled in cm, shown at half scale): a lit candle is the object,
 * the lens sits at O, and a white screen catches the real image — an upside-down, sharp picture of the
 * flame, the size the thin-lens equation gives. A virtual image shows as a faint ghost candle behind the
 * object, where the dashed rays meet. The three key rays are drawn as coloured beams in the axis plane.
 * Drag the candle along the rail.
 */

type P2 = [number, number]
export interface LensRay {
  incoming: P2[]
  out: P2[]
  back: P2[] | null
}

export interface LensProps {
  converging: boolean
  fCm: number
  hCm: number
  dCm: number
  img: { dImg: number; hImg: number; real: boolean; atInfinity: boolean }
  /** Rays in the 2-D drawing's coordinates (lens at x = 500, axis at y = 260, 10 px per cm). */
  rays: (LensRay | null)[]
  colors: string[]
  onDrag: (dCm: number) => void
  imageLabel: string
  fallback: ReactNode
  label: string
}

const AX = 17.6 // optical axis above the rail's base (cm)
const LIFT = 1.4 // rail feet
const RAIL_HALF = 60
const toCm = (p: P2) => new THREE.Vector3((p[0] - 500) / 10, AX + (260 - p[1]) / 10, 0)

/** The candle seen on the screen: a picture drawn once (same proportions as the candle), then flipped and scaled. */
const PIC_ASPECT = 0.5
function candlePicture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 512
  const g = c.getContext('2d')!
  // flame on top (a bright core in an orange glow), wax below — the 6 cm candle is 1.8 cm wide
  const fl = g.createRadialGradient(128, 110, 6, 128, 100, 110)
  fl.addColorStop(0, 'rgba(255,255,240,1)')
  fl.addColorStop(0.3, 'rgba(255,226,130,1)')
  fl.addColorStop(0.65, 'rgba(255,150,50,0.7)')
  fl.addColorStop(1, 'rgba(255,120,30,0)')
  g.fillStyle = fl
  g.beginPath()
  g.ellipse(128, 100, 70, 105, 0, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = 'rgba(255,238,205,0.95)'
  g.fillRect(52, 190, 152, 322)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function LensScene3D(props: LensProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      kit="physics.glb"
      className="lens-3d"
      label={props.label}
      fallback={props.fallback}
      setup={(ctx, stage) => {
        const root = new THREE.Group()
        root.scale.setScalar(0.5)
        root.position.y = LIFT * 0.5
        ctx.scene.add(root)
        const rail = stage.part('rail')
        if (rail) root.add(rail)

        // the lens (both kinds, one shown)
        const convex = stage.part('lensConvex')
        const concave = stage.part('lensConcave')
        for (const l of [convex, concave]) if (l) root.add(l)

        // candle on its rider: wax from the axis up, flame on top
        const candle = stage.part('candle') ?? new THREE.Group()
        root.add(candle)
        const wax = candle.getObjectByName('candleWax')
        const wick = candle.getObjectByName('candleWick')
        const flameCore = new THREE.Mesh(
          new THREE.SphereGeometry(1, 20, 14),
          new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.95, toneMapped: false }),
        )
        const flameGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
        candle.add(flameCore, flameGlow)
        const candleLight = new THREE.PointLight(0xffb060, 12, 50, 2)
        candle.add(candleLight)

        // screen with the projected picture
        const screen = stage.part('screen') ?? new THREE.Group()
        root.add(screen)
        // a matt grey-white board, so the bright picture of the flame stands out on it
        screen.traverse((o) => {
          const m = o as THREE.Mesh
          if (m.isMesh && (m.material as THREE.Material).name === 'whiteBoard') {
            const mat = (m.material as THREE.MeshStandardMaterial).clone()
            mat.color.setRGB(0.42, 0.43, 0.42)
            mat.roughness = 0.95
            m.material = mat
          }
        })
        const picMat = new THREE.MeshBasicMaterial({ map: candlePicture(), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
        const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), picMat)
        pic.rotation.y = -Math.PI / 2 // faces the lens (−x)
        pic.renderOrder = 6
        screen.add(pic)
        // the screen board is 16 × 13 cm around the axis: clip the picture to it
        const clipBot = AX - 6.4

        // virtual image: a ghost candle
        const ghost = new THREE.Group()
        const ghostMat = new THREE.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.28, depthWrite: false })
        const ghostWax = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 24), ghostMat)
        const ghostFlame = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe7a0, transparent: true, opacity: 0.4, depthWrite: false }))
        ghost.add(ghostWax, ghostFlame)
        root.add(ghost)

        // axis, focal points, labels
        const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2 * RAIL_HALF, 6), new THREE.MeshBasicMaterial({ color: 0x9fb8ad, transparent: true, opacity: 0.6 }))
        axis.rotation.z = Math.PI / 2
        axis.position.y = AX
        root.add(axis)
        const marks: THREE.Object3D[] = []
        const markGeo = new THREE.SphereGeometry(0.45, 12, 8)
        const markMat = new THREE.MeshBasicMaterial({ color: 0xf6e27a, toneMapped: false })
        const markLabels: THREE.Sprite[] = []
        for (let i = 0; i < 4; i++) {
          const m = new THREE.Mesh(markGeo, markMat)
          root.add(m)
          marks.push(m)
          const s = textSprite(['F', 'F′', '2f', '2f'][i], { size: 2.6, color: '#f6e27a' })
          root.add(s)
          markLabels.push(s)
        }
        const oLabel = textSprite('O', { size: 2.4 })
        oLabel.position.set(1.6, AX - 2.6, 0)
        root.add(oLabel)
        const imgLabel = textSprite('', { size: 2.4, color: '#bfe9ff' })
        root.add(imgLabel)

        // beams (rebuilt when the rays change)
        const beams = new THREE.Group()
        root.add(beams)
        let beamKey = ''
        const beamGeo = new THREE.CylinderGeometry(0.16, 0.16, 1, 8)
        const beam = (a: THREE.Vector3, b: THREE.Vector3, color: string, dashed: boolean) => {
          const len = a.distanceTo(b)
          if (len < 0.01) return
          const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: dashed ? 0.35 : 0.9, toneMapped: false, depthWrite: false })
          const segs = dashed ? Math.max(1, Math.floor(len / 1.6)) : 1
          for (let k = 0; k < segs; k++) {
            const t0 = k / segs
            const t1 = dashed ? t0 + 0.55 / segs : 1
            const p0 = a.clone().lerp(b, t0)
            const p1 = a.clone().lerp(b, t1)
            const m = new THREE.Mesh(beamGeo, mat)
            m.position.copy(p0).lerp(p1, 0.5)
            m.scale.set(1, p0.distanceTo(p1), 1)
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize())
            m.renderOrder = 7
            beams.add(m)
          }
        }
        const clip = (p: THREE.Vector3) => p.setX(Math.max(-RAIL_HALF, Math.min(RAIL_HALF, p.x)))

        // drag the candle along the rail
        const ray = new THREE.Raycaster()
        const ndc = new THREE.Vector2()
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
        const hitP = new THREE.Vector3()
        let dragging = false
        const cast = (e: PointerEvent) => {
          const r = ctx.canvas.getBoundingClientRect()
          ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
          ray.setFromCamera(ndc, ctx.camera)
        }
        const down = (e: PointerEvent) => {
          cast(e)
          if (ray.intersectObject(candle, true).length) {
            dragging = true
            ctx.canvas.setPointerCapture(e.pointerId)
            e.stopImmediatePropagation()
          }
        }
        const move = (e: PointerEvent) => {
          cast(e)
          if (!dragging) {
            ctx.canvas.style.cursor = ray.intersectObject(candle, true).length ? 'grab' : ''
            return
          }
          if (ray.ray.intersectPlane(plane, hitP)) {
            const xCm = root.worldToLocal(hitP.clone()).x
            live.current.onDrag(Math.round(Math.max(2, Math.min(48, -xCm)) * 2) / 2)
          }
        }
        const up = () => (dragging = false)
        ctx.canvas.addEventListener('pointerdown', down, { capture: true })
        ctx.canvas.addEventListener('pointermove', move)
        ctx.canvas.addEventListener('pointerup', up)

        let lk = ''
        let screenX = 40
        return {
          // from the candle's side, so the screen's face (turned to the lens) is in view
          target: new THREE.Vector3(2, AX * 0.5 * 0.8, 0),
          radius: 18,
          extent: new THREE.Vector2(23, 9),
          dir: new THREE.Vector3(-0.85, 0.26, 1),
          orbit: { minAzimuth: -1.25, maxAzimuth: 0.5 },
          update: (dt, t) => {
            const p = live.current
            if (convex) convex.visible = p.converging
            if (concave) concave.visible = !p.converging
            // candle
            candle.position.x = -p.dCm
            const flameH = Math.min(2.2, p.hCm * 0.4)
            const waxH = Math.max(0.3, p.hCm - flameH)
            if (wax) wax.scale.y = waxH
            if (wick) wick.position.y = AX + waxH - 0.1
            const flick = 1 + Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.03
            flameCore.position.set(0, AX + waxH + flameH * 0.45, 0)
            flameCore.scale.set(flameH * 0.22, flameH * 0.5 * flick, flameH * 0.22)
            flameGlow.position.copy(flameCore.position)
            flameGlow.scale.setScalar(flameH * 3.2)
            candleLight.position.copy(flameCore.position)
            // focal marks (on the axis)
            const xs = [-p.fCm, p.fCm, -2 * p.fCm, 2 * p.fCm]
            marks.forEach((m, i) => {
              m.visible = i < 2 || p.converging
              m.position.set(xs[i], AX, 0)
              markLabels[i].visible = m.visible
              markLabels[i].position.set(xs[i], AX - 2.6, 1)
            })
            // image: real → on the screen; virtual → ghost
            const img = p.img
            const realOnRail = img.real && !img.atInfinity && img.dImg <= RAIL_HALF - 2
            const wantX = realOnRail ? img.dImg : Math.min(RAIL_HALF - 6, Math.max(10, screenX))
            screenX += (wantX - screenX) * Math.min(1, dt * 6)
            screen.position.x = screenX
            pic.visible = realOnRail && Math.abs(screenX - img.dImg) < 1.5
            if (pic.visible) {
              const h = Math.abs(img.hImg)
              const w = h * PIC_ASPECT
              // inverted: from the axis downwards; clip to the board
              const top = AX
              const bot = Math.max(clipBot, AX - h)
              const shown = (top - bot) / h
              pic.scale.set(w, top - bot, 1)
              pic.position.set(-0.3, (top + bot) / 2, 0)
              // upside down: the candle's base next to the axis, the flame furthest from it
              picMat.map!.repeat.set(1, -shown)
              picMat.map!.offset.set(0, shown)
            }
            ghost.visible = !img.real && !img.atInfinity
            if (ghost.visible) {
              const gh = Math.max(0.5, img.hImg)
              const gFlame = Math.min(2.2 * (gh / p.hCm), gh * 0.4)
              const gWax = Math.max(0.3, gh - gFlame)
              ghost.position.set(Math.max(-RAIL_HALF, img.dImg), 0, 0)
              ghostWax.scale.set(gh / p.hCm, gWax, gh / p.hCm)
              ghostWax.position.y = AX + gWax / 2
              ghostFlame.position.y = AX + gWax + gFlame * 0.45
              ghostFlame.scale.set(gFlame * 0.22, gFlame * 0.5, gFlame * 0.22)
            }
            const labelKey = p.imageLabel
            if (labelKey !== lk) {
              lk = labelKey
              setSpriteText(imgLabel, labelKey, '#bfe9ff', 2.4)
            }
            imgLabel.visible = !!labelKey
            if (ghost.visible) imgLabel.position.set(ghost.position.x, AX + Math.max(0.5, img.hImg) + 3, 0)
            else imgLabel.position.set(screenX, AX + 9.4, 0)

            // beams
            const key = JSON.stringify(p.rays) + p.colors.join()
            if (key !== beamKey) {
              beamKey = key
              beams.children.forEach((c) => ((c as THREE.Mesh).material as THREE.Material).dispose())
              beams.clear()
              p.rays.forEach((r, k) => {
                if (!r) return
                const col = p.colors[k]
                beam(clip(toCm(r.incoming[0])), clip(toCm(r.incoming[1])), col, false)
                const a = toCm(r.out[0])
                let b = toCm(r.out[1])
                // a real image: stop the beam at the screen
                if (realOnRail && b.x > img.dImg) b = a.clone().lerp(b, (img.dImg - a.x) / (b.x - a.x))
                beam(clip(a), clip(b), col, false)
                if (r.back) beam(clip(toCm(r.back[0])), clip(toCm(r.back[1])), col, true)
              })
            }
          },
          dispose: () => {
            ctx.canvas.removeEventListener('pointerdown', down, { capture: true })
            ctx.canvas.removeEventListener('pointermove', move)
            ctx.canvas.removeEventListener('pointerup', up)
            beamGeo.dispose()
            markGeo.dispose()
          },
        }
      }}
    />
  )
}
