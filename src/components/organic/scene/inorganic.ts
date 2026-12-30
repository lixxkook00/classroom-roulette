import * as THREE from 'three'
import type { RaceTube, Scene, Solid } from '../../../data/organic'
import { clamp, dotTexture, easeInOut, easeOut, lerp, rnd, setSpriteText, textSprite, type ThreeCtx } from '../three/common'
import {
  Bubbles,
  cssToColor,
  FlameSystem,
  gasBurner,
  glassMat,
  kitPart,
  lathe,
  liquidMat,
  liquidOpacity,
  Ripples,
  RUN_S,
  runShots,
  setLiquidColor,
  shot,
  tubeGeometry,
  tubeLiquidGeometry,
  type Rig,
} from './kit'

/*
 * Scenes for the inorganic lessons: tubes side by side (rates), a very active metal in a trough of
 * water, things burning (gas jar, tongs, crucible), a conductivity tester, a balance, gas balloons and
 * one-mole samples. Units ≈ cm, the bench is y = 0, like the other scenes.
 */

export type InorganicScene = Extract<Scene, { kind: 'race' | 'trough' | 'fire' | 'conduct' | 'scale' | 'balloons' | 'samples' }>

const KINDS = new Set(['race', 'trough', 'fire', 'conduct', 'scale', 'balloons', 'samples'])
export const isInorganicScene = (s: Scene): s is InorganicScene => KINDS.has(s.kind)

export function buildInorganic(ctx: ThreeCtx, sc: InorganicScene, reduced: boolean): Rig {
  switch (sc.kind) {
    case 'race':
      return buildRace(ctx, sc, reduced)
    case 'trough':
      return buildTrough(ctx, sc, reduced)
    case 'fire':
      return buildFire(ctx, sc, reduced)
    case 'conduct':
      return buildConduct(ctx, sc, reduced)
    case 'scale':
      return buildScale(ctx, sc, reduced)
    case 'balloons':
      return buildBalloons(ctx, sc, reduced)
    default:
      return buildSamples(ctx, sc, reduced)
  }
}

/* ---------- small helpers ---------- */
function rig(ctx: ThreeCtx, group: THREE.Group, reduced: boolean, parts: Pick<Rig, 'camTarget' | 'radius' | 'fit' | 'update' | 'focus'>, flame?: FlameSystem, bubbles?: Bubbles): Rig {
  return {
    group,
    flame: flame ?? new FlameSystem(ctx.scene, ctx.camera),
    bubbles: bubbles ?? new Bubbles(ctx.scene, 4),
    ripples: new Ripples(ctx.scene),
    reduced,
    ...parts,
  }
}

function lumpGeometry(r: number, detail = 1) {
  const geo = new THREE.DodecahedronGeometry(r, detail)
  const p = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * rnd(0.85, 1.15), p.getY(i) * rnd(0.8, 1.1), p.getZ(i) * rnd(0.85, 1.15))
  geo.computeVertexNormals()
  return geo
}

/** A simple solid for side-by-side tubes. */
function smallSolid(solid: Solid): THREE.Object3D {
  const col = new THREE.Color(solid.color)
  const metal = /pellet|ribbon|nail|wire|granules/.test(solid.shape)
  const mat = new THREE.MeshStandardMaterial({ color: col, metalness: metal ? 0.8 : 0, roughness: metal ? 0.35 : 0.92 })
  if (solid.shape === 'powder') {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), mat, 50)
    const d = new THREE.Object3D()
    for (let i = 0; i < 50; i++) {
      const a = rnd(0, 6.28)
      const rr = Math.sqrt(Math.random()) * 0.6
      d.position.set(Math.cos(a) * rr, rnd(0.05, 0.3), Math.sin(a) * rr)
      d.updateMatrix()
      m.setMatrixAt(i, d.matrix)
    }
    return m
  }
  if (solid.shape === 'ribbon') return new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.035), mat)
  if (solid.shape === 'pellet') return new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.3, 6, 16), mat)
  if (solid.shape === 'nail') {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.3, 12), mat)
    g.rotation.z = 0.3
    return g
  }
  if (solid.shape === 'granules' || solid.shape === 'wire') {
    const g = new THREE.Group()
    for (let i = 0; i < 5; i++) {
      const piece = new THREE.Mesh(lumpGeometry(0.16, 0), mat)
      const a = (i / 5) * 6.28
      piece.position.set(Math.cos(a) * 0.32, rnd(0, 0.15), Math.sin(a) * 0.32)
      g.add(piece)
    }
    return g
  }
  return new THREE.Mesh(lumpGeometry(0.38), mat)
}

function solidRest(solid: Solid) {
  return solid.shape === 'powder' ? 0 : solid.shape === 'ribbon' ? 0.9 : solid.shape === 'nail' ? 1.3 : solid.shape === 'granules' || solid.shape === 'wire' ? 0.2 : 0.42
}

function liquidDrift(m: THREE.MeshPhysicalMaterial, from: string, to: string | undefined, u: number) {
  if (!to) return setLiquidColor(m, from)
  const a = cssToColor(from)
  const b = cssToColor(to)
  m.color.copy(a.color).lerp(b.color, u)
  m.opacity = liquidOpacity(lerp(a.alpha, b.alpha, u))
}

/** A splint that enters, glowing, and bursts into flame (oxygen test). */
function glowingSplint(ctx: ThreeCtx, group: THREE.Group, reduced: boolean) {
  const splint = new THREE.Group()
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.4), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9 }))
  stick.position.z = 1.7
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.5, 0.12), toneMapped: false }))
  splint.add(stick, ember)
  splint.visible = false
  group.add(splint)
  const fl = new FlameSystem(ctx.scene, ctx.camera)
  return (dt: number, t: number, age: number | null, x: number, y: number) => {
    if (age === null) {
      splint.visible = false
      fl.update(dt, t, 0, -5, 0, 0.7, false)
      return
    }
    splint.visible = true
    const inU = easeOut(clamp(age / 0.5))
    splint.position.set(x + 0.3 + (1 - inU) * 4, y + (1 - inU) * 1.6, 0.5)
    splint.lookAt(splint.position.x + 1, splint.position.y + 0.55, splint.position.z + 0.3)
    const lit = age > 0.55
    ember.visible = !lit
    fl.update(dt, t, splint.position.x, splint.position.y + 0.05, splint.position.z, lit ? 1.4 : 0.1, lit, 0.4, reduced)
  }
}

