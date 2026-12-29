// The lab "stage" every 3-D experiment stands on: the lab-room panorama behind and in the reflections,
// a resin bench top, light from the windows with soft shadows, glass that refracts (high quality) or
// a light see-through glass (low quality), and a glow on flames, lamps and lasers (high quality).
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import type { ThreeCtx } from '../components/organic/three/common'
import { GLASSY, type LabAssets } from './assets'

/** Turns the panorama so its centre (the chalkboard) is straight ahead of the camera (−Z). */
export const ROOM_ROTATION = Math.PI / 2

const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>()
function roomEnvironment(renderer: THREE.WebGLRenderer, hdr: THREE.DataTexture) {
  let env = envCache.get(renderer)
  if (!env) {
    const pmrem = new THREE.PMREMGenerator(renderer)
    env = pmrem.fromEquirectangular(hdr).texture
    pmrem.dispose()
    envCache.set(renderer, env)
  }
  return env
}

export type GlassKind = 'glass' | 'amber' | 'liquid'

export interface StageOptions {
  /** Height of the bench top (default 0). */
  benchY?: number
  /** Bottles and a wash bottle at the back of the bench. */
  props?: boolean
  /** Where the window light comes from (default upper left). */
  keyFrom?: THREE.Vector3Tuple
  /** Bloom strength on high quality (0 = none). */
  bloom?: number
  /** Outer space instead of the lab: black sky, no bench and no room light (the scene adds the Sun). */
  space?: boolean
}

export interface Stage {
  /** A copy of a piece of equipment from the kit (null when the kit isn't available). */
  part: (name: string) => THREE.Object3D | null
  /** Shared glass material for this canvas and quality. */
  glass: (kind?: GlassKind) => THREE.Material
  /** True when the Blender assets are in use (otherwise the scene draws its own simple shapes). */
  rich: boolean
  hq: boolean
  key: THREE.DirectionalLight
  render: () => void
  resize: (w: number, h: number) => void
  dispose: () => void
}

export function makeGlass(kind: GlassKind, hq: boolean): THREE.MeshPhysicalMaterial {
  if (hq) {
    const m = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.04,
      transmission: 1,
      thickness: 0.18,
      ior: 1.5,
      specularIntensity: 1,
      envMapIntensity: 1.1,
      attenuationColor: new THREE.Color(0xe6f3ec),
      attenuationDistance: 3,
      depthWrite: false,
    })
    if (kind === 'amber') {
      m.color.set(0xffd2a0)
      m.attenuationColor.set(0x8a4a12)
      m.attenuationDistance = 0.7
      m.thickness = 0.5
    }
    if (kind === 'liquid') {
      m.ior = 1.33
      m.thickness = 1.2
      m.attenuationColor.set(0xd8ecf5)
      m.attenuationDistance = 4
    }
    return m
  }
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    roughness: 0.03,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.3,
    depthWrite: false,
  })
  if (kind === 'amber') {
    m.color.set(0x7a3d0f)
    m.opacity = 0.6
  }
  if (kind === 'liquid') {
    m.color.set(0xcfe6f2)
    m.opacity = 0.25
  }
  return m
}

