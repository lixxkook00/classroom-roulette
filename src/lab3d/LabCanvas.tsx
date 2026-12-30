import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useThree, type ThreeCtx } from '../components/organic/three/common'
import { prefersReducedMotion } from '../util'
import { useLabAssets, type LabAssets } from './assets'
import { AutoCamButton } from './AutoCamButton'
import { autoCamOn, CamDirector, type Shot } from './autoCam'
import { makeStage, type Stage, type StageOptions } from './stage'

export interface LabScene {
  /** Point the camera looks at, and how much around it must stay in view. */
  target: THREE.Vector3
  radius: number
  /** For wide scenes: half width and half height to keep in view (instead of the sphere). */
  extent?: THREE.Vector2
  /** Direction from the target to the camera (default: slightly above, slightly right). */
  dir?: THREE.Vector3
  /** Limits for dragging the view (radians). */
  orbit?: { minPolar?: number; maxPolar?: number; minAzimuth?: number; maxAzimuth?: number }
  update: (dt: number, t: number) => void
  /**
   * Where the auto camera should look right now (null = the whole scene): the falling cube, the drops,
   * the bulb that just lit. Each time it turns from null to a shot the camera takes over again, even if
   * the teacher had dragged the view.
   */
  focus?: () => Shot | null
  dispose?: () => void
}

export interface LabCanvasProps {
  /** Builds the scene once the assets are in; read live values from refs inside update(). */
  setup: (ctx: ThreeCtx, stage: Stage, assets: LabAssets | null) => LabScene
  kit?: string
  stage?: StageOptions
  className?: string
  /** Shown if WebGL is unavailable (e.g. the old 2-D drawing). */
  fallback?: ReactNode
  label?: string
  /** Show the 🎥 auto-camera switch (for scenes with a `focus`). */
  autoCam?: boolean
}

/** A 3-D lab bench in the Blender-made lab room, with the scene described by `setup`. */
export function LabCanvas(props: LabCanvasProps) {
  const assets = useLabAssets(props.kit)
  if (assets === undefined)
    return (
      <div className={`cv cv--lab cv--loading ${props.className ?? ''}`} aria-hidden="true">
        <span className="wait-dot" />
      </div>
    )
  return <Inner {...props} assets={assets} />
}

function Inner({ setup, stage: stageOpts, className, fallback, label, autoCam, assets }: LabCanvasProps & { assets: LabAssets | null }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const cvsRef = useRef<HTMLCanvasElement>(null)
  const setupRef = useRef(setup)
  useEffect(() => {
    setupRef.current = setup
  })

  useThree(
    wrapRef,
    cvsRef,
    (ctx) => {
      const { camera, canvas } = ctx
      const stage = makeStage(ctx, assets, stageOpts)
      if (!stage.rich) {
        // no assets: a plain lit bench so the scene still works
        ctx.scene.add(new THREE.HemisphereLight(0xf1f5ee, 0x1b2f26, 0.6))
        const key = new THREE.DirectionalLight(0xfff3e0, 1.6)
        key.position.set(-6, 10, 6)
        ctx.scene.add(key)
      }
      const sc = setupRef.current(ctx, stage, assets)
      // ?debug3d exposes the scene for automated checks
      if (location.search.includes('debug3d')) Object.assign(window, { __lab3d: ctx })
      camera.fov = 30
      camera.updateProjectionMatrix()
      const dir = (sc.dir ?? new THREE.Vector3(0.12, 0.22, 1)).clone().normalize()
      camera.position.copy(sc.target).addScaledVector(dir, 10)
      const controls = new OrbitControls(camera, canvas)
      controls.target.copy(sc.target)
      controls.enablePan = false
      controls.enableZoom = false
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.rotateSpeed = 0.5
      controls.minPolarAngle = sc.orbit?.minPolar ?? 1.0
      controls.maxPolarAngle = sc.orbit?.maxPolar ?? 1.52
      controls.minAzimuthAngle = sc.orbit?.minAzimuth ?? -0.7
      controls.maxAzimuthAngle = sc.orbit?.maxAzimuth ?? 0.7
      // the whole scene framed, then the auto camera eases in and out from there
      const director = new CamDirector(camera, controls, { target: sc.target, radius: sc.radius, halfW: sc.extent?.x, halfH: sc.extent?.y })
      const fit = () => {
        director.update(0, null, false, true)
        const dist = camera.position.distanceTo(controls.target)
        camera.near = Math.max(0.05, dist / 200)
        camera.far = dist * 6 + 200
        camera.updateProjectionMatrix()
      }
      fit()
      controls.update()
      const still = prefersReducedMotion()
      let focused = false
      return {
        update: (dt, t) => {
          sc.update(dt, t)
          const shot = sc.focus?.() ?? null
          if (shot && !focused) director.release()
          focused = !!shot
          director.update(dt, shot, autoCamOn() && !still)
          controls.update()
          return true
        },
        render: stage.render,
        resize: (w, h) => {
          stage.resize(w, h)
          fit()
        },
        dispose: () => {
          director.dispose()
          controls.dispose()
          sc.dispose?.()
          stage.dispose()
        },
      }
    },
    2,
  )

  return (
    <div ref={wrapRef} className={`cv cv--lab ${className ?? ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <canvas ref={cvsRef} />
      {fallback && <div className="cv-fallback">{fallback}</div>}
      {autoCam && <AutoCamButton />}
    </div>
  )
}