/* ====================================================================
   Tubes side by side
   ==================================================================== */
function buildRace(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'race' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const rack = kitPart('rack')
  if (rack) group.add(rack)
  const lift = rack ? 0.41 : 0
  const LEVEL = 3.4
  const tubes = sc.tubes.slice(0, 3)
  const n = tubes.length
  // the rack's holes are at x = 0, −2.8, −5.6: the first tube goes on the left
  const xs = tubes.map((_, i) => -2.8 * (n - 1 - i))
  const cx = (xs[0] + xs[n - 1]) / 2
  const bubbles = new Bubbles(ctx.scene, 220)
  const ripples = new Ripples(ctx.scene)

  const items = tubes.map((tb: RaceTube, i) => {
    const x = xs[i]
    const tube = new THREE.Group()
    tube.position.set(x, lift, 0)
    group.add(tube)
    const g = kitPart('tube')
    if (g) tube.add(g)
    else {
      const gm = new THREE.Mesh(tubeGeometry(), glassMat())
      gm.renderOrder = 3
      tube.add(gm)
    }
    const lm = liquidMat(tb.liquid.color)
    const liquid = new THREE.Mesh(tubeLiquidGeometry(LEVEL), lm)
    liquid.renderOrder = 2
    tube.add(liquid)
    let solid: THREE.Object3D | null = null
    let mat: THREE.MeshStandardMaterial | null = null
    if (tb.solid) {
      solid = smallSolid(tb.solid)
      solid.position.y = 8.8
      tube.add(solid)
      solid.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
        if (m && !mat) mat = m
      })
    }
    let sediment: THREE.Mesh | null = null
    if (tb.precipitate) {
      sediment = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.62, 1, 28), new THREE.MeshStandardMaterial({ color: tb.precipitate, roughness: 1 }))
      sediment.scale.y = 0.001
      tube.add(sediment)
    }
    let dropper: THREE.Group | null = null
    if (tb.drops) {
      dropper = new THREE.Group()
      const kit = kitPart('dropper')
      if (kit) dropper.add(kit)
      dropper.position.set(x, lift + 8.6, 0)
      group.add(dropper)
    }
    const caption = textSprite(tb.label, { size: 0.78, color: '#f6e27a' })
    caption.position.set(x, lift + 10.2, 0.4)
    group.add(caption)
    const liq = textSprite(tb.liquid.label.split('\n')[0], { size: 0.56 })
    liq.position.set(x, lift - 0.75, 1.7)
    group.add(liq)
    return { tb, x, lm, solid, mat: mat as THREE.MeshStandardMaterial | null, sediment, dropper, acc: 0, drop: 0, drops: [] as { y: number; vy: number; m: THREE.Mesh }[] }
  })
  const dropGeo = new THREE.SphereGeometry(0.11, 12, 8)
  const glow = sc.glow ? glowingSplint(ctx, group, reduced) : null
  const fastest = items.reduce((a, b) => (b.tb.rate > a.tb.rate ? b : a), items[0])

  const update: Rig['update'] = (dt, t, el, phase, poppedAge) => {
    const running = phase === 'running'
    const started = phase !== 'idle'
    for (const it of items) {
      const u = started ? easeOut(clamp((el - 0.6) / (1.2 + 2.6 * (1 - it.tb.rate)))) : 0
      const changes = it.tb.rate > 0 || !!it.tb.precipitate || !!it.tb.drops || (it.tb.dissolve ?? 0) > 0 || !!it.tb.solid?.coat
      liquidDrift(it.lm, it.tb.liquid.color, it.tb.liquid.after, changes ? u : 0)
      if (it.solid && it.tb.solid) {
        const fall = started ? clamp(el / 0.7) : 0
        it.solid.position.y = lerp(8.8, solidRest(it.tb.solid), fall * fall)
        const speed = it.tb.dissolve ?? it.tb.rate
        if (it.tb.solid.dissolves && started && speed > 0) {
          const s = Math.max(0.001, 1 - clamp((el - 0.7) / (0.8 + 4 * (1 - speed))))
          it.solid.scale.setScalar(s)
        }
        if (it.tb.solid.coat && it.mat) {
          const c = started ? easeOut(clamp((el - 0.8) / 3.0)) : 0
          it.mat.color.set(it.tb.solid.color).lerp(new THREE.Color(it.tb.solid.coat), c)
          it.mat.metalness = lerp(0.8, 0.35, c)
          it.mat.roughness = lerp(0.35, 0.8, c)
        }
      }
      if (it.sediment) {
        const h = started ? 0.55 * easeOut(clamp((el - 0.8) / 2.6)) : 0
        it.sediment.scale.y = Math.max(0.001, h)
        it.sediment.position.y = 0.12 + h / 2
      }
      // gas: bubbles at a rate set by the tube
      if (started && it.tb.rate > 0) {
        const rate = (running ? (reduced ? 10 : 22) : 2) * it.tb.rate
        it.acc += dt * rate
        while (it.acc > 1) {
          it.acc -= 1
          const a = rnd(0, 6.28)
          const rr = rnd(0, 0.5)
          bubbles.spawn(it.x + Math.cos(a) * rr, lift + 0.4 + rnd(0, 0.3), Math.sin(a) * rr, lift + LEVEL, 0.05, 0.05 + 0.12 * it.tb.rate)
        }
      }
      if (it.dropper && it.tb.drops) {
        if (running) {
          it.drop += dt
          if (it.drop > 0.5) {
            it.drop = 0
            const m = new THREE.Mesh(dropGeo, liquidMat(it.tb.drops.color))
            group.add(m)
            it.drops.push({ y: lift + 8.4, vy: 1, m })
          }
        }
        for (const d of it.drops) {
          d.vy += 22 * dt
          d.y -= d.vy * dt
          d.m.position.set(it.x, d.y, 0)
          if (d.y <= lift + LEVEL) {
            ripples.add(it.x, lift + LEVEL, 0)
            group.remove(d.m)
            d.y = -999
          }
        }
        it.drops = it.drops.filter((d) => d.y > -900)
      }
    }
    bubbles.update(dt)
    ripples.update(dt)
    glow?.(dt, t, poppedAge, fastest.x, lift + 8.3)
  }
  return rig(
    ctx,
    group,
    reduced,
    {
      camTarget: new THREE.Vector3(cx, lift + 4.8, 0),
      radius: 5.9 + 1.3 * (n - 1),
      update,
      focus: (el, phase, poppedAge) => {
        if (poppedAge !== null) return poppedAge < 2.4 ? shot(fastest.x, lift + 8.2, 0, 3.0) : null
        return runShots(el, phase, (e) => (e < 0.5 ? null : shot(cx, lift + 2.6, 0, 2.6 + 1.4 * (n - 1))))
      },
    },
    undefined,
    bubbles,
  )
}