export function makeStage(ctx: ThreeCtx, assets: LabAssets | null | undefined, opts: StageOptions = {}): Stage {
  const { renderer, scene, camera, perf } = ctx
  const hq = perf.quality === 'high'
  const benchY = opts.benchY ?? 0
  const rich = !!assets

  renderer.shadowMap.enabled = perf.shadows
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  if (!assets) {
    // no Blender assets (offline / still failing): the scene keeps its own simple look
    return {
      part: () => null,
      glass: (kind = 'glass') => makeGlass(kind, false),
      rich: false,
      hq,
      key: new THREE.DirectionalLight(),
      render: () => renderer.render(scene, camera),
      resize: () => {},
      dispose: () => {},
    }
  }

  if (opts.space) {
    scene.background = new THREE.Color(0x01030a)
    scene.environment = null
    renderer.toneMappingExposure = 1.0
    let composer: EffectComposer | null = null
    if (hq && (opts.bloom ?? 0.6) > 0) {
      const size = renderer.getSize(new THREE.Vector2())
      const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
      composer = new EffectComposer(renderer, rt)
      composer.addPass(new RenderPass(scene, camera))
      composer.addPass(new UnrealBloomPass(size, opts.bloom ?? 0.6, 0.5, 0.9))
      composer.addPass(new OutputPass())
    }
    return {
      part: (name) => assets.kit.parts.get(name)?.clone(true) ?? null,
      glass: (kind = 'glass') => makeGlass(kind, hq),
      rich: true,
      hq,
      key: new THREE.DirectionalLight(),
      render: () => (composer ? composer.render() : renderer.render(scene, camera)),
      resize: (w, h) => {
        composer?.setPixelRatio(renderer.getPixelRatio())
        composer?.setSize(w, h)
      },
      dispose: () => composer?.dispose(),
    }
  }

  // ---- room: backdrop + reflections
  {
    scene.environment = roomEnvironment(renderer, assets.hdr)
    scene.environmentRotation.set(0, ROOM_ROTATION, 0)
    scene.background = assets.backdrop
    scene.backgroundRotation.set(0, ROOM_ROTATION, 0)
    scene.backgroundIntensity = 1
    renderer.toneMappingExposure = 1.0
  }

  // ---- light: soft daylight from the windows (left), a cool fill, overhead room light
  scene.add(new THREE.HemisphereLight(0xfff8ec, 0x2a2622, rich ? 0.25 : 0.35))
  const key = new THREE.DirectionalLight(0xfff1dc, rich ? 2.2 : 1.5)
  key.position.set(...(opts.keyFrom ?? [-7, 12, 5]))
  key.castShadow = perf.shadows
  key.shadow.mapSize.set(hq ? 2048 : 1024, hq ? 2048 : 1024)
  key.shadow.camera.left = key.shadow.camera.bottom = -16
  key.shadow.camera.right = key.shadow.camera.top = 16
  key.shadow.camera.near = 1
  key.shadow.camera.far = 40
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  key.shadow.radius = 5
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xcfe6ff, 0.5)
  fill.position.set(8, 5, 6)
  scene.add(fill)

  // ---- bench top (from the kit) or the old shadow catcher
  const owned: THREE.Object3D[] = []
  const glassMats = new Map<GlassKind, THREE.Material>()
  const glass = (kind: GlassKind = 'glass') => {
    let m = glassMats.get(kind)
    if (!m) {
      m = makeGlass(kind, hq)
      glassMats.set(kind, m)
    }
    return m
  }
  const part = (name: string): THREE.Object3D | null => {
    const src = assets?.kit.parts.get(name)
    if (!src) return null
    const o = src.clone(true)
    o.traverse((c) => {
      const m = c as THREE.Mesh
      if (!m.isMesh) return
      const mat = m.material as THREE.Material
      if (GLASSY.has(mat.name)) {
        m.material = glass(mat.name as GlassKind)
        m.renderOrder = 3
      }
      if (!perf.shadows) m.castShadow = false
    })
    return o
  }

  const bench = part('bench')
  if (bench) {
    bench.position.y = benchY
    scene.add(bench)
    owned.push(bench)
    if (opts.props) {
      const props = part('props')
      if (props) {
        props.position.y = benchY
        scene.add(props)
        owned.push(props)
      }
    }
  } else {
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.ShadowMaterial({ opacity: 0.3 }))
    catcher.rotation.x = -Math.PI / 2
    catcher.position.y = benchY
    catcher.receiveShadow = true
    scene.add(catcher)
    owned.push(catcher)
  }

  // ---- post-processing: glow on bright things (high quality only)
  let composer: EffectComposer | null = null
  let bloom: UnrealBloomPass | null = null
  const strength = opts.bloom ?? 0.4
  if (hq && rich && strength > 0) {
    const size = renderer.getSize(new THREE.Vector2())
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
    composer = new EffectComposer(renderer, rt)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(size, strength, 0.4, 1.0)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
  }

  return {
    part,
    glass,
    rich,
    hq,
    key,
    render: () => {
      if (composer) composer.render()
      else renderer.render(scene, camera)
    },
    resize: (w, h) => {
      if (composer) {
        composer.setPixelRatio(renderer.getPixelRatio())
        composer.setSize(w, h)
      }
    },
    dispose: () => {
      composer?.dispose()
      glassMats.forEach((m) => m.dispose())
      owned.forEach((o) => scene.remove(o))
    },
  }
}
