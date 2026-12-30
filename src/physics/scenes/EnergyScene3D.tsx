import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'

/*
 * The energy half-pipe as a bench model: a curved aluminium track h = A·s² on wooden trestles in front
 * of a gridded height board, and a glossy steel ball that rolls (and spins) where the lab's simulation
 * puts it. Drag the ball along the track to choose its starting height.
 */

export interface EnergyProps {
  s: number
  running: boolean
  /** Track shape: h = a·s², |s| ≤ sMax (metres). */
  a: number
  sMax: number
  onDrag: (s: number) => void
  hLabel: string
  hint: string | null
  fallback: ReactNode
  label: string
}

const K = 3.4 // scene units per metre
const BASE = 1.6 // the track's lowest point above the bench
const WIDTH = 5
const R = 0.95 // ball radius

function boardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = '#f4f2ea'
  g.fillRect(0, 0, 1024, 512)
  g.strokeStyle = 'rgba(40,70,60,0.12)'
  g.lineWidth = 2
  for (let x = 0; x <= 1024; x += 32) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, 512)
    g.stroke()
  }
  for (let y = 0; y <= 512; y += 32) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(1024, y)
    g.stroke()
  }
  // the metre lines are drawn by the scene (so they line up exactly); here just a frame
  g.strokeStyle = '#2d4a3e'
  g.lineWidth = 10
  g.strokeRect(5, 5, 1014, 502)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function EnergyScene3D(props: EnergyProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      className="nrg-3d"
      label={props.label}
      fallback={props.fallback}
      autoCam
      setup={(ctx) => {
        const { a, sMax } = live.current
        const hOf = (s: number) => a * s * s
        const P = (s: number) => new THREE.Vector3(s * K, BASE + hOf(s) * K, 0)
        const normal = (s: number) => new THREE.Vector3(-2 * a * s, 1, 0).normalize()
        const root = new THREE.Group()
        ctx.scene.add(root)

        // height board behind the track, with a line per metre
        const topH = hOf(sMax) * K
        const bw = 2 * sMax * K + 7
        const bh = topH + BASE + 2.6
        const board = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, 0.5, 2, 0.2), [
          new THREE.MeshStandardMaterial({ color: 0x2d4a3e }),
          new THREE.MeshStandardMaterial({ color: 0x2d4a3e }),
          new THREE.MeshStandardMaterial({ color: 0x2d4a3e }),
          new THREE.MeshStandardMaterial({ color: 0x2d4a3e }),
          new THREE.MeshStandardMaterial({ map: boardTexture(), roughness: 0.8 }),
          new THREE.MeshStandardMaterial({ color: 0x2d4a3e }),
        ])
        board.position.set(0, bh / 2, -WIDTH / 2 - 1.4)
        board.receiveShadow = true
        root.add(board)
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x3f8f7a })
        for (let h = 1; h <= Math.floor(hOf(sMax)); h++) {
          const ln = new THREE.Mesh(new THREE.BoxGeometry(bw - 1.2, 0.07, 0.02), lineMat)
          ln.position.set(0, BASE + h * K, -WIDTH / 2 - 1.12)
          root.add(ln)
          const t = textSprite(`${h} m`, { size: 1.1, color: '#2d4a3e' })
          t.position.set(-bw / 2 + 1.6, BASE + h * K + 0.6, -WIDTH / 2 - 1.0)
          t.material.depthTest = true
          root.add(t)
        }

        // the track: a curved aluminium channel (floor + two rails)
        const N = 120
        const pts: THREE.Vector3[] = []
        for (let i = 0; i <= N; i++) pts.push(P(-sMax + (i / N) * 2 * sMax))
        const floorGeo = new THREE.BufferGeometry()
        const pos: number[] = []
        const nor: number[] = []
        const uv: number[] = []
        const idx: number[] = []
        pts.forEach((p, i) => {
          const n = normal(-sMax + (i / N) * 2 * sMax)
          for (const z of [-WIDTH / 2, WIDTH / 2]) {
            pos.push(p.x, p.y, z)
            nor.push(n.x, n.y, n.z)
            uv.push(i / N, z > 0 ? 1 : 0)
          }
          if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
        })
        floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
        floorGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
        floorGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
        floorGeo.setIndex(idx)
        const alu = new THREE.MeshPhysicalMaterial({ color: 0xc9ced3, metalness: 0.9, roughness: 0.32, side: THREE.DoubleSide })
        const floor = new THREE.Mesh(floorGeo, alu)
        floor.receiveShadow = true
        root.add(floor)
        const curve = new THREE.CatmullRomCurve3(pts)
        const railMat = new THREE.MeshPhysicalMaterial({ color: 0x3f8f7a, metalness: 0.3, roughness: 0.35, clearcoat: 0.6 })
        for (const z of [-WIDTH / 2, WIDTH / 2]) {
          const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.22, 10), railMat)
          rail.position.z = z
          rail.position.y = 0.15
          rail.castShadow = true
          root.add(rail)
        }
        // wooden trestles under the curve
        const wood = new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.6 })
        for (let k = -4; k <= 4; k++) {
          const s = (k / 4) * sMax * 0.96
          const top = P(s).y - 0.1
          for (const z of [-WIDTH / 2 + 0.5, WIDTH / 2 - 0.5]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, top, 0.5), wood)
            post.position.set(s * K, top / 2, z)
            post.castShadow = post.receiveShadow = true
            root.add(post)
          }
        }
        const foot = new THREE.Mesh(new RoundedBoxGeometry(2 * sMax * K + 2, 0.5, WIDTH + 0.8, 2, 0.15), wood)
        foot.position.y = 0.25
        foot.receiveShadow = foot.castShadow = true
        root.add(foot)

        // ball, height line and its label
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(R, 48, 32),
          new THREE.MeshPhysicalMaterial({ color: 0xff8a5c, metalness: 0.15, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }),
        )
        ball.castShadow = true
        root.add(ball)
        // a stripe so the rolling shows
        const stripe = new THREE.Mesh(new THREE.TorusGeometry(R * 1.001, 0.09, 8, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }))
        ball.add(stripe)
        const hLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)]),
          new THREE.LineDashedMaterial({ color: 0x7fe0e8, dashSize: 0.35, gapSize: 0.25, depthTest: false }),
        )
        hLine.renderOrder = 15
        root.add(hLine)
        const hText = textSprite('', { size: 1.4, color: '#7fe0e8' })
        root.add(hText)
        const hint = textSprite('', { size: 1.5, color: '#f6e27a' })
        hint.position.set(0, BASE + topH + 1.6, 0)
        root.add(hint)
        let hk = ''
        let hintKey = ''
        let lastS = live.current.s
        let roll = 0

        // drag the ball along the track (only while it is not rolling)
        const ray = new THREE.Raycaster()
        const ndc = new THREE.Vector2()
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
        const hit = new THREE.Vector3()
        let dragging = false
        const toNdc = (e: PointerEvent) => {
          const r = ctx.canvas.getBoundingClientRect()
          ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
          ray.setFromCamera(ndc, ctx.camera)
        }
        const down = (e: PointerEvent) => {
          if (live.current.running) return
          toNdc(e)
          if (ray.intersectObject(ball, false).length) {
            dragging = true
            ctx.canvas.setPointerCapture(e.pointerId)
            e.stopImmediatePropagation() // keep the view still while dragging
          }
        }
        const move = (e: PointerEvent) => {
          toNdc(e)
          if (!dragging) {
            ctx.canvas.style.cursor = !live.current.running && ray.intersectObject(ball, false).length ? 'grab' : ''
            return
          }
          if (ray.ray.intersectPlane(plane, hit)) live.current.onDrag(Math.max(-sMax * 0.95, Math.min(sMax * 0.95, hit.x / K)))
        }
        const up = () => (dragging = false)
        ctx.canvas.addEventListener('pointerdown', down, { capture: true })
        ctx.canvas.addEventListener('pointermove', move)
        ctx.canvas.addEventListener('pointerup', up)

        return {
          target: new THREE.Vector3(0, (BASE + topH) / 2 + 0.6, 0),
          radius: 10,
          extent: new THREE.Vector2(sMax * K + 1.5, (BASE + topH) / 2 + 2.6),
          dir: new THREE.Vector3(0.12, 0.2, 1),
          // auto camera: while the ball rolls the view drifts gently after it (never while it is being dragged)
          focus: () => {
            if (!live.current.running || dragging) return null
            return {
              target: new THREE.Vector3(ball.position.x * 0.35, (BASE + topH) / 2 + 0.2 + (ball.position.y - (BASE + topH) / 2) * 0.25, 0),
              radius: 8,
              halfW: (sMax * K + 1.5) * 0.72,
              halfH: ((BASE + topH) / 2 + 2.6) * 0.8,
            }
          },
          update: (_dt) => {
            const p = live.current
            const c = P(p.s).addScaledVector(normal(p.s), R + 0.12)
            ball.position.copy(c)
            roll -= ((p.s - lastS) * K * Math.sqrt(1 + (2 * a * p.s) ** 2)) / R
            lastS = p.s
            ball.rotation.set(0, 0, roll)
            stripe.rotation.y = Math.PI / 2
            const groundY = BASE - 0.2
            const g = hLine.geometry as THREE.BufferGeometry
            g.setFromPoints([new THREE.Vector3(c.x, c.y - R, 0.8), new THREE.Vector3(c.x, groundY, 0.8)])
            hLine.computeLineDistances()
            if (p.hLabel !== hk) {
              hk = p.hLabel
              setSpriteText(hText, p.hLabel, '#7fe0e8', 1.4)
            }
            const side = p.s > 0 ? -1 : 1
            hText.position.set(c.x + side * 3.2, (c.y + groundY) / 2, 1)
            const hintText = p.hint ?? ''
            if (hintText !== hintKey) {
              hintKey = hintText
              if (hintText) setSpriteText(hint, hintText, '#f6e27a', 1.5)
            }
            hint.visible = !!hintText
          },
          dispose: () => {
            ctx.canvas.removeEventListener('pointerdown', down, { capture: true })
            ctx.canvas.removeEventListener('pointermove', move)
            ctx.canvas.removeEventListener('pointerup', up)
          },
        }
      }}
    />
  )
}