/* ====================================================================
   A very active metal in a trough of water
   ==================================================================== */
function buildTrough(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'trough' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const R = 4.2
  const H = 2.3
  const LEVEL = 1.6
  const dish = new THREE.Mesh(
    lathe([
      [0, 0.02],
      [R - 0.15, 0.02],
      [R, 0.2],
      [R, H],
      [R - 0.08, H],
      [R - 0.08, 0.14],
      [0, 0.14],
    ], 72),
    glassMat(),
  )
  dish.renderOrder = 3
  group.add(dish)
  const waterM = liquidMat('rgba(150, 200, 235, 0.22)')
  const water = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.1, R - 0.1, LEVEL - 0.14, 72), waterM)
  water.position.y = 0.14 + (LEVEL - 0.14) / 2
  water.renderOrder = 2
  group.add(water)
  const lbl = textSprite(sc.water, { size: 0.6 })
  lbl.position.set(R + 1.4, 1.2, 0.6)
  group.add(lbl)
  const metalLbl = textSprite(sc.metal.label, { size: 0.6, color: '#c9d1cb' })
  metalLbl.position.set(-1.2, 5.4, 0.6)
  group.add(metalLbl)

  // the piece of metal: a soft, shiny little lump that melts into a ball
  const piece = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), new THREE.MeshStandardMaterial({ color: sc.metal.color, metalness: 0.9, roughness: 0.3 }))
  piece.scale.set(1.1, 0.75, 1)
  piece.castShadow = true
  group.add(piece)
  // fizz: white puffs, and (K) a lilac flame
  const flame = new FlameSystem(ctx.scene, ctx.camera)
  if (sc.flame) flame.tint = new THREE.Color(sc.flame)
  const puffMat = new THREE.SpriteMaterial({ map: dotTexture(), color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })
  const puffs: { s: THREE.Sprite; life: number }[] = []
  const ripples = new Ripples(ctx.scene)
  const trail: { s: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>; life: number }[] = []
  const trailGeo = new THREE.CircleGeometry(0.5, 24)
  let px = 0
  let pz = 0
  let ang = rnd(0, 6.28)

  const update: Rig['update'] = (dt, t, el, phase) => {
    const started = phase !== 'idle'
    const running = phase === 'running'
    const fall = started ? clamp(el / 0.6) : 0
    const life = started ? clamp((el - 0.6) / (RUN_S - 0.9)) : 0
    const size = 1 - life
    // skate around on the surface in a wandering loop
    if (running && el > 0.6) {
      ang += dt * (2.2 + Math.sin(t * 1.7) * 1.4)
      const rr = 1.6 + Math.sin(t * 0.9) * 0.8
      px += (Math.cos(ang) * rr - px) * Math.min(1, dt * 3)
      pz += (Math.sin(ang) * rr * 0.7 - pz) * Math.min(1, dt * 3)
    }
    if (!started) {
      px = 0
      pz = 0
    }
    piece.position.set(px, lerp(5.0, LEVEL + 0.1, fall * fall), pz)
    piece.visible = size > 0.03
    piece.scale.set(1.1 * size + 0.02, 0.75 * size + 0.02, size + 0.02)
    if (el > 0.6) piece.scale.multiplyScalar(1 + Math.sin(t * 30) * 0.04)
    // water turns pink where phenolphthalein meets the hydroxide
    const u = sc.indicator && started ? easeOut(clamp((el - 0.8) / 3)) : 0
    if (sc.indicator) liquidDrift(waterM, 'rgba(150, 200, 235, 0.22)', sc.indicator, u)
    if (running && el > 0.6 && size > 0.05) {
      if (Math.random() < dt * (reduced ? 10 : 24)) {
        const s = new THREE.Sprite(puffMat.clone())
        s.position.set(px + rnd(-0.2, 0.2), LEVEL + 0.25, pz + rnd(-0.2, 0.2))
        s.scale.setScalar(0.3)
        group.add(s)
        puffs.push({ s, life: 0 })
      }
      if (Math.random() < dt * 6) ripples.add(px, LEVEL + 0.02, pz)
      if (sc.indicator && Math.random() < dt * 8) {
        const m = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(sc.indicator), transparent: true, opacity: 0.45, depthWrite: false }))
        m.rotation.x = -Math.PI / 2
        m.position.set(px, LEVEL + 0.012, pz)
        group.add(m)
        trail.push({ s: m, life: 0 })
      }
    }
    for (const p of puffs) {
      p.life += dt
      p.s.position.y += dt * 1.2
      p.s.scale.setScalar(0.3 + p.life * 1.2)
      p.s.material.opacity = 0.5 * (1 - p.life / 1.2)
    }
    for (let i = puffs.length - 1; i >= 0; i--)
      if (puffs[i].life > 1.2) {
        group.remove(puffs[i].s)
        puffs[i].s.material.dispose()
        puffs.splice(i, 1)
      }
    for (const p of trail) {
      p.life += dt
      p.s.scale.setScalar(1 + p.life * 2.5)
      p.s.material.opacity = 0.45 * Math.max(0, 1 - p.life / 2.2)
    }
    for (let i = trail.length - 1; i >= 0; i--)
      if (trail[i].life > 2.2) {
        group.remove(trail[i].s)
        trail[i].s.material.dispose()
        trail.splice(i, 1)
      }
    flame.update(dt, t, px, LEVEL + 0.3, pz, 1.1, !!sc.flame && running && el > 0.9 && size > 0.08, 0.35, reduced)
    ripples.update(dt)
  }
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(0, 1.6, 0),
    radius: 5.4,
    fit: { w: 6.0, h: 2.4 },
    update,
    focus: (el, phase) => runShots(el, phase, (e) => (e < 0.5 ? null : shot(px * 0.6, LEVEL + 0.4, pz * 0.6, 2.6)), shot(0, LEVEL, 0, 3.4)),
  }, flame)
}

/* ====================================================================
   Burning: gas jar + spoon, tongs in a flame, crucible on sand
   ==================================================================== */
