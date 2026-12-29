import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { setSpriteText, textSprite } from '../../components/organic/three/common'
import { LabCanvas } from '../../lab3d/LabCanvas'

/*
 * The sound lab in 3-D (modelled in cm, half scale): a loudspeaker whose cone really moves (slowed down
 * so it can be followed), wavefronts of compressed air spreading from it — closer together for a higher
 * note, brighter for a louder one — a microphone on a stand, and an oscilloscope whose screen draws the
 * same 20 ms trace as the 2-D view.
 */

export interface SoundProps {
  hz: number
  amp: number
  guitar: boolean
  playing: boolean
  hzLabel: string
  fallback: ReactNode
  label: string
}

const WINDOW_MS = 20

function waveY(th: number, guitar: boolean) {
  if (!guitar) return Math.sin(th)
  return (Math.sin(th) + 0.55 * Math.sin(2 * th) + 0.35 * Math.sin(3 * th) + 0.22 * Math.sin(4 * th) + 0.12 * Math.sin(5 * th) + 0.08 * Math.sin(6 * th)) / 1.7
}

export function SoundScene3D(props: SoundProps) {
  const live = useRef(props)
  useEffect(() => {
    live.current = props
  })
  return (
    <LabCanvas
      kit="physics.glb"
      className="snd-3d"
      label={props.label}
      fallback={props.fallback}
      setup={(ctx, stage) => {
        const root = new THREE.Group()
        root.scale.setScalar(0.5)
        ctx.scene.add(root)

        // loudspeaker, turned towards the microphone
        const spk = stage.part('speaker') ?? new THREE.Group()
        spk.position.set(-31, 0, 0)
        spk.rotation.y = 0.55
        root.add(spk)
        const cone = spk.getObjectByName('speakerCone')
        const coneRest = cone ? cone.position.z : 0
        const coneWorld = new THREE.Vector3()

        // oscilloscope with a live screen
        const scope = stage.part('scope') ?? new THREE.Group()
        scope.position.set(25, 0, -2)
        scope.rotation.y = -0.28
        root.add(scope)
        const cv = document.createElement('canvas')
        cv.width = 512
        cv.height = 344
        const g = cv.getContext('2d')!
        const tex = new THREE.CanvasTexture(cv)
        tex.colorSpace = THREE.SRGBColorSpace
        const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
        // a fresh plane over the kit's screen, with the live trace on it
        const old = scope.getObjectByName('scopeScreen')
        if (old) old.visible = false
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(17, 11.4), screenMat)
        screen.position.set(-4.5, 10, 11.56)
        scope.add(screen)

        // microphone on a stand, wired to the scope
        const dark = new THREE.MeshStandardMaterial({ color: 0x24292e, roughness: 0.5, metalness: 0.4 })
        const chrome = new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.22 })
        const mic = new THREE.Group()
        mic.position.set(-4, 0, 4)
        const base = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.4, 1, 32), dark)
        base.position.y = 0.5
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 15, 12), chrome)
        pole.position.y = 8
        const head = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 3.2, 6, 16), dark)
        head.rotation.z = Math.PI / 2
        head.position.set(-1.6, 15.6, 0)
        const grille = new THREE.Mesh(new THREE.SphereGeometry(1.45, 20, 14), new THREE.MeshStandardMaterial({ color: 0x9aa1a8, metalness: 0.8, roughness: 0.45 }))
        grille.position.set(-3.6, 15.6, 0)
        for (const m of [base, pole, head, grille]) {
          m.castShadow = true
          mic.add(m)
        }
        root.add(mic)
        const cable = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-4, 1, 4), new THREE.Vector3(2, 0.3, 7), new THREE.Vector3(10, 0.3, 6), new THREE.Vector3(14, 3, 4)]), 40, 0.3, 8),
          new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.6 }),
        )
        root.add(cable)

        // wavefronts: arcs in the plane facing the class, spreading from the cone
        const arcs: THREE.Mesh[] = []
        const arcMat = new THREE.MeshBasicMaterial({ color: 0x7fe0e8, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
        for (let k = 0; k < 14; k++) {
          const m = new THREE.Mesh(new THREE.RingGeometry(0.975, 1, 48, 1, -0.55, 1.1), arcMat.clone())
          m.renderOrder = 6
          root.add(m)
          arcs.push(m)
        }
        const hzText = textSprite('', { size: 3, color: '#7fe0e8' })
        root.add(hzText)
        let hk = ''
        let phase = 0
        let wave = 0

        const drawScope = (p: SoundProps) => {
          const w = cv.width
          const h = cv.height
          g.fillStyle = '#04140d'
          g.fillRect(0, 0, w, h)
          g.strokeStyle = 'rgba(127,224,170,0.18)'
          g.lineWidth = 2
          for (let i = 1; i < 10; i++) {
            g.beginPath()
            g.moveTo((w * i) / 10, 0)
            g.lineTo((w * i) / 10, h)
            g.stroke()
          }
          for (let i = 1; i < 8; i++) {
            g.beginPath()
            g.moveTo(0, (h * i) / 8)
            g.lineTo(w, (h * i) / 8)
            g.stroke()
          }
          const A = (p.amp / 100) * h * 0.4
          const cycles = (p.hz * WINDOW_MS) / 1000
          g.strokeStyle = '#8ff7c8'
          g.shadowColor = '#5cffb0'
          g.shadowBlur = 14
          g.lineWidth = 5
          g.beginPath()
          const steps = Math.min(3000, Math.max(300, cycles * 30))
          for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * w
            const y = waveY(2 * Math.PI * (cycles * (i / steps) - phase), p.guitar)
            const py = h / 2 - y * A
            if (i === 0) g.moveTo(x, py)
            else g.lineTo(x, py)
          }
          g.stroke()
          g.shadowBlur = 0
          g.fillStyle = 'rgba(143,247,200,0.85)'
          g.font = 'bold 26px sans-serif'
          g.fillText(p.hzLabel, 16, 34)
          g.fillText('20 ms', w - 96, h - 16)
          tex.needsUpdate = true
        }
        let drawnKey = ''

        return {
          target: new THREE.Vector3(-2, 6.2, 0),
          radius: 14,
          extent: new THREE.Vector2(23, 7.5),
          dir: new THREE.Vector3(0.05, 0.22, 1),
          update: (dt) => {
            const p = live.current
            if (p.playing) {
              phase += dt * 2.2
              wave += dt
            }
            const key = `${p.hz}|${p.amp}|${p.guitar}|${p.hzLabel}|${phase.toFixed(3)}`
            if (key !== drawnKey) {
              drawnKey = key
              drawScope(p)
            }
            // the cone, slowed down: more strokes per second for a higher note, a longer stroke for louder
            const visHz = 1.5 + Math.log2(Math.max(40, p.hz) / 40) * 1.6
            if (cone) cone.position.z = coneRest + (p.playing ? Math.sin(wave * visHz * 2 * Math.PI) * 0.05 * p.amp * 0.12 : 0)
            // wavefronts: spacing ~ the wavelength (scaled), brightness ~ the amplitude
            spk.updateMatrixWorld()
            if (cone) {
              cone.getWorldPosition(coneWorld)
              root.worldToLocal(coneWorld)
            }
            const lambda = THREE.MathUtils.clamp(2600 / p.hz, 2.2, 26)
            const travel = wave * visHz * lambda
            const maxR = 46
            arcs.forEach((a, k) => {
              const r = ((travel % lambda) + k * lambda) % (Math.ceil(maxR / lambda) * lambda) + 6
              a.visible = p.playing && r < maxR
              if (!a.visible) return
              a.position.set(coneWorld.x + 1, coneWorld.y, coneWorld.z)
              a.scale.setScalar(r)
              const fade = 1 - r / maxR
              ;(a.material as THREE.MeshBasicMaterial).opacity = (0.08 + (p.amp / 100) * 0.4) * fade
            })
            if (p.hzLabel !== hk) {
              hk = p.hzLabel
              setSpriteText(hzText, p.hzLabel, '#7fe0e8', 3)
            }
            hzText.position.set(-31, 30, 0)
          },
          dispose: () => {
            tex.dispose()
            screen.geometry.dispose()
            cable.geometry.dispose()
          },
        }
      }}
    />
  )
}
