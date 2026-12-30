import * as THREE from 'three'
import type { Shot } from '../../../lab3d/autoCam'
import type { Stage } from '../../../lab3d/stage'
import type { Phase } from '../../../data/organic'
import { clamp, dotTexture, lerp, rnd } from '../three/common'

/*
 * Shared pieces of the experiment scenes: glass and liquid materials, glassware shapes, the particle
 * flame, bubbles, ripples, the spirit lamp and gas burner, and the Rig every scene builder returns.
 * Units ≈ cm; the bench is y = 0.
 */

export const RUN_S = 3.8 // must match ReactPart's RUN_MS

/* ---------- materials ---------- */
export const glassMat = () =>
  new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.06,
    roughness: 0.03,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.02,
    envMapIntensity: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide,
  })

export function cssToColor(c: string): { color: THREE.Color; alpha: number } {
  const m = /rgba?\(([^)]+)\)/.exec(c)
  const col = m ? (() => {
    const v = m[1].split(',').map((x) => parseFloat(x))
    return { color: new THREE.Color(v[0] / 255, v[1] / 255, v[2] / 255), alpha: v[3] ?? 1 }
  })() : { color: new THREE.Color(c), alpha: 1 }
  col.color.multiplyScalar(0.72)
  return col
}

/** Opacity of a liquid: a little more than its CSS alpha; nearly opaque for strongly coloured ones (starch + iodine). */
export const liquidOpacity = (alpha: number) => (alpha >= 0.99 ? 0.97 : clamp(alpha + 0.18, 0.4, 0.9))

export const liquidMat = (c: string) => {
  const { color, alpha } = cssToColor(c)
  return new THREE.MeshPhysicalMaterial({
    color,
    transparent: true,
    opacity: liquidOpacity(alpha),
    roughness: 0.2,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.25,
    depthWrite: false,
  })
}

export function setLiquidColor(m: THREE.MeshPhysicalMaterial, c: string) {
  const { color, alpha } = cssToColor(c)
  m.color.copy(color)
  m.opacity = liquidOpacity(alpha)
}

/* ---------- lathe helpers ---------- */
export const lathe = (pts: [number, number][], segs = 56) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs)

/** Thin-walled test tube: radius 1, height 7.6, round bottom. */
export function tubeGeometry() {
  const pts: [number, number][] = [[1.0, 7.6]]
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2)
    pts.push([Math.cos(a) * 1.0, 1.0 - Math.sin(a) * 1.0])
  }
  for (let i = 12; i >= 0; i--) {
    const a = (i / 12) * (Math.PI / 2)
    pts.push([Math.cos(a) * 0.9, 1.0 - Math.sin(a) * 0.9 + 0.1])
  }
  pts.push([0.9, 7.6], [1.0, 7.6])
  return lathe(pts)
}

/** Liquid filling the tube up to `level`. */
export function tubeLiquidGeometry(level: number) {
  const pts: [number, number][] = []
  for (let i = 12; i >= 0; i--) {
    const a = (i / 12) * (Math.PI / 2)
    pts.push([Math.cos(a) * 0.88, 1.0 - Math.sin(a) * 0.88 + 0.1])
  }
  pts.push([0.88, level], [0, level])
  return lathe(pts.reverse())
}

export function flaskGeometry() {
  return lathe([
    [0, 0],
    [2.5, 0],
    [2.5, 0.25],
    [0.62, 4.1],
    [0.62, 6.3],
    [0.78, 6.4],
    [0.78, 6.5],
    [0.52, 6.5],
    [0.52, 4.05],
    [2.35, 0.3],
    [2.35, 0.12],
    [0, 0.12],
  ])
}
export function flaskLiquidGeometry(level: number) {
  const t = (level - 0.3) / (4.05 - 0.3)
  const r = lerp(2.35, 0.52, t)
  return lathe([
    [0, 0.12],
    [2.35, 0.12],
    [2.35, 0.3],
    [r, level],
    [0, level],
  ])
}

/* ---------- particle flame (instanced billboards: works where point sprites are size-capped) ---------- */
export const MAX_FLAME = 320
/**
 * Premultiplied additive particles: colour AND alpha are scaled by each particle's brightness, so dim
 * particles neither darken nor turn the (transparent) canvas opaque when the browser composites it.
 */