function buildFire(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'fire' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const flame = new FlameSystem(ctx.scene, ctx.camera)
  flame.tint = new THREE.Color(sc.flame)
  // dark flame colours (sulfur blue) barely show with additive blending: make them denser
  const fc = new THREE.Color(sc.flame)
  flame.boost = 1 + (sc.glare ?? 0) * 1.5 + (0.2126 * fc.r + 0.7152 * fc.g + 0.0722 * fc.b < 0.35 ? 0.9 : 0)
  const glare = new THREE.PointLight(new THREE.Color(sc.flame).lerp(new THREE.Color(0xffffff), 0.5), 0, 18, 2)
  group.add(glare)
  const glareSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: new THREE.Color(sc.flame).lerp(new THREE.Color(0xffffff), 0.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }))
  group.add(glareSprite)
  const itemMat = new THREE.MeshStandardMaterial({ color: sc.item.color, roughness: 0.8, metalness: sc.item.shape === 'wool' || sc.item.shape === 'ribbon' ? 0.7 : 0 })
  let item: THREE.Object3D
  if (sc.item.shape === 'ribbon') item = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.03), itemMat)
  else if (sc.item.shape === 'wool') {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < 160; i++) pts.push(new THREE.Vector3(rnd(-0.35, 0.35), rnd(-0.3, 0.3), rnd(-0.35, 0.35)))
    item = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.018, 4), itemMat)
  } else if (sc.item.shape === 'powder') {
    item = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 20), itemMat)
  } else item = new THREE.Mesh(lumpGeometry(sc.item.shape === 'chunk' ? 0.42 : 0.26), itemMat)
  item.castShadow = true
  group.add(item)

  let fx = 0
  let fy = 0
  let restY = 0
  let jarTop = 0
  let waterM: THREE.MeshPhysicalMaterial | null = null
  let gasMat: THREE.MeshBasicMaterial | null = null
  let spoon: THREE.Group | null = null
  let tongs: THREE.Group | null = null
  const labels: THREE.Sprite[] = []
  const label = (text: string, x: number, y: number, z = 0.6, color?: string) => {
    const s = textSprite(text, { size: 0.6, color })
    s.position.set(x, y, z)
    group.add(s)
    labels.push(s)
    return s
  }

  if (sc.holder === 'jar') {
    // a tall gas jar with a little water, and a deflagrating spoon lowered into it
    const R = 1.7
    const H = 6.4
    jarTop = H
    const jar = new THREE.Mesh(
      lathe([
        [0, 0.02],
        [R - 0.12, 0.02],
        [R, 0.18],
        [R, H],
        [R + 0.12, H + 0.06],
        [R + 0.12, H + 0.14],
        [R - 0.06, H + 0.14],
        [R - 0.06, 0.14],
        [0, 0.14],
      ], 64),
      glassMat(),
    )
    jar.renderOrder = 3
    group.add(jar)
    if (sc.water) {
      waterM = liquidMat(sc.water.color)
      const w = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.08, 0.7, 48), waterM)
      w.position.y = 0.5
      w.renderOrder = 2
      group.add(w)
      label(sc.water.label.split('\n')[0], R + 1.6, 0.6)
    }
    if (sc.gas) label(sc.gas, -R - 0.9, H - 0.6, 0.6, '#9fe3ff')
    // a coloured gas (chlorine is yellow-green) fills the jar and fades as it is used up
    const tint = sc.gas === 'Cl2' ? 0xc8e05a : sc.gas === 'NO2' ? 0xb5562a : null
    if (tint !== null) {
      gasMat = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.2, depthWrite: false })
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.1, R - 0.1, H - 1.0, 48), gasMat)
      fill.position.y = 0.85 + (H - 1.0) / 2
      fill.renderOrder = 1
      group.add(fill)
    }
    spoon = new THREE.Group()
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa1a8, metalness: 0.9, roughness: 0.35 })
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.6, 10), steel)
    rod.position.y = 2.9
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.22, 20, 1, true), steel)
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.08, 40), steel)
    lid.position.y = 4.0
    spoon.add(rod, cup, lid)
    group.add(spoon)
    restY = 2.6
  } else if (sc.holder === 'tongs') {
    // a gas burner and tongs holding the item in its flame
    const burner = kitPart('burner') ?? gasBurner()
    group.add(burner)
    const top = (burner.userData.top as number | undefined) ?? 4.1
    tongs = new THREE.Group()
    const steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.9, roughness: 0.35 })
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.14), steel)
      arm.position.set(2.7, 0.06 * s, 0.05 * s)
      arm.rotation.z = 0.04 * s
      tongs.add(arm)
    }
    tongs.position.set(0.2, top + 1.6, 0)
    tongs.rotation.z = -0.32
    group.add(tongs)
    restY = top + 1.5
    fx = 0
  } else {
    // a sand tray with a clay crucible
    const sand = new THREE.Mesh(new THREE.BoxGeometry(7, 0.6, 5), new THREE.MeshStandardMaterial({ color: 0xc9b07a, roughness: 1 }))
    sand.position.y = 0.3
    sand.receiveShadow = true
    const tray = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.4, 5.3), new THREE.MeshStandardMaterial({ color: 0x6d737a, metalness: 0.6, roughness: 0.45 }))
    tray.position.y = 0.15
    group.add(tray, sand)
    const crucible = new THREE.Mesh(
      lathe([
        [0, 0.6],
        [0.7, 0.6],
        [1.15, 2.3],
        [1.05, 2.3],
        [0.62, 0.72],
        [0, 0.72],
      ], 48),
      new THREE.MeshStandardMaterial({ color: 0xd8cfc2, roughness: 0.85, side: THREE.DoubleSide }),
    )
    crucible.castShadow = true
    group.add(crucible)
    restY = 1.0
  }
  fy = restY
  item.position.set(fx, restY, 0)
  label(sc.item.label, sc.holder === 'tongs' ? 3.6 : -2.6, sc.holder === 'jar' ? 7.6 : sc.holder === 'tongs' ? restY + 1.6 : 3.4, 0.6, '#c9d1cb')

  // sparks and smoke
  const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.5), toneMapped: false })
  const sparks = sc.sparks ? new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), sparkMat, 260) : null
  const sp: { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number }[] = []
  if (sparks) {
    sparks.count = 0
    sparks.frustumCulled = false
    group.add(sparks)
  }
  const smokeMat = sc.smoke ? new THREE.SpriteMaterial({ map: dotTexture(), color: sc.smoke, transparent: true, opacity: 0.4, depthWrite: false }) : null
  const smoke: { s: THREE.Sprite; life: number; vx: number }[] = []
  const d = new THREE.Object3D()

  const update: Rig['update'] = (dt, t, el, phase) => {
    const started = phase !== 'idle'
    const running = phase === 'running'
    // the spoon goes into the jar
    if (spoon) {
      const inU = started ? easeInOut(clamp(el / 0.9)) : 0
      const y = lerp(jarTop + 2.6, restY, inU)
      spoon.position.set(0, y, 0)
      fy = y
    }
    const burning = running && el > (spoon ? 0.6 : 0.4)
    const u = started ? easeOut(clamp((el - 0.8) / 2.8)) : 0
    item.position.set(fx, fy + (sc.item.shape === 'ribbon' && tongs ? -0.9 : 0.1), 0)
    if (sc.item.shape === 'ribbon' && tongs) item.rotation.z = -0.32
    if (sc.after) itemMat.color.copy(new THREE.Color(sc.item.color)).lerp(new THREE.Color(sc.after), u)
    if (sc.holder === 'crucible' && sc.after) itemMat.emissive.copy(new THREE.Color(sc.after)).multiplyScalar(started ? 0.9 * u : 0)
    const fyFlame = fy + (sc.holder === 'crucible' ? 0.9 : 0.2)
    flame.update(dt, t, fx, fyFlame, 0, sc.holder === 'crucible' ? 2.4 : 1.4, burning, sc.holder === 'crucible' ? 0.6 : 0.4, reduced)
    // the dazzle
    const g = (sc.glare ?? 0) * (burning ? 0.8 + 0.2 * Math.sin(t * 31) * Math.sin(t * 13) : 0)
    glare.position.set(fx, fyFlame + 0.4, 0.4)
    // molten iron left in the crucible keeps glowing for a while
    const ember = sc.holder === 'crucible' && sc.after && started && !burning ? Math.max(0, 1 - Math.max(0, el - RUN_S) / 5) : 0
    glare.intensity += (g * 120 + ember * 22 - glare.intensity) * Math.min(1, dt * 10)
    if (gasMat) gasMat.opacity = 0.2 * (1 - 0.8 * u)
    glareSprite.position.set(fx, fyFlame + 0.5, 0.6)
    glareSprite.scale.setScalar(1 + g * 7)
    glareSprite.material.opacity += (g * 0.9 - glareSprite.material.opacity) * Math.min(1, dt * 10)
    if (sparks) {
      if (burning) {
        const k = Math.round((reduced ? 3 : 7) * (sc.holder === 'crucible' ? 2 : 1))
        for (let i = 0; i < k && sp.length < 260; i++) {
          const a = rnd(0, 6.28)
          const v = rnd(2, sc.holder === 'crucible' ? 7 : 4.5)
          sp.push({ x: fx, y: fyFlame + 0.3, z: 0, vx: Math.cos(a) * v * 0.5, vy: rnd(1, 2.4) * v * 0.6, vz: Math.sin(a) * v * 0.5, life: 0 })
        }
      }
      let n = 0
      for (const p of sp) {
        p.life += dt
        p.vy -= 9 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.z += p.vz * dt
        if (p.y < 0.05 || p.life > 1.2) {
          p.life = 99
          continue
        }
        d.position.set(p.x, p.y, p.z)
        d.scale.setScalar(1 - p.life / 1.3)
        d.updateMatrix()
        sparks.setMatrixAt(n++, d.matrix)
      }
      for (let i = sp.length - 1; i >= 0; i--) if (sp[i].life > 90) sp.splice(i, 1)
      sparks.count = n
      sparks.instanceMatrix.needsUpdate = true
    }
    if (smokeMat) {
      if (burning && Math.random() < dt * (reduced ? 8 : 16)) {
        const s = new THREE.Sprite(smokeMat.clone())
        s.position.set(fx + rnd(-0.2, 0.2), fyFlame + 1.0, rnd(-0.2, 0.2))
        group.add(s)
        smoke.push({ s, life: 0, vx: rnd(-0.3, 0.3) })
      }
      for (const p of smoke) {
        p.life += dt
        p.s.position.y += dt * 1.3
        p.s.position.x += p.vx * dt
        // in a jar the fumes fill it and stay
        if (spoon && p.s.position.y > jarTop - 0.4) p.s.position.y = jarTop - 0.4 - rnd(0, 0.1)
        p.s.scale.setScalar(0.6 + p.life * 1.4)
        p.s.material.opacity = 0.4 * Math.max(0, 1 - p.life / 3)
      }
      for (let i = smoke.length - 1; i >= 0; i--)
        if (smoke[i].life > 3) {
          group.remove(smoke[i].s)
          smoke[i].s.material.dispose()
          smoke.splice(i, 1)
        }
    }
    // the water in the jar is tested at the end
    if (waterM && sc.water) liquidDrift(waterM, sc.water.color, sc.water.after, phase === 'done' ? easeOut(clamp((el - RUN_S) / 1.2)) : 0)
  }
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(sc.holder === 'tongs' ? 1.2 : 0, sc.holder === 'jar' ? 4.0 : sc.holder === 'tongs' ? 3.8 : 2.0, 0),
    radius: sc.holder === 'jar' ? 6.0 : sc.holder === 'tongs' ? 5.6 : 4.8,
    update,
    focus: (el, phase) =>
      runShots(
        el,
        phase,
        (e) => (e < 0.5 ? null : shot(fx, fy + (sc.holder === 'crucible' ? 1.4 : 0.6), 0, sc.holder === 'crucible' ? 3.2 : 2.8)),
        sc.water ? shot(0, 1.2, 0, 3.2) : shot(fx, fy + 0.4, 0, 2.8),
        2.2,
      ),
  }, flame)
}

