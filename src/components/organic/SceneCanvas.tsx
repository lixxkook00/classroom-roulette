import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useLabAssets, type LabAssets } from '../../lab3d/assets'
import { autoCamOn, CamDirector } from '../../lab3d/autoCam'
import { AutoCamButton } from '../../lab3d/AutoCamButton'
import { makeStage } from '../../lab3d/stage'
import type { Phase, Scene } from '../../data/organic'
import { prefersReducedMotion } from '../../util'
import { disposeTree, useThree } from './three/common'
import { commonLighting, FlameSystem, setStage, type Rig } from './scene/kit'
import { buildBurn, buildChain, buildFerment, buildTube } from './scene/organic'
import { buildInorganic, isInorganicScene } from './scene/inorganic'

/*
 * Experiments in WebGL on the lab bench: glassware, liquids, a particle flame that lights the bench,
 * bubbles, solids that fall and dissolve, droppers, indicator paper, precipitates… all built from the
 * lesson's Scene data (builders in ./scene). The auto camera follows what each scene says is happening.
 */

function buildRig(ctx: Parameters<typeof buildTube>[0], sc: Scene, reduced: boolean): Rig {
  if (isInorganicScene(sc)) return buildInorganic(ctx, sc, reduced)
  switch (sc.kind) {
    case 'burn':
      return buildBurn(ctx, sc, reduced)
    case 'ferment':
      return buildFerment(ctx, sc, reduced)
    case 'chain':
      return buildChain(ctx, sc, reduced)
    default:
      return buildTube(ctx, sc, reduced)
  }
}

export function SceneCanvas(props: { scene: Scene; phase: Phase; popped: boolean }) {
  const assets = useLabAssets()
  // wait for the Blender equipment and the lab room (cached after the first experiment)
  if (assets === undefined)
    return (
      <div className="cv cv--scene cv--loading" aria-hidden="true">
        <span className="wait-dot" />
      </div>
    )
  return <SceneCanvasInner {...props} assets={assets} />
}

function SceneCanvasInner({ scene, phase, popped, assets }: { scene: Scene; phase: Phase; popped: boolean; assets: LabAssets | null }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const cvsRef = useRef<HTMLCanvasElement>(null)
  const props = useRef({ scene, phase, popped })
  useEffect(() => {
    props.current = { scene, phase, popped }
  })

  useThree(
    wrapRef,
    cvsRef,
    (ctx) => {
      const { renderer, scene: S, camera, canvas, perf } = ctx
      // "reduced" also covers low-end devices: fewer particles and bubbles
      const reduced = prefersReducedMotion() || perf.quality === 'low'
      const stage = makeStage(ctx, assets, { props: true })
      if (!stage.rich) {
        renderer.shadowMap.enabled = perf.shadows
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        commonLighting(S)
      }
      setStage(stage)
      FlameSystem.gain = stage.rich ? (stage.hq ? 0.45 : 0.8) : 1
      const rig = buildRig(ctx, props.current.scene, reduced)
      setStage(null)

      camera.fov = 30
      camera.updateProjectionMatrix()
      // a lower view when the lab room is behind, so the room shows above the bench
      const dir = new THREE.Vector3(0.12, stage.rich ? 0.2 : 0.3, 1).normalize()
      camera.position.copy(rig.camTarget).addScaledVector(dir, 10)
      const controls = new OrbitControls(camera, canvas)
      controls.target.copy(rig.camTarget)
      controls.enablePan = false
      controls.enableZoom = false
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.rotateSpeed = 0.5
      controls.minPolarAngle = 1.0
      controls.maxPolarAngle = 1.5
      controls.minAzimuthAngle = -0.7
      controls.maxAzimuthAngle = 0.7
      const director = new CamDirector(camera, controls, { target: rig.camTarget, radius: rig.radius, halfW: rig.fit?.w, halfH: rig.fit?.h })
      director.update(0, null, false, true)
      controls.update()

      // phase timing lives here so a re-render never resets it
      let phase: Phase = 'idle'
      let runAt: number | null = null
      let poppedAt: number | null = null
      let now = 0
      // a reduced-motion setting keeps the camera still
      const still = prefersReducedMotion()

      return {
        resize: (w, h) => {
          director.update(0, null, false, true)
          stage.resize(w, h)
        },
        render: stage.render,
        update: (dt, t) => {
          now = t
          const p = props.current
          if (p.phase !== phase) {
            if (p.phase === 'idle') {
              runAt = null
              poppedAt = null
            } else if (p.phase === 'running' && runAt === null) runAt = now
            phase = p.phase
            director.release()
          }
          if (p.popped && poppedAt === null) {
            poppedAt = now
            director.release()
          }
          if (!p.popped) poppedAt = null
          const el = runAt === null ? 0 : now - runAt
          const poppedAge = poppedAt === null ? null : now - poppedAt
          rig.update(dt, t, el, phase, poppedAge)
          director.update(dt, rig.focus?.(el, phase, poppedAge) ?? null, autoCamOn() && !still)
          controls.update()
          return true
        },
        dispose: () => {
          director.dispose()
          controls.dispose()
          stage.dispose()
          disposeTree(rig.group)
        },
      }
    },
    2,
  )

  return (
    <div ref={wrapRef} className="cv cv--scene">
      <canvas ref={cvsRef} aria-hidden="true" />
      <AutoCamButton />
    </div>
  )
}