export const flameMaterial = () => {
  const m = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: dotTexture() } },
    vertexShader: `
      attribute vec3 aColor; attribute float aAlpha;
      varying vec2 vUv; varying vec3 vColor; varying float vAlpha;
      void main() {
        vUv = uv; vColor = aColor; vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D uMap; varying vec2 vUv; varying vec3 vColor; varying float vAlpha;
      void main() { float a = texture2D(uMap, vUv).a * vAlpha; gl_FragColor = vec4(vColor * a, a); }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  m.blending = THREE.CustomBlending
  m.blendEquation = THREE.AddEquation
  m.blendSrc = THREE.OneFactor
  m.blendDst = THREE.OneFactor
  m.blendSrcAlpha = THREE.OneFactor
  m.blendDstAlpha = THREE.OneFactor
  return m
}

export class FlameSystem {
  /** Brightness of every flame on this canvas (lower under the bloom glow, so flames keep their colour). */
  static gain = 1
  mesh: THREE.InstancedMesh
  light: THREE.PointLight
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; r: number }[] = []
  private dummy = new THREE.Object3D()
  private colors: THREE.InstancedBufferAttribute
  private alphas: THREE.InstancedBufferAttribute
  glow = 0
  /** Not enough oxygen: a bright yellow-orange flame instead of a pale blue one. */
  sooty = false
  /** A coloured flame (sulfur blue, potassium lilac, magnesium white…) instead of the ethanol colours. */
  tint: THREE.Color | null = null
  /** Extra brightness for a dazzling flame (magnesium, thermite). */
  boost = 1
  private camera: THREE.Camera
  constructor(scene: THREE.Scene, camera: THREE.Camera) {
    this.camera = camera
    const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1) as unknown as THREE.InstancedBufferGeometry)
    this.colors = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FLAME * 3), 3)
    this.alphas = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FLAME), 1)
    this.colors.setUsage(THREE.DynamicDrawUsage)
    this.alphas.setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute('aColor', this.colors)
    geo.setAttribute('aAlpha', this.alphas)
    this.mesh = new THREE.InstancedMesh(geo, flameMaterial(), MAX_FLAME)
    this.mesh.count = 0
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 10
    this.light = new THREE.PointLight(0x8fb8ff, 0, 9, 2)
    scene.add(this.mesh, this.light)
  }
  /** Emit + step. size ≈ flame height (world units). */
  update(dt: number, t: number, x: number, y: number, z: number, size: number, on: boolean, width = 0.35, reduced = false) {
    this.glow += ((on ? 1 : 0) - this.glow) * Math.min(1, dt * 4)
    if (on) {
      const n = Math.round((reduced ? 1 : 2.2) * size * width * 2.5) + 1
      for (let i = 0; i < n && this.p.length < MAX_FLAME; i++)
        this.p.push({
          x: x + rnd(-1, 1) * size * width * 0.5,
          y,
          z: z + rnd(-1, 1) * size * width * 0.25,
          vx: rnd(-1, 1) * size * 0.1,
          vy: rnd(0.9, 1.5) * size * 1.1,
          vz: rnd(-1, 1) * size * 0.1,
          life: 0,
          max: rnd(0.45, 0.85),
          r: size * rnd(0.16, 0.32),
        })
    }
    let n = 0
    const q = this.camera.quaternion
    const col = this.colors.array as Float32Array
    const alp = this.alphas.array as Float32Array
    for (const q0 of this.p) {
      q0.life += dt
      if (q0.life >= q0.max) continue
      q0.y += q0.vy * dt
      q0.x += q0.vx * dt + Math.sin(t * 14 + q0.r * 40) * size * 0.01
      q0.z += q0.vz * dt
      q0.vx *= 0.9
      q0.vz *= 0.9
      const u = q0.life / q0.max
      const sz = q0.r * (1 - u * 0.5) * 2
      this.dummy.position.set(q0.x, q0.y, q0.z)
      this.dummy.quaternion.copy(q)
      this.dummy.scale.set(sz, sz, 1)
      this.dummy.updateMatrix()
      this.mesh.setMatrixAt(n, this.dummy.matrix)
      if (this.tint) {
        const w = u < 0.35 ? 0.55 : 0
        col[n * 3] = this.tint.r + (1 - this.tint.r) * w
        col[n * 3 + 1] = this.tint.g + (1 - this.tint.g) * w
        col[n * 3 + 2] = this.tint.b + (1 - this.tint.b) * w
        alp[n] = (1 - u) * 0.36 * this.glow * this.boost
        n++
        continue
      }
      if (this.sooty) {
        // incomplete burning: glowing soot makes the flame yellow and bright
        col[n * 3] = 1.0
        col[n * 3 + 1] = u < 0.4 ? 0.78 : 0.5
        col[n * 3 + 2] = u < 0.4 ? 0.35 : 0.15
        alp[n] = (1 - u) * 0.34 * this.glow
        n++
        continue
      }
      // ethanol: pale blue core, faint warm tip
      if (u < 0.55) {
        col[n * 3] = 0.3
        col[n * 3 + 1] = 0.55
        col[n * 3 + 2] = 1.0
      } else {
        col[n * 3] = 1.0
        col[n * 3 + 1] = 0.8
        col[n * 3 + 2] = 0.5
      }
      alp[n] = (1 - u) * (u < 0.55 ? 0.42 : 0.1) * this.glow
      n++
    }
    this.p = this.p.filter((q1) => q1.life < q1.max)
    if (FlameSystem.gain !== 1) for (let i = 0; i < n; i++) alp[i] *= FlameSystem.gain
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
    this.colors.needsUpdate = true
    this.alphas.needsUpdate = true
    const flick = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7.3)
    this.light.position.set(x, y + size * 0.45, z)
    if (this.tint) this.light.color.copy(this.tint)
    this.light.intensity = this.glow * size * 4.5 * flick * this.boost
  }
}

/* ---------- bubbles ---------- */
export class Bubbles {
  mesh: THREE.InstancedMesh
  private items: { x: number; y: number; z: number; r: number; vy: number; ph: number; surface: number }[] = []
  private dummy = new THREE.Object3D()
  acc = 0
  constructor(scene: THREE.Scene, max = 140) {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.05, metalness: 0, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false })
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat, max)
    this.mesh.count = 0
    this.mesh.renderOrder = 1
    this.mesh.frustumCulled = false
    scene.add(this.mesh)
  }
  spawn(x: number, y: number, z: number, surface: number, rMin = 0.06, rMax = 0.17) {
    if (this.items.length >= this.mesh.instanceMatrix.count) return
    this.items.push({ x, y, z, r: rnd(rMin, rMax), vy: 0.6, ph: rnd(0, 6), surface })
  }
  update(dt: number) {
    for (const b of this.items) {
      b.ph += dt * 6
      b.vy = Math.min(2.6, b.vy + dt * 1.6)
      b.y += b.vy * dt
      b.x += Math.sin(b.ph) * 0.004
      if (b.y + b.r >= b.surface) b.r = -1
    }
    this.items = this.items.filter((b) => b.r > 0)
    this.items.forEach((b, i) => {
      this.dummy.position.set(b.x, b.y, b.z)
      this.dummy.scale.setScalar(b.r)
      this.dummy.updateMatrix()
      this.mesh.setMatrixAt(i, this.dummy.matrix)
    })
    this.mesh.count = this.items.length
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

/* ---------- surface ripples ---------- */
export class Ripples {
  private pool: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = []
  private live: { m: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>; life: number }[] = []
  private scene: THREE.Scene
  constructor(scene: THREE.Scene) {
    this.scene = scene
  }
  add(x: number, y: number, z: number) {
    let m = this.pool.pop()
    if (!m) {
      m = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }))
      m.rotation.x = -Math.PI / 2
      m.renderOrder = 4
      this.scene.add(m)
    }
    m.position.set(x, y + 0.005, z)
    m.visible = true
    this.live.push({ m, life: 0 })
  }
  update(dt: number) {
    for (const r of this.live) {
      r.life += dt
      const u = r.life / 0.6
      r.m.scale.setScalar(0.1 + u * 0.7)
      r.m.material.opacity = 0.5 * (1 - u)
      if (u >= 1) {
        r.m.visible = false
        this.pool.push(r.m)
      }
    }
    this.live = this.live.filter((r) => r.life < 0.6)
  }
}

/* ====================================================================
   Scene builders
   ==================================================================== */
export interface Rig {
  group: THREE.Group
  flame: FlameSystem
  bubbles: Bubbles
  ripples: Ripples
  reduced: boolean
  camTarget: THREE.Vector3
  /** Radius of what must stay in view around the target. */
  radius: number
  /** For wide, low set-ups: half the width and height to frame instead of the `radius` sphere. */
  fit?: { w: number; h: number }
  update: (dt: number, t: number, el: number, phase: Phase, poppedAge: number | null) => void
  /** Where the auto camera should look at this moment (null = the whole apparatus). */
  focus?: (el: number, phase: Phase, poppedAge: number | null) => Shot | null
}

/** Shorthand for a camera shot. */
export const shot = (x: number, y: number, z: number, radius: number): Shot => ({ target: new THREE.Vector3(x, y, z), radius })

/**
 * The usual shape of an experiment for the camera: a close-up while it runs (`during`, which may change
 * with time), a beat on the result after it ends, then back to the whole apparatus.
 */
export function runShots(el: number, phase: Phase, during: (el: number) => Shot | null, after?: Shot | null, hold = 1.8): Shot | null {
  if (phase === 'idle') return null
  if (phase === 'running') return during(el)
  if (el < RUN_S + hold) return after === undefined ? during(Math.min(el, RUN_S)) : after
  return null
}

export function commonLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xf1f5ee, 0x1b2f26, 0.35))
  const key = new THREE.DirectionalLight(0xfff3e0, 1.5)
  key.position.set(5, 10, 6)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  key.shadow.camera.left = key.shadow.camera.bottom = -14
  key.shadow.camera.right = key.shadow.camera.top = 14
  key.shadow.camera.near = 1
  key.shadow.camera.far = 30
  key.shadow.bias = -0.0006
  key.shadow.radius = 4
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xbfe3ff, 0.45)
  fill.position.set(-6, 4, -3)
  scene.add(fill)
  // bench: catches shadows; a faint disc grounds the apparatus on the chalkboard
  const bench = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.ShadowMaterial({ opacity: 0.3 }))
  bench.rotation.x = -Math.PI / 2
  bench.receiveShadow = true
  scene.add(bench)
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  rg.addColorStop(0, 'rgba(70, 110, 90, 0.55)')
  rg.addColorStop(1, 'rgba(70, 110, 90, 0)')
  g.fillStyle = rg
  g.fillRect(0, 0, 128, 128)
  const discTex = new THREE.CanvasTexture(c)
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false }))
  disc.rotation.x = -Math.PI / 2
  disc.position.y = -0.01
  scene.add(disc)
}

/** The lab stage of the canvas being built (Blender equipment when available). */
let STAGE: Stage | null = null
/** The stage the builders take Blender parts from while a scene is being built. */
export function setStage(s: Stage | null) {
  STAGE = s
}

/** A piece of Blender-made equipment, or null when the kit isn't loaded. */
export const kitPart = (name: string) => (STAGE?.rich ? STAGE.part(name) : null)

export function spiritLamp(k = 1) {
  const rich = kitPart('lamp')
  if (rich) {
    const g = new THREE.Group()
    g.add(rich)
    // methylated spirit inside the glass body
    const liquid = new THREE.Mesh(
      lathe([
        [0, 0.17],
        [2.12, 0.17],
        [2.18, 0.42],
        [2.14, 1.0],
        [0, 1.0],
      ]),
      liquidMat('rgba(127, 200, 232, 0.45)'),
    )
    liquid.renderOrder = 2
    g.add(liquid)
    g.scale.setScalar(k)
    g.userData.wickTop = 3.95 * k
    return g
  }
  const g = new THREE.Group()
  const body = new THREE.Mesh(
    lathe([
      [0, 0],
      [2.3, 0],
      [2.4, 0.3],
      [2.3, 1.2],
      [1.5, 2.0],
      [0.5, 2.5],
      [0.5, 2.9],
      [0.38, 2.9],
      [0.38, 2.5],
      [1.35, 1.95],
      [2.15, 1.2],
      [2.2, 0.35],
      [0, 0.12],
    ]),
    glassMat(),
  )
  body.renderOrder = 3
  const liquid = new THREE.Mesh(
    lathe([
      [0, 0.12],
      [2.18, 0.12],
      [2.2, 0.35],
      [2.17, 1.0],
      [0, 1.0],
    ]),
    liquidMat('rgba(127, 200, 232, 0.45)'),
  )
  liquid.renderOrder = 2
  liquid.castShadow = true
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.5, 0.5, 32), new THREE.MeshStandardMaterial({ color: 0x9aa39d, metalness: 0.8, roughness: 0.35 }))
  collar.position.y = 3.1
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 1 }))
  wick.position.y = 3.6
  g.add(body, liquid, collar, wick)
  g.scale.setScalar(k)
  g.userData.wickTop = 3.95 * k
  return g
}

/** A laboratory gas burner: heavy base, steel tube, gas inlet. */
export function gasBurner() {
  const rich = kitPart('burner')
  if (rich) {
    rich.userData.top = 4.1
    return rich
  }
  const g = new THREE.Group()
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3a8, metalness: 0.85, roughness: 0.3 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x3c4448, metalness: 0.6, roughness: 0.45 })
  const base = new THREE.Mesh(lathe([[0, 0], [1.9, 0], [1.95, 0.15], [1.7, 0.55], [0.6, 0.75], [0, 0.78]]), dark)
  base.castShadow = true
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 3.4, 32), steel)
  tube.position.y = 2.4
  tube.castShadow = true
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.4, 32), steel)
  collar.position.y = 1.1
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.6, 16), steel)
  inlet.rotation.z = Math.PI / 2
  inlet.position.set(-1.1, 0.95, 0)
  const hose = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.16, 12, 32, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0xe36b4a, roughness: 0.7 }))
  hose.position.set(-1.9, 0.15, 0)
  hose.rotation.z = Math.PI * 0.45
  g.add(base, tube, collar, inlet, hose)
  g.userData.top = 4.1
  return g
}