/* ====================================================================
   Conductivity tester
   ==================================================================== */
function buildConduct(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'conduct' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const graphite = new THREE.MeshStandardMaterial({ color: 0x2b2e31, roughness: 0.6, metalness: 0.3 })
  const wireRed = new THREE.MeshStandardMaterial({ color: 0xc8402e, roughness: 0.45 })
  const wireBlack = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.45 })
  const sampleMat = sc.sample.form === 'liquid' ? liquidMat(sc.sample.color) : new THREE.MeshStandardMaterial({ color: sc.sample.color, roughness: 0.5, metalness: /#[a-f0-9]{6}/i.test(sc.sample.color) ? 0.6 : 0.2 })
  let e1: THREE.Vector3
  let e2: THREE.Vector3
  let mid: THREE.Vector3
  if (sc.sample.form === 'liquid') {
    const beaker = kitPart('beaker')
    if (beaker) group.add(beaker)
    else {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.1, 4.8, 48, 1, true), glassMat())
      b.position.y = 2.4
      b.renderOrder = 3
      group.add(b)
    }
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.0, 3.0, 48), sampleMat)
    liquid.position.y = 1.65
    liquid.renderOrder = 2
    group.add(liquid)
    for (const x of [-0.8, 0.8]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 5.2, 16), graphite)
      rod.position.set(x, 3.6, 0)
      rod.castShadow = true
      group.add(rod)
    }
    e1 = new THREE.Vector3(-0.8, 6.2, 0)
    e2 = new THREE.Vector3(0.8, 6.2, 0)
    mid = new THREE.Vector3(0, 2.0, 0)
    // the holder bar across the beaker
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 0.8), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.6 }))
    bar.position.set(0, 5.1, 0)
    group.add(bar)
  } else {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 16), sampleMat)
    rod.rotation.z = Math.PI / 2
    rod.position.set(0, 0.9, 0)
    rod.castShadow = true
    for (const x of [-1.6, 1.6]) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.9), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.6 }))
      block.position.set(x, 0.38, 0)
      group.add(block)
    }
    group.add(rod)
    e1 = new THREE.Vector3(-1.9, 0.95, 0)
    e2 = new THREE.Vector3(1.9, 0.95, 0)
    mid = new THREE.Vector3(0, 0.9, 0)
  }
  const sLbl = textSprite(sc.sample.label, { size: 0.62 })
  sLbl.position.set(sc.sample.form === 'liquid' ? 3.4 : 0, sc.sample.form === 'liquid' ? 1.6 : 2.0, 0.8)
  group.add(sLbl)

  // battery box and bulb behind the sample
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 1.6), new THREE.MeshStandardMaterial({ color: 0x2d6b4f, roughness: 0.5 }))
  box.position.set(-4.6, 0.7, -2.4)
  box.castShadow = true
  const bLbl = textSprite('6 V', { size: 0.55, color: '#f6e27a' })
  bLbl.position.set(-4.6, 1.8, -1.4)
  group.add(box, bLbl)
  const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0xc2a34e, metalness: 0.9, roughness: 0.3 }))
  bulbBase.position.set(4.6, 0.45, -2.4)
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff6dc, transparent: true, opacity: 0.55, roughness: 0.1, emissive: 0xffc870, emissiveIntensity: 0 })
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 28, 20), bulbMat)
  bulb.position.set(4.6, 1.55, -2.4)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }))
  halo.position.copy(bulb.position)
  const light = new THREE.PointLight(0xffc870, 0, 16, 2)
  light.position.copy(bulb.position)
  group.add(bulbBase, bulb, halo, light)
  const wire = (pts: THREE.Vector3[], m: THREE.Material) => {
    const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.07, 8), m)
    w.castShadow = true
    group.add(w)
  }
  wire([new THREE.Vector3(-3.3, 1.2, -2.4), new THREE.Vector3(-2.6, Math.max(e1.y + 0.6, 2), -1.4), e1], wireRed)
  wire([new THREE.Vector3(-3.3, 0.5, -2.4), new THREE.Vector3(0, 0.08, -3.2), new THREE.Vector3(4.2, 0.4, -2.4)], wireBlack)
  wire([e2, new THREE.Vector3(2.8, Math.max(e2.y + 0.6, 2), -1.4), new THREE.Vector3(4.6, 0.9, -2.4)], wireRed)
  const answer = textSprite('', { size: 0.62, color: '#f6e27a' })
  answer.position.set(4.6, 3.1, -2.4)
  group.add(answer)
  let answered = false

  const update: Rig['update'] = (_dt, t, el, phase) => {
    const on = phase !== 'idle' && sc.lights ? easeOut(clamp((el - 0.6) / 0.8)) : 0
    const flick = 0.95 + 0.05 * Math.sin(t * 40)
    bulbMat.emissiveIntensity = on * 2.2 * flick
    halo.material.opacity = on * 0.75
    halo.scale.setScalar(2 + on * 5)
    light.intensity = on * 40 * flick
    if (phase !== 'idle' && el > 1.0 && !answered) {
      answered = true
      setSpriteText(answer, sc.lights ? '💡' : '✗', sc.lights ? '#f6e27a' : '#ff9e8a', 0.9)
    }
    if (phase === 'idle' && answered) {
      answered = false
      setSpriteText(answer, '', '#f6e27a', 0.62)
    }
    void mid
    void reduced
  }
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(0, sc.sample.form === 'liquid' ? 2.4 : 1.5, -1.0),
    radius: 6.4,
    fit: { w: 6.0, h: sc.sample.form === 'liquid' ? 3.2 : 2.4 },
    update,
    focus: (el, phase) => runShots(el, phase, (e) => (e < 0.7 ? shot(mid.x, mid.y + 0.6, 0, 3.4) : shot(4.6, 1.5, -2.4, 2.6)), shot(3.4, 2.0, -1.8, 3.0)),
  })
}

/* ====================================================================
   Balance: two beakers poured together
   ==================================================================== */
function lcdTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 80
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const draw = (text: string) => {
    const g = c.getContext('2d')!
    g.fillStyle = '#0b1f14'
    g.fillRect(0, 0, 256, 80)
    g.fillStyle = '#7dffb0'
    g.font = 'bold 46px ui-monospace, Menlo, monospace'
    g.textAlign = 'right'
    g.textBaseline = 'middle'
    g.fillText(text, 240, 42)
    tex.needsUpdate = true
  }
  return { tex, draw }
}

function buildScale(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'scale' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const body = new THREE.Mesh(new THREE.BoxGeometry(9, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.45 }))
  body.position.y = 0.55
  body.castShadow = body.receiveShadow = true
  const pan = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 4.6), new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: 0.9, roughness: 0.25 }))
  pan.position.set(0, 1.18, -0.4)
  const lcd = lcdTexture()
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshBasicMaterial({ map: lcd.tex, toneMapped: false }))
  screen.rotation.x = -0.5
  screen.position.set(0, 1.0, 2.75)
  const front = new THREE.Mesh(new THREE.BoxGeometry(9, 0.9, 0.8), new THREE.MeshStandardMaterial({ color: 0x3a4148, roughness: 0.5 }))
  front.position.set(0, 0.6, 2.7)
  front.rotation.x = -0.5
  group.add(body, pan, front, screen)
  // the display glows; the reading itself floats on it, large, so the class can read it from any angle
  lcd.draw('')
  const readBefore = textSprite(sc.before, { size: 0.85, color: '#7dffb0' })
  const readAfter = textSprite(sc.after, { size: 0.85, color: '#7dffb0' })
  readBefore.position.set(0, 1.2, 3.35)
  readAfter.position.copy(readBefore.position)
  readAfter.visible = false
  const readScale = readAfter.scale.clone()
  group.add(readBefore, readAfter)

  const beakerAt = (x: number) => {
    const g = new THREE.Group()
    const kit = kitPart('beaker')
    if (kit) {
      kit.scale.setScalar(0.75)
      g.add(kit)
    } else {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.5, 3.6, 40, 1, true), glassMat())
      b.position.y = 1.8
      b.renderOrder = 3
      g.add(b)
    }
    g.position.set(x, 1.25, -0.4)
    group.add(g)
    return g
  }
  const A = beakerAt(-2.0)
  const B = beakerAt(2.0)
  const aM = liquidMat(sc.a.color)
  const bM = liquidMat(sc.b.color)
  const aLiq = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.45, 1, 40), aM)
  const bLiq = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.45, 1, 40), bM)
  aLiq.renderOrder = bLiq.renderOrder = 2
  A.add(aLiq)
  B.add(bLiq)
  const setLevel = (m: THREE.Mesh, h: number) => {
    m.scale.y = Math.max(0.001, h)
    m.position.y = 0.12 + h / 2
    m.visible = h > 0.02
  }
  setLevel(aLiq, 1.4)
  setLevel(bLiq, 1.4)
  const aLbl = textSprite(sc.a.label.split('\n')[0], { size: 0.55 })
  aLbl.position.set(-2.0, 5.0, 0)
  const bLbl = textSprite(sc.b.label.split('\n')[0], { size: 0.55 })
  bLbl.position.set(2.0, 5.0, 0)
  group.add(aLbl, bLbl)
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1, 10), liquidMat(sc.b.color))
  stream.visible = false
  stream.renderOrder = 2
  group.add(stream)
  let sediment: THREE.Mesh | null = null
  if (sc.precipitate) {
    sediment = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1, 36), new THREE.MeshStandardMaterial({ color: sc.precipitate, roughness: 1 }))
    sediment.scale.y = 0.001
    A.add(sediment)
  }
  const bubbles = new Bubbles(ctx.scene, 120)
  let shownAfter = false

  const update: Rig['update'] = (dt, t, el, phase) => {
    const started = phase !== 'idle'
    // B lifts, tips and pours into A, then goes back on the pan
    const up = started ? easeInOut(clamp(el / 0.7)) * (1 - easeInOut(clamp((el - 2.6) / 0.7))) : 0
    const tip = started ? easeInOut(clamp((el - 0.6) / 0.5)) * (1 - easeInOut(clamp((el - 2.3) / 0.4))) : 0
    B.position.set(lerp(2.0, 0.3, up), 1.25 + up * 3.0, -0.4)
    B.rotation.z = tip * 1.7
    const pour = started ? clamp((el - 0.9) / 1.4) : 0
    setLevel(bLiq, 1.4 * (1 - pour))
    setLevel(aLiq, 1.4 + 1.4 * pour)
    stream.visible = tip > 0.6 && pour < 1
    if (stream.visible) {
      stream.position.set(-0.9, 3.6, -0.4)
      stream.scale.y = 1.8
    }
    const u = started ? easeOut(clamp((el - 1.0) / 2.2)) : 0
    liquidDrift(aM, sc.a.color, sc.mix, u)
    if (sediment) {
      const h = 0.35 * easeOut(clamp((el - 1.6) / 2.0)) * (started ? 1 : 0)
      sediment.scale.y = Math.max(0.001, h)
      sediment.position.y = 0.14 + h / 2
    }
    if (sc.bubbles && started && el > 1.0 && el < RUN_S + 1 && Math.random() < dt * (reduced ? 10 : 22)) bubbles.spawn(-2.0 + rnd(-1, 1), 1.5, -0.4 + rnd(-0.8, 0.8), 1.25 + 0.12 + 2.8 * 0.75, 0.05, 0.12)
    bubbles.update(dt)
    const after = started && el > 3.0
    if (after !== shownAfter) {
      shownAfter = after
      readBefore.visible = !after
      readAfter.visible = after
    }
    // the reading pulses when it changes
    const pulse = started ? Math.max(0, 1 - Math.abs(el - 3.0) / 0.35) : 0
    readAfter.scale.copy(readScale).multiplyScalar(1 + 0.18 * pulse)
    void t
  }
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(0, 2.6, 0.4),
    radius: 5.8,
    fit: { w: 5.0, h: 3.0 },
    update,
    focus: (el, phase) => runShots(el, phase, (e) => (e < 2.6 ? shot(-1.0, 3.0, -0.4, 3.4) : shot(-0.6, 1.8, 1.6, 3.0)), shot(-0.6, 1.8, 1.6, 3.0), 2.4),
  }, undefined, bubbles)
}

/* ====================================================================
   Balloons of different gases
   ==================================================================== */
function buildBalloons(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'balloons' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const n = sc.gases.length
  const gap = 2.6
  const items = sc.gases.map((g, i) => {
    const x = (i - (n - 1) / 2) * gap
    const balloon = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 36, 26),
      new THREE.MeshPhysicalMaterial({ color: g.color, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, transparent: true, opacity: 0.93, sheen: 0.4 }),
    )
    balloon.scale.set(1, 1.18, 1)
    balloon.castShadow = true
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.25, 12), balloon.material)
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0x3a4148, metalness: 0.6, roughness: 0.4 }))
    weight.position.set(x, 0.15, 0)
    const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: 0xdfe6e2 }))
    group.add(balloon, knot, weight, string)
    const lbl = textSprite(g.label, { size: 0.62 })
    const m = textSprite(`M = ${g.M}`, { size: 0.45, color: '#c9d1cb' })
    group.add(lbl, m)
    return { g, x, balloon, knot, string, lbl, m, y: 4.0 }
  })
  const air = textSprite('M(không khí) ≈ 29', { size: 0.5, color: '#9fe3ff' })
  air.position.set(0, 9.4, 0)
  group.add(air)
  const airLine = new THREE.Mesh(new THREE.BoxGeometry(gap * n + 1, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0x9fe3ff, transparent: true, opacity: 0.4 }))
  airLine.position.set(0, 4.0, -0.8)
  group.add(airLine)

  const update: Rig['update'] = (dt, t, el, phase) => {
    const started = phase !== 'idle'
    for (const it of items) {
      // lighter than air (M < 29) floats up to the end of its string, heavier sinks to the bench
      const d = it.g.M / 29
      const target = started ? (d < 1 ? 8.0 : 1.15) : 4.0
      const speed = started ? 0.6 + Math.abs(1 - d) * 1.4 : 3
      it.y += (target - it.y) * Math.min(1, dt * speed)
      const bob = Math.sin(t * 1.3 + it.x) * 0.06
      const y = it.y + bob
      it.balloon.position.set(it.x + Math.sin(t * 0.7 + it.x) * 0.05, y, 0)
      it.knot.position.set(it.x, y - 1.18, 0)
      it.knot.rotation.x = Math.PI
      const pos = it.string.geometry.attributes.position as THREE.BufferAttribute
      pos.setXYZ(0, it.x, 0.3, 0)
      pos.setXYZ(1, it.x, y - 1.25, 0)
      pos.needsUpdate = true
      it.lbl.position.set(it.x, y + 1.6, 0.6)
      it.m.position.set(it.x, y + 1.05, 0.9)
    }
    void el
    void reduced
  }
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(0, 4.6, 0),
    radius: Math.max(5.4, (gap * n) / 2 + 1.2),
    fit: { w: (gap * n) / 2 + 0.6, h: 5.0 },
    update,
  })
}

/* ====================================================================
   One mole of several substances
   ==================================================================== */
function buildSamples(ctx: ThreeCtx, sc: Extract<Scene, { kind: 'samples' }>, reduced: boolean): Rig {
  const group = new THREE.Group()
  ctx.scene.add(group)
  const n = sc.items.length
  const gap = 3.2
  const items = sc.items.map((it, i) => {
    const x = (i - (n - 1) / 2) * gap
    const g = new THREE.Group()
    g.position.set(x, 0, 0)
    group.add(g)
    const glassDish = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.2, 0.12, 36), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1 }))
    glassDish.position.set(x, 0.06, 0)
    // the empty dish waits on the bench; what goes on it grows in when the experiment starts
    group.add(glassDish)
    if (it.form === 'liquid') {
      const kit = kitPart('beaker')
      if (kit) {
        kit.scale.setScalar(0.55)
        g.add(kit)
      }
      const l = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.08, 1.0, 36), liquidMat(it.color))
      l.position.y = 0.62
      l.renderOrder = 2
      g.add(l)
    } else if (it.form === 'gas') {
      // a big bag of gas: 1 mol of any gas fills about 24.79 L at 25 °C, 1 bar
      const bag = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 24), new THREE.MeshPhysicalMaterial({ color: it.color, transparent: true, opacity: 0.35, roughness: 0.2, clearcoat: 1 }))
      bag.scale.set(1, 1.15, 1)
      bag.position.y = 1.6
      g.add(bag)
    } else {
      const mat = new THREE.MeshStandardMaterial({ color: it.color, roughness: it.form === 'crystal' ? 0.2 : 0.9, metalness: it.form === 'chunk' && /#[89abcdef]/i.test(it.color) ? 0.5 : 0 })
      if (it.form === 'powder') {
        const heap = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.9, 28), mat)
        heap.position.y = 0.55
        g.add(heap)
      } else if (it.form === 'crystal') {
        for (let k = 0; k < 9; k++) {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), mat)
          c.position.set(rnd(-0.6, 0.6), 0.32 + (k > 5 ? 0.35 : 0), rnd(-0.5, 0.5))
          c.rotation.set(rnd(0, 1), rnd(0, 1), rnd(0, 1))
          g.add(c)
        }
      } else {
        const lump = new THREE.Mesh(lumpGeometry(0.75), mat)
        lump.position.y = 0.75
        g.add(lump)
      }
    }
    const up = it.form === 'gas' ? 0.9 : 0
    const lbl = textSprite(it.label, { size: 0.62 })
    lbl.position.set(x, 3.4 + up, 0.6)
    const amt = textSprite(it.amount, { size: 0.55, color: '#f6e27a' })
    amt.position.set(x, 2.8 + up, 0.8)
    group.add(lbl, amt)
    g.scale.setScalar(0.001)
    return { g, lbl, amt }
  })
  const gasRow = sc.items.some((it) => it.form === 'gas')
  const title = textSprite(sc.title ?? '1 mol', { size: 0.7, color: '#9fe3ff' })
  title.position.set(0, gasRow ? 5.3 : 4.4, 0)
  group.add(title)

  const update: Rig['update'] = (dt, t, el, phase) => {
    items.forEach((it, i) => {
      // they appear one after another when the experiment starts
      const u = phase === 'idle' ? 0.001 : easeOut(clamp((el - i * 0.45) / 0.5))
      it.g.scale.setScalar(Math.max(0.001, u))
      it.lbl.visible = it.amt.visible = u > 0.5
    })
    title.visible = phase !== 'idle'
    void dt
    void t
    void reduced
  }
  const appear = (i: number) => i * 0.45
  return rig(ctx, group, reduced, {
    camTarget: new THREE.Vector3(0, gasRow ? 2.6 : 2.1, 0),
    radius: Math.max(4.6, (gap * n) / 2 + 0.8),
    fit: { w: (gap * n) / 2 + 0.3, h: gasRow ? 3.0 : 2.6 },
    update,
    // the camera follows each sample as it appears, then shows the whole row
    focus: (el, phase) =>
      runShots(el, phase, (e) => {
        const i = Math.min(n - 1, Math.floor(e / 0.45))
        return e > appear(n - 1) + 0.9 ? null : { target: new THREE.Vector3((i - (n - 1) / 2) * gap, 1.9, 0), radius: 3, halfW: gap * 1.1, halfH: 2.3 }
      }, null),
  })
}
