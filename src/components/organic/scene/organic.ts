import * as THREE from 'three'
import type { Scene } from '../../../data/organic'
import { clamp, easeOut, lerp, rnd, setSpriteText, textSprite, type ThreeCtx } from '../three/common'
import {
  Bubbles,
  cssToColor,
  FlameSystem,
  flaskGeometry,
  flaskLiquidGeometry,
  gasBurner,
  glassMat,
  kitPart,
  lathe,
  liquidMat,
  liquidOpacity,
  Ripples,
  RUN_S,
  setLiquidColor,
  spiritLamp,
  tubeGeometry,
  tubeLiquidGeometry,
  runShots,
  shot,
  type Rig,
} from './kit'

/* Scenes used by the organic lessons (and the test-tube scene every lab shares). */

export function buildTube(ctx: ThreeCtx, scene: Extract<Scene, { kind: 'tube' }>, reduced: boolean): Rig {
  const { scene: S } = ctx
  const group = new THREE.Group()
  S.add(group)
  const { solid, drops, paper, pipe } = scene
  // a dry tube: a solid heated on its own (CaCO3, KMnO4, CuO + C…)
  const dry = !scene.liquid
  const lq = scene.liquid ?? { label: '', color: 'rgba(0,0,0,0)' }
  const richRack = !scene.heat ? kitPart('rack') : null
  // in the wooden rack the tube stands on the rack's base board
  const lift = scene.heat ? 2.6 : richRack ? 0.41 : 0
  const LEVEL = dry ? 0.4 : 3.6
  if (richRack) group.add(richRack)

  // stand + clamp when the tube is heated
  const richStand = scene.heat ? kitPart('stand') : null
  if (richStand) {
    richStand.position.set(-3.2, 0, 0)
    const clamp = kitPart('clamp')!
    clamp.position.set(-3.2, lift + 6.6, 0)
    group.add(richStand, clamp)
  } else if (scene.heat) {
    const steel = new THREE.MeshStandardMaterial({ color: 0x8c949a, metalness: 0.9, roughness: 0.35 })
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.2), steel)
    base.position.set(-3.2, 0.125, 0)
    base.castShadow = true
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 11, 16), steel)
    rod.position.set(-3.2, 5.5, 0)
    rod.castShadow = true
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 12), steel)
    arm.rotation.z = Math.PI / 2
    arm.position.set(-1.6, lift + 6.6, 0)
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.08, 10, 40), steel)
    clampRing.rotation.x = Math.PI / 2
    clampRing.position.set(0, lift + 6.6, 0)
    group.add(base, rod, arm, clampRing)
  }

  const tube = new THREE.Group()
  tube.position.y = lift
  group.add(tube)
  const richTube = kitPart('tube')
  if (richTube) tube.add(richTube)
  else {
    const glass = new THREE.Mesh(tubeGeometry(), glassMat())
    glass.renderOrder = 3
    glass.castShadow = true
    tube.add(glass)
  }
  const liquidM = liquidMat(lq.color)
  const liquid = new THREE.Mesh(tubeLiquidGeometry(LEVEL), liquidM)
  liquid.renderOrder = 2
  liquid.castShadow = true
  tube.add(liquid)
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.88, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1, depthWrite: false }))
  surface.rotation.x = -Math.PI / 2
  surface.position.y = LEVEL + 0.003
  surface.renderOrder = 2
  tube.add(surface)
  liquid.visible = surface.visible = !dry

  const flame = new FlameSystem(S, ctx.camera)
  const bubbles = new Bubbles(S)
  const ripples = new Ripples(S)

  // labels
  const label = textSprite(lq.label.split('\n')[0], { size: 0.62 })
  label.position.set(2.6, lift + 2.6, 0.4)
  if (lq.label) group.add(label)
  if (lq.label.includes('\n')) {
    const l2 = textSprite(lq.label.split('\n')[1], { size: 0.62 })
    l2.position.set(2.6, lift + 1.9, 0.4)
    group.add(l2)
  }

  // solid
  let solidMesh: THREE.Object3D | null = null
  let powder: THREE.InstancedMesh | null = null
  const powderOrder: number[] = []
  let solidLabel: THREE.Sprite | null = null
  let solidMats: THREE.MeshStandardMaterial[] = []
  if (solid) {
    const col = new THREE.Color(solid.color)
    if (solid.shape === 'powder') {
      powder = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 }), 60)
      const d = new THREE.Object3D()
      for (let i = 0; i < 60; i++) {
        const a = rnd(0, 6.28)
        const rr = Math.sqrt(Math.random()) * 0.62
        d.position.set(Math.cos(a) * rr, rnd(0.1, 0.35), Math.sin(a) * rr)
        d.updateMatrix()
        powder.setMatrixAt(i, d.matrix)
        powderOrder.push(i)
      }
      powderOrder.sort(() => Math.random() - 0.5)
      powder.castShadow = true
      solidMesh = powder
    } else if (solid.shape === 'pellet') {
      solidMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.32, 6, 18), new THREE.MeshStandardMaterial({ color: col, metalness: 0.92, roughness: 0.32 }))
      solidMesh.rotation.z = Math.PI / 2
    } else if (solid.shape === 'ribbon') {
      solidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.035), new THREE.MeshStandardMaterial({ color: col, metalness: 0.95, roughness: 0.28 }))
      solidMesh.rotation.set(0.15, 0.4, 0.1)
    } else if (solid.shape === 'nail') {
      // an iron nail leaning in the tube
      const m = new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.38 })
      const nail = new THREE.Group()
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.3, 14), m)
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 22), m)
      head.position.y = 1.18
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 14), m)
      tip.rotation.x = Math.PI
      tip.position.y = -1.27
      nail.add(shaft, head, tip)
      nail.rotation.z = 0.32
      nail.traverse((o) => ((o as THREE.Mesh).castShadow = true))
      solidMesh = nail
    } else if (solid.shape === 'wire') {
      // a coil of copper wire with a straight end
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2 * 4.5
        pts.push(new THREE.Vector3(Math.cos(a) * 0.36, -1.0 + (i / 120) * 1.6, Math.sin(a) * 0.36))
      }
      pts.push(new THREE.Vector3(0.36, 0.9, 0), new THREE.Vector3(0.1, 2.2, 0))
      solidMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.045, 8), new THREE.MeshStandardMaterial({ color: col, metalness: 0.95, roughness: 0.25 }))
    } else if (solid.shape === 'granules') {
      // a few granules (Zn): one mesh per piece, moved together
      const g = new THREE.Group()
      const m = new THREE.MeshStandardMaterial({ color: col, metalness: 0.7, roughness: 0.45 })
      for (let i = 0; i < 5; i++) {
        const geo = new THREE.DodecahedronGeometry(0.17, 0)
        const pa = geo.attributes.position as THREE.BufferAttribute
        for (let k = 0; k < pa.count; k++) pa.setXYZ(k, pa.getX(k) * rnd(0.8, 1.25), pa.getY(k) * rnd(0.7, 1.1), pa.getZ(k) * rnd(0.8, 1.25))
        geo.computeVertexNormals()
        const piece = new THREE.Mesh(geo, m)
        const a = (i / 5) * Math.PI * 2 + rnd(-0.3, 0.3)
        piece.position.set(Math.cos(a) * rnd(0.15, 0.45), rnd(0, 0.18), Math.sin(a) * rnd(0.15, 0.45))
        piece.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3))
        piece.castShadow = true
        g.add(piece)
      }
      solidMesh = g
    } else {
      const geo = new THREE.DodecahedronGeometry(0.36, 1)
      const p = geo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * rnd(0.85, 1.15), p.getY(i) * rnd(0.85, 1.15), p.getZ(i) * rnd(0.85, 1.15))
      geo.computeVertexNormals()
      solidMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 }))
    }
    solidMesh.castShadow = true
    solidMesh.position.set(0, 8.8, 0)
    tube.add(solidMesh)
    solidMats = []
    solidMesh.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
      if (m && !solidMats.includes(m)) solidMats.push(m)
    })
    solidLabel = textSprite(solid.label, { color: '#c9d1cb', size: 0.62 })
    solidLabel.position.set(-1.7, lift + 8.9, 0.5)
    group.add(solidLabel)
  }

  // dropper
  const dropMeshes: THREE.Mesh[] = []
  let dropLabel: THREE.Sprite | null = null
  const richDropper = drops ? kitPart('dropper') : null
  if (drops && richDropper) {
    richDropper.position.set(0, lift + 8.4, 0)
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.1, 2.0, 12), liquidMat(drops.color))
    inner.position.set(0, lift + 9.5, 0)
    inner.renderOrder = 2
    group.add(richDropper, inner)
    dropLabel = textSprite(drops.label, { size: 0.62 })
    dropLabel.position.set(2.2, lift + 10.6, 0.4)
    group.add(dropLabel)
  } else if (drops) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshStandardMaterial({ color: 0xd9433a, roughness: 0.55 }))
    bulb.scale.set(1, 1.25, 1)
    bulb.position.set(0, lift + 11.3, 0)
    bulb.castShadow = true
    const pip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 2.4, 20, 1, true), glassMat())
    pip.position.set(0, lift + 9.6, 0)
    pip.renderOrder = 3
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.1, 2.2, 12), liquidMat(drops.color))
    inner.position.set(0, lift + 9.65, 0)
    inner.renderOrder = 2
    group.add(bulb, pip, inner)
    dropLabel = textSprite(drops.label, { size: 0.62 })
    dropLabel.position.set(2.2, lift + 10.6, 0.4)
    group.add(dropLabel)
  }
  const dropGeo = new THREE.SphereGeometry(0.11, 14, 10)
  const dropMat = drops ? liquidMat(drops.color) : null
  const dropState: { y: number; vy: number; m: THREE.Mesh }[] = []

  // indicator paper (canvas texture, redrawn as the colour front moves)
  let paperMesh: THREE.Mesh | null = null
  let paperCanvas: HTMLCanvasElement | null = null
  let paperTex: THREE.CanvasTexture | null = null
  let lastFront = -1
  let paperLabel: THREE.Sprite | null = null
  const PAPER_H = 3.4
  if (paper) {
    paperCanvas = document.createElement('canvas')
    paperCanvas.width = 32
    paperCanvas.height = 256
    paperTex = new THREE.CanvasTexture(paperCanvas)
    paperTex.colorSpace = THREE.SRGBColorSpace
    paperMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, PAPER_H), new THREE.MeshStandardMaterial({ map: paperTex, roughness: 1, side: THREE.DoubleSide }))
    paperMesh.position.set(0, lift + 7.6 + PAPER_H / 2 - 0.3, 0.25)
    paperMesh.castShadow = true
    group.add(paperMesh)
    paperLabel = textSprite(paper.label, { size: 0.62 })
    paperLabel.position.set(-2.4, lift + 8.6, 0.4)
    group.add(paperLabel)
  }
  const drawPaper = (front: number) => {
    if (!paperCanvas || !paperTex || !paper) return
    const g = paperCanvas.getContext('2d')!
    g.fillStyle = paper.from
    g.fillRect(0, 0, 32, 256)
    if (front > 0) {
      const fy = 256 - front * (256 / PAPER_H)
      const grad = g.createLinearGradient(0, fy - 14, 0, fy + 6)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(1, paper.to)
      g.fillStyle = grad
      g.fillRect(0, fy - 14, 32, 256)
      g.fillStyle = paper.to
      g.fillRect(0, fy + 6, 32, 256)
    }
    paperTex.needsUpdate = true
  }
  drawPaper(0)

  // heating lamp
  let lamp: THREE.Group | null = null
  if (scene.heat) {
    lamp = spiritLamp(0.42)
    group.add(lamp)
  }

  // splint + burst
  let splint: THREE.Group | null = null
  let burstRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial> | null = null
  let flash: THREE.PointLight | null = null
  let splintFlame: FlameSystem | null = null
  let ember: THREE.Mesh | null = null
  if (scene.splint || scene.glow) {
    splint = new THREE.Group()
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.4), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9 }))
    stick.position.z = 1.7
    stick.castShadow = true
    splint.add(stick)
    splint.visible = false
    group.add(splint)
    splintFlame = new FlameSystem(S, ctx.camera)
    burstRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffe68c, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }))
    burstRing.position.set(0, lift + 8.0, 0)
    burstRing.renderOrder = 11
    group.add(burstRing)
    flash = new THREE.PointLight(0xffe0a0, 0, 10, 2)
    flash.position.set(0, lift + 8.2, 0.5)
    group.add(flash)
    if (scene.glow) {
      // the glowing tip of a blown-out splint
      ember = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.5, 0.12), toneMapped: false }))
      splint.add(ember)
    }
  }

  // a precipitate: specks that form in the liquid, sink and pile up at the bottom
  const precip = scene.precipitate
    ? new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: scene.precipitate, roughness: 1 }), 220)
    : null
  const specks: { x: number; y: number; z: number; vy: number; r: number }[] = []
  let sediment: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial> | null = null
  let settled = 0
  if (precip) {
    precip.count = 0
    precip.frustumCulled = false
    precip.renderOrder = 2
    group.add(precip)
    sediment = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.62, 1, 32), new THREE.MeshStandardMaterial({ color: scene.precipitate, roughness: 1 }))
    sediment.scale.y = 0.001
    sediment.position.y = lift + 0.12
    group.add(sediment)
  }
  const sd = new THREE.Object3D()
  const spawnSpecks = (n: number, x: number, z: number) => {
    for (let i = 0; i < n && specks.length < 220; i++)
      specks.push({ x: x + rnd(-0.25, 0.25), y: lift + LEVEL - rnd(0.05, 0.6), z: z + rnd(-0.25, 0.25), vy: rnd(0.25, 0.55), r: rnd(0.035, 0.07) })
  }

  // a thermometer standing in the tube, with its reading beside it
  let column: THREE.Mesh | null = null
  let reading: THREE.Sprite | null = null
  let shownT = Number.NaN
  const TH_X = 0.42
  const tempY = (T: number) => 0.6 + clamp(T / 100) * 6.4
  if (scene.thermo) {
    const th = new THREE.Group()
    th.position.set(TH_X, lift + 0.35, -0.15)
    th.rotation.z = -0.05
    const glassRod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 9.4, 16), glassMat())
    glassRod.position.y = 4.7
    glassRod.renderOrder = 4
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd23b2b, roughness: 0.3 }))
    bulb.position.y = 0.12
    column = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 10), new THREE.MeshStandardMaterial({ color: 0xd23b2b, roughness: 0.3, emissive: 0x3a0806 }))
    th.add(glassRod, bulb, column)
    group.add(th)
    reading = textSprite('', { size: 0.66, color: '#ffb38f' })
    reading.position.set(2.5, lift + 7.2, 0.4)
    group.add(reading)
  }

  // a delivery tube into a second tube (limewater…)
  let liquid2M: THREE.MeshPhysicalMaterial | null = null
  const T2X = scene.heat ? 3.7 : -2.8
  const T2LIFT = scene.heat ? 0.55 : lift
  const T2LEVEL = 3.2
  if (pipe) {
    const rubber = new THREE.MeshStandardMaterial({ color: 0x3b2f2b, roughness: 0.85 })
    const bung = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.82, 0.75, 28), rubber)
    bung.position.set(0, lift + 7.75, 0)
    bung.castShadow = true
    group.add(bung)
    const t2 = new THREE.Group()
    t2.position.set(T2X, T2LIFT, 0)
    group.add(t2)
    const g2 = kitPart('tube')
    if (g2) t2.add(g2)
    else {
      const gm = new THREE.Mesh(tubeGeometry(), glassMat())
      gm.renderOrder = 3
      t2.add(gm)
    }
    liquid2M = liquidMat(pipe.color)
    const l2m = new THREE.Mesh(tubeLiquidGeometry(T2LEVEL), liquid2M)
    l2m.renderOrder = 2
    t2.add(l2m)
    if (scene.heat) {
      // the second tube stands in a small beaker on the bench
      const holder = kitPart('beaker')
      if (holder) {
        holder.scale.setScalar(0.55)
        holder.position.set(T2X, 0, 0)
        group.add(holder)
      }
    }
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, lift + 7.4, 0),
      new THREE.Vector3(0, lift + 9.3, 0),
      new THREE.Vector3(T2X * 0.5, Math.max(lift, T2LIFT) + 10.1, 0),
      new THREE.Vector3(T2X, T2LIFT + 9.2, 0),
      new THREE.Vector3(T2X, T2LIFT + 0.7, 0),
    ])
    const deliv = new THREE.Mesh(new THREE.TubeGeometry(path, 90, 0.1, 10), glassMat())
    deliv.renderOrder = 4
    group.add(deliv)
    const l2 = textSprite(pipe.label.split('\n')[0], { size: 0.62 })
    l2.position.set(T2X + (scene.heat ? 2.3 : -2.3), T2LIFT + 2.4, 0.4)
    group.add(l2)
    if (pipe.label.includes('\n')) {
      const l3 = textSprite(pipe.label.split('\n')[1], { size: 0.62 })
      l3.position.set(T2X + (scene.heat ? 2.3 : -2.3), T2LIFT + 1.7, 0.4)
      group.add(l3)
    }
  }

  let dropTimer = 0
  const tubeSurfaceY = lift + LEVEL

  const update: Rig['update'] = (dt, t, el, phase, poppedAge) => {
    const running = phase === 'running'
    const started = phase !== 'idle'
    const dissolveU = solid?.dissolves && started ? clamp((el - 0.7) / 3.1) : 0
    if (lq.after && started) {
      // colour drift: lerp between the two css colours
      const a = cssToColor(lq.color)
      const b = cssToColor(lq.after)
      const u = easeOut(clamp((el - 0.4) / 3.2))
      liquidM.color.copy(a.color).lerp(b.color, u)
      liquidM.opacity = liquidOpacity(lerp(a.alpha, b.alpha, u))
    } else setLiquidColor(liquidM, lq.color)
    liquid.scale.y = 1 + (running ? Math.sin(t * 2.5) * 0.004 : 0)

    // solid falls, lands, dissolves
    let sx = 0
    let sy = 8.8
    if (solidMesh) {
      const shape = solid!.shape
      // in a dry tube the solid is already there
      const fallU = dry ? 1 : started ? clamp(el / 0.7) : 0
      const rest = shape === 'powder' ? 0.0 : shape === 'ribbon' ? 0.95 : shape === 'nail' ? 1.38 : shape === 'wire' ? 1.12 : shape === 'granules' ? 0.2 : 0.42
      sy = lerp(8.8, rest, fallU * fallU)
      if (!dry && started && el > 0.7) sy += Math.sin((el - 0.7) * 11) * 0.12 * Math.exp(-(el - 0.7) * 3.5)
      // a coating grows, or the solid itself changes colour (heating)
      const to = solid!.coat ?? solid!.after
      if (to) {
        const u = started ? easeOut(clamp((el - 0.8) / 3.0)) : 0
        const from = new THREE.Color(solid!.color)
        const target = new THREE.Color(to)
        for (const m of solidMats) {
          m.color.copy(from).lerp(target, u)
          if (solid!.coat) {
            m.metalness = lerp(0.85, 0.35, u)
            m.roughness = lerp(0.35, 0.8, u)
          }
        }
      }
      solidMesh.position.y = sy
      if (solid!.shape === 'pellet' && started) solidMesh.rotation.y += dt * 0.8
      if (powder) {
        const d = new THREE.Object3D()
        const gone = Math.floor(dissolveU * 60)
        for (let k = 0; k < 60; k++) {
          const i = powderOrder[k]
          powder.getMatrixAt(i, d.matrix)
          d.matrix.decompose(d.position, d.quaternion, d.scale)
          d.scale.setScalar(k < gone ? 0.001 : 1 - dissolveU * 0.4)
          d.updateMatrix()
          powder.setMatrixAt(i, d.matrix)
        }
        powder.instanceMatrix.needsUpdate = true
      } else {
        const sc = Math.max(0.001, 1 - dissolveU)
        solidMesh.scale.setScalar(sc)
        solidMesh.visible = sc > 0.01
      }
      if (solidLabel) solidLabel.material.opacity = started ? 0.4 : 1
    }
    // bubbles
    if (scene.bubbles && started) {
      const rate = running ? (reduced ? 5 : 11) * (solid?.dissolves ? 1 - dissolveU * 0.7 : 1) : 1.1
      bubbles.acc += dt * rate
      while (bubbles.acc > 1) {
        bubbles.acc -= 1
        const a = rnd(0, 6.28)
        const rr = rnd(0, 0.5)
        bubbles.spawn(sx + Math.cos(a) * rr, lift + (solidMesh ? Math.min(sy, LEVEL - 0.3) : 0.6) + rnd(-0.1, 0.1), Math.sin(a) * rr, tubeSurfaceY)
      }
    }
    if (scene.heat && !dry && running && Math.random() < dt * 5) bubbles.spawn(rnd(-0.6, 0.6), lift + 0.4, rnd(-0.6, 0.6), tubeSurfaceY, 0.03, 0.07)
    bubbles.update(dt)
    ripples.update(dt)

    // drops
    if (drops && dropMat) {
      if (running) {
        dropTimer += dt
        if (dropTimer > 0.45) {
          dropTimer = 0
          const m = new THREE.Mesh(dropGeo, dropMat)
          m.renderOrder = 2
          group.add(m)
          dropMeshes.push(m)
          dropState.push({ y: lift + 8.3, vy: 1, m })
        }
      }
      for (const d of dropState) {
        d.vy += 22 * dt
        d.y -= d.vy * dt
        d.m.position.set(0, d.y, 0)
        d.m.scale.set(0.9, 1.2, 0.9)
        if (d.y <= tubeSurfaceY + 0.1) {
          ripples.add(0, tubeSurfaceY, 0)
          if (precip) spawnSpecks(reduced ? 8 : 16, 0, 0)
          group.remove(d.m)
          d.y = -999
        }
      }
      for (let i = dropState.length - 1; i >= 0; i--) if (dropState[i].y < 0) dropState.splice(i, 1)
    }

    // paper
    if (paper && paperMesh && paper.at === 'mouth') {
      // held just above the mouth: the gas colours it from the bottom up
      const inU = started ? easeOut(clamp(el / 0.8)) : 0
      paperMesh.position.set(lerp(3.2, 0, inU), lift + 8.0 + PAPER_H / 2, 0.25)
      const front = started ? clamp((el - 1.2) / 2.2) * PAPER_H : 0
      if (Math.abs(front - lastFront) > 0.01) {
        lastFront = front
        drawPaper(front)
      }
    } else if (paper && paperMesh) {
      const dip = started ? easeOut(clamp(el / 0.8)) : 0
      const liftU = phase === 'done' ? easeOut(clamp((el - RUN_S) / 0.8)) : 0
      const baseY = lift + 7.6 + PAPER_H / 2 - 0.3
      paperMesh.position.y = baseY - lerp(0, 5.0, dip) + lerp(0, 2.2, liftU)
      const bottom = paperMesh.position.y - PAPER_H / 2
      const immersed = Math.max(0, tubeSurfaceY - bottom)
      const front = started ? clamp((el - 0.9) / 2.4) * (immersed + 0.5) : 0
      if (Math.abs(front - lastFront) > 0.01) {
        lastFront = front
        drawPaper(front)
      }
    }

    // flames
    const wickY = lamp ? (lamp.userData.wickTop as number) : 0
    flame.update(dt, t, 0, wickY, 0, 1.7, !!scene.heat && running, 0.35, reduced)

    // precipitate
    if (precip && sediment) {
      if (running) {
        if (drops) {
          /* specks are spawned where each drop lands (below) */
        } else if (Math.random() < dt * (reduced ? 18 : 40)) spawnSpecks(1, rnd(-0.5, 0.5), rnd(-0.5, 0.5))
      }
      const floor = lift + 0.18 + sediment.scale.y
      let n = 0
      for (const p of specks) {
        p.y -= p.vy * dt
        p.x += Math.sin(t * 2 + p.z * 7) * dt * 0.05
        if (p.y <= floor) {
          p.r = -1
          settled += 1
          continue
        }
        sd.position.set(p.x, p.y, p.z)
        sd.scale.setScalar(p.r)
        sd.rotation.set(p.x * 9, p.z * 7, 0)
        sd.updateMatrix()
        precip.setMatrixAt(n++, sd.matrix)
      }
      for (let i = specks.length - 1; i >= 0; i--) if (specks[i].r < 0) specks.splice(i, 1)
      precip.count = n
      precip.instanceMatrix.needsUpdate = true
      const h = Math.min(0.7, settled * 0.0045)
      sediment.scale.y = Math.max(0.001, h)
      sediment.position.y = lift + 0.12 + h / 2
      if (phase === 'idle') {
        settled = 0
        specks.length = 0
      }
    }

    // thermometer
    if (column && reading && scene.thermo) {
      const [T0, T1] = scene.thermo
      const T = started ? lerp(T0, T1, easeOut(clamp((el - 0.5) / 3.0))) : T0
      const h = tempY(T)
      column.scale.y = h
      column.position.y = 0.12 + h / 2
      const r = Math.round(T)
      if (r !== shownT) {
        shownT = r
        setSpriteText(reading, `${r} °C`, '#ffb38f', 0.66)
      }
    }

    // gas through the delivery tube into the second tube
    if (pipe && liquid2M) {
      if (pipe.after && started) {
        const a = cssToColor(pipe.color)
        const b = cssToColor(pipe.after)
        const u = easeOut(clamp((el - 1.4) / 2.4))
        liquid2M.color.copy(a.color).lerp(b.color, u)
        liquid2M.opacity = liquidOpacity(lerp(a.alpha, b.alpha, u))
      } else setLiquidColor(liquid2M, pipe.color)
      if (running && el > 1.0 && Math.random() < dt * (reduced ? 6 : 12)) bubbles.spawn(T2X + rnd(-0.08, 0.08), T2LIFT + 0.75, rnd(-0.08, 0.08), T2LIFT + T2LEVEL, 0.05, 0.12)
    }

    // glowing splint: the ember bursts into flame in oxygen
    if (ember && splint && splintFlame) {
      ember.position.set(0, 0, 0)
      if (poppedAge !== null) {
        splint.visible = true
        const inU = easeOut(clamp(poppedAge / 0.5))
        splint.position.set(0.3 + (1 - inU) * 4, lift + 8.3 + (1 - inU) * 1.6, 0.5)
        splint.lookAt(splint.position.x + 1, splint.position.y + 0.55, splint.position.z + 0.3)
        const lit = poppedAge > 0.55
        ember.visible = !lit
        splintFlame.update(dt, t, splint.position.x, splint.position.y + 0.05, splint.position.z, lit ? 1.4 : 0.1, lit, 0.4, reduced)
        if (flash) flash.intensity = lit ? Math.max(0, 1.2 - (poppedAge - 0.55)) * 30 : 0
      } else {
        splint.visible = false
        splintFlame.update(dt, t, 0, -5, 0, 0.7, false)
        if (flash) flash.intensity = 0
      }
    }

    // splint test
    if (!ember && splint && splintFlame && burstRing && flash) {
      if (poppedAge !== null) {
        splint.visible = true
        const inU = easeOut(clamp(poppedAge / 0.35))
        splint.position.set(0.3 + (1 - inU) * 4, lift + 8.0 + (1 - inU) * 1.6, 0.5)
        splint.lookAt(splint.position.x + 1, splint.position.y + 0.55, splint.position.z + 0.3)
        splintFlame.update(dt, t, splint.position.x, splint.position.y + 0.05, splint.position.z, 0.8, true, 0.35, reduced)
        const age = poppedAge - 0.3
        if (age > 0 && age < 0.7) {
          const u = age / 0.7
          burstRing.scale.setScalar(0.3 + u * 2.6)
          burstRing.material.opacity = 1 - u
          burstRing.quaternion.copy(ctx.camera.quaternion)
          flash.intensity = (1 - u) * 60
        } else {
          burstRing.material.opacity = 0
          flash.intensity = 0
        }
      } else {
        splint.visible = false
        splintFlame.update(dt, t, 0, -5, 0, 0.7, false)
        burstRing.material.opacity = 0
        flash.intensity = 0
      }
    }
  }

  // auto camera: in on the action, a beat on the result, then the whole tube again
  const focus: Rig['focus'] = (el, phase, poppedAge) => {
    if (poppedAge !== null) return poppedAge < 2.4 ? shot(0.4, lift + 8.0, 0, 3.0) : null
    return runShots(el, phase, (e) => {
      if (pipe && e > 1.6) return shot(T2X, T2LIFT + 2.2, 0, 3.2)
      if (scene.thermo && e > 1.4) return shot(0.9, lift + 4.2, 0, 4.4)
      if (paper?.at === 'mouth') return scene.heat && e < 1.5 ? shot(-0.3, lift + 1.5, 0, 3.4) : shot(0, lift + 8.6, 0, 3.2)
      if (scene.heat) return shot(-0.3, lift + 1.5, 0, 3.4)
      if (paper) return shot(0, lift + LEVEL + 0.7, 0, 3.0)
      if (solid) return e < 0.45 ? null : shot(0, lift + 1.7, 0, 2.9)
      if (drops) return e < 1.6 ? shot(0, lift + LEVEL + 1.1, 0, 3.0) : scene.precipitate ? shot(0, lift + 1.3, 0, 3.0) : shot(0, lift + 2.4, 0, 3.1)
      return shot(0, lift + 2.0, 0, 3.0)
    })
  }

  return {
    group,
    flame,
    bubbles,
    ripples,
    reduced,
    focus,
    camTarget: new THREE.Vector3(pipe ? T2X / 2 : 0, lift + (paper || drops || pipe ? 5.4 : 4.6), 0),
    radius: (lift ? 7.4 : paper || drops ? 6.6 : 5.9) + (pipe ? 1.7 : 0),
    update,
  }
}

export function buildBurn(ctx: ThreeCtx, scene: Extract<Scene, { kind: 'burn' }>, reduced: boolean): Rig {
  const { scene: S } = ctx
  const group = new THREE.Group()
  S.add(group)
  const flame = new FlameSystem(S, ctx.camera)
  const bubbles = new Bubbles(S, 4)
  const ripples = new Ripples(S)
  let flameY = 0
  let width = 0.35
  let size = 2.4
  let splint: THREE.Group | null = null
  let splintFlame: FlameSystem | null = null
  if (scene.vessel === 'burner') {
    const burner = gasBurner()
    group.add(burner)
    flameY = burner.userData.top as number
    width = 0.3
    size = 2.6
    const lbl = textSprite(scene.fuel, { size: 0.62 })
    lbl.position.set(2.4, 1.6, 0.6)
    group.add(lbl)
  } else if (scene.vessel === 'lamp') {
    const lamp = spiritLamp(1)
    group.add(lamp)
    flameY = lamp.userData.wickTop as number
    const lbl = textSprite(scene.fuel, { size: 0.62 })
    lbl.position.set(0, 0.6, 2.3)
    group.add(lbl)
  } else {
    const richDish = kitPart('dish')
    const dish = richDish ?? new THREE.Mesh(
      lathe([
        [0, 0.6],
        [1.3, 0.6],
        [2.9, 1.7],
        [3.1, 1.95],
        [3.2, 2.05],
        [3.0, 2.05],
        [2.75, 1.78],
        [1.2, 0.82],
        [0, 0.82],
      ]),
      new THREE.MeshPhysicalMaterial({ color: 0xf6f3ec, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }),
    )
    dish.castShadow = true
    dish.receiveShadow = true
    const foot = richDish ? new THREE.Group() : new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.6, 48), new THREE.MeshPhysicalMaterial({ color: 0xe9e4d8, roughness: 0.3, clearcoat: 0.8 }))
    foot.position.y = 0.3
    foot.castShadow = true
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.5, 64), liquidMat('rgba(127, 200, 232, 0.5)'))
    pool.rotation.x = -Math.PI / 2
    pool.position.y = 1.08
    pool.renderOrder = 2
    group.add(dish, foot, pool)
    const lbl = textSprite(scene.fuel, { color: '#5a6a62', size: 0.6 })
    lbl.position.set(0, 1.5, 2.2)
    group.add(lbl)
    flameY = 1.5
    width = 1.3
    size = 3.0
    // splint waiting before it is lit
    splint = new THREE.Group()
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.2), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.9 }))
    stick.position.z = 2.1
    stick.castShadow = true
    splint.add(stick)
    group.add(splint)
    splintFlame = new FlameSystem(S, ctx.camera)
  }
  // product labels rising from the flame
  const labels = [...scene.products, ...scene.products, scene.products[scene.products.length - 1]].map((s, i) => {
    const sp = textSprite(s, { size: 0.55 })
    sp.position.set(-1.4 + i * 0.7, flameY + 3, 0.5)
    sp.visible = false
    group.add(sp)
    return sp
  })

  flame.sooty = !!scene.sooty
  // soot specks drifting up from a yellow flame
  const soot = scene.sooty ? new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshStandardMaterial({ color: 0x1d1f1e, roughness: 1 }), 40) : null
  const specks: { x: number; y: number; z: number; life: number }[] = []
  if (soot) {
    soot.count = 0
    group.add(soot)
  }
  const sd = new THREE.Object3D()

  const update: Rig['update'] = (dt, t, el, phase) => {
    const lit = phase !== 'idle'
    flame.update(dt, t, 0, flameY, 0, size, lit, width, reduced)
    if (soot) {
      if (lit && specks.length < 40 && Math.random() < dt * (reduced ? 6 : 14)) specks.push({ x: rnd(-0.3, 0.3), y: flameY + size * 0.9, z: rnd(-0.3, 0.3), life: 0 })
      let n = 0
      for (const p of specks) {
        p.life += dt
        p.y += dt * 1.6
        p.x += Math.sin(t * 3 + p.z * 9) * dt * 0.4
        sd.position.set(p.x, p.y, p.z)
        sd.scale.setScalar(1 + p.life)
        sd.updateMatrix()
        soot.setMatrixAt(n++, sd.matrix)
      }
      for (let i = specks.length - 1; i >= 0; i--) if (specks[i].life > 2.2) specks.splice(i, 1)
      soot.count = n
      soot.instanceMatrix.needsUpdate = true
    }
    if (splint && splintFlame) {
      splint.visible = !lit
      if (!lit) {
        const nx = Math.sin(t * 2.2) * 0.15
        splint.position.set(1.3 + nx, 2.0, 1.1)
        splint.lookAt(splint.position.x + 1, splint.position.y + 0.7, splint.position.z + 0.5)
        splintFlame.update(dt, t, splint.position.x, splint.position.y + 0.05, splint.position.z, 0.8, true, 0.35, reduced)
      } else splintFlame.update(dt, t, 0, -5, 0, 0.7, false)
    }
    labels.forEach((sp, i) => {
      sp.visible = lit
      if (!lit) return
      const u = ((el + i * 0.6) % 3) / 3
      sp.material.opacity = u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8
      sp.position.y = flameY + 2.2 + u * 4.2
    })
  }
  const flameShot = shot(0, flameY + size * 0.55, 0, scene.vessel === 'dish' ? 3.3 : 3.0)
  return {
    group,
    flame,
    bubbles,
    ripples,
    reduced,
    focus: (el, phase) => runShots(el, phase, () => flameShot, flameShot, 2.2),
    camTarget: new THREE.Vector3(0, scene.vessel === 'dish' ? 2.6 : 3.8, 0),
    radius: scene.vessel === 'dish' ? 4.8 : scene.vessel === 'burner' ? 5.6 : 5.4,
    update,
  }
}

export function buildFerment(ctx: ThreeCtx, scene: Extract<Scene, { kind: 'ferment' }>, reduced: boolean): Rig {
  const { scene: S } = ctx
  const group = new THREE.Group()
  S.add(group)
  const LEVEL = 2.1
  const glass = kitPart('flask') ?? new THREE.Mesh(flaskGeometry(), glassMat())
  glass.renderOrder = 3
  glass.castShadow = true
  const liquidM = liquidMat('rgba(127, 200, 232, 0.35)')
  const liquid = new THREE.Mesh(flaskLiquidGeometry(LEVEL), liquidM)
  liquid.renderOrder = 2
  liquid.castShadow = true
  group.add(glass, liquid)
  const lbl = textSprite(scene.sugar, { size: 0.62 })
  lbl.position.set(3.4, 1.8, 0.6)
  group.add(lbl)

  const flame = new FlameSystem(S, ctx.camera)
  const bubbles = new Bubbles(S, 160)
  const ripples = new Ripples(S)

  // yeast grains
  const yeast = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe9d8a6, roughness: 0.9 }), 30)
  yeast.count = 0
  yeast.renderOrder = 1
  group.add(yeast)
  const grains = Array.from({ length: 30 }, () => ({ x: rnd(-1.4, 1.4), y: rnd(0.3, LEVEL - 0.2), z: rnd(-1.4, 1.4), vx: 0, vy: 0, vz: 0 }))
  // foam
  const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, roughness: 0.1, clearcoat: 1 }), 60)
  foam.count = 0
  foam.renderOrder = 2
  group.add(foam)
  const foamPts: { x: number; z: number; r: number }[] = []
  const rAt = (y: number) => lerp(2.35, 0.52, (y - 0.3) / (4.05 - 0.3))

  // balloon
  const balloonG = new THREE.Group()
  balloonG.position.set(0, 6.5, 0)
  const balloon = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xff8f7a, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.15, transparent: true, opacity: 0.94, sheen: 0.4, sheenColor: new THREE.Color(0xffd0c4) }))
  balloon.castShadow = true
  balloonG.add(balloon)
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 10, 32), new THREE.MeshStandardMaterial({ color: 0xff8f7a, roughness: 0.6 }))
  tie.rotation.x = Math.PI / 2
  tie.position.y = 6.42
  const gasLbl = textSprite(scene.gas, { color: '#22392f', size: 0.7 })
  gasLbl.material.opacity = 0
  gasLbl.material.depthTest = false
  gasLbl.renderOrder = 12
  group.add(balloonG, tie, gasLbl)

  const d = new THREE.Object3D()
  const update: Rig['update'] = (dt, t, el, phase) => {
    const running = phase === 'running'
    const started = phase !== 'idle'
    const a = cssToColor('rgba(127, 200, 232, 0.35)')
    const b = cssToColor('rgba(233, 216, 166, 0.45)')
    const u = clamp(el / 2)
    liquidM.color.copy(a.color).lerp(b.color, u)
    liquidM.opacity = clamp(lerp(a.alpha, b.alpha, u) + 0.18, 0.4, 0.9)
    liquid.scale.y = 1 + (running ? Math.sin(t * 3) * 0.004 : 0)

    if (started) {
      grains.forEach((g, i) => {
        g.vx += rnd(-1, 1) * 1.2 * dt
        g.vy += rnd(-1, 1) * 1.2 * dt + (running ? -0.15 * dt : 0)
        g.vz += rnd(-1, 1) * 1.2 * dt
        g.vx *= 0.96
        g.vy *= 0.96
        g.vz *= 0.96
        g.x += g.vx * dt
        g.y = clamp(g.y + g.vy * dt, 0.25, LEVEL - 0.15)
        g.z += g.vz * dt
        const lim = rAt(g.y) - 0.15
        const rr = Math.hypot(g.x, g.z)
        if (rr > lim) {
          g.x *= lim / rr
          g.z *= lim / rr
        }
        d.position.set(g.x, g.y, g.z)
        d.scale.setScalar(1)
        d.updateMatrix()
        yeast.setMatrixAt(i, d.matrix)
      })
      yeast.count = 30
      yeast.instanceMatrix.needsUpdate = true
      bubbles.acc += dt * (running ? (reduced ? 5 : 12) : 1.4)
      while (bubbles.acc > 1) {
        bubbles.acc -= 1
        const ang = rnd(0, 6.28)
        const rr = Math.sqrt(Math.random()) * 2.0
        bubbles.spawn(Math.cos(ang) * rr, 0.3, Math.sin(ang) * rr, LEVEL)
      }
      if (running && foamPts.length < 60 && Math.random() < dt * 9) {
        const ang = rnd(0, 6.28)
        const rr = Math.sqrt(Math.random()) * (rAt(LEVEL) - 0.15)
        foamPts.push({ x: Math.cos(ang) * rr, z: Math.sin(ang) * rr, r: rnd(0.6, 1.3) })
      }
      foamPts.forEach((f, i) => {
        d.position.set(f.x, LEVEL + 0.03 + Math.sin(t * 2 + f.x) * 0.01, f.z)
        d.scale.setScalar(f.r)
        d.updateMatrix()
        foam.setMatrixAt(i, d.matrix)
      })
      foam.count = foamPts.length
      foam.instanceMatrix.needsUpdate = true
    }
    bubbles.update(dt)
    ripples.update(dt)

    const k = started ? 0.22 + 0.78 * easeOut(clamp(el / RUN_S)) : 0.22
    const sx = 1.55 * k
    const sy = 1.9 * k
    balloon.scale.set(sx, sy, sx)
    balloon.position.y = sy * 0.92
    balloonG.rotation.z = phase === 'done' ? Math.sin(t * 1.6) * 0.04 : 0
    gasLbl.position.set(0, 6.5 + sy * 0.95, 0)
    gasLbl.material.opacity = clamp((k - 0.7) / 0.3)
    flame.update(dt, t, 0, -5, 0, 1, false)
  }
  const focus: Rig['focus'] = (el, phase) => runShots(el, phase, (e) => (e < 2.0 ? shot(0, 1.7, 0, 3.0) : shot(0, 6.9, 0, 3.4)), shot(0, 6.9, 0, 3.4))
  return {
    group,
    flame,
    bubbles,
    ripples,
    reduced,
    focus,
    camTarget: new THREE.Vector3(0, 4.6, 0),
    radius: 6.4,
    update,
  }
}


/* ---------- units joining into a chain / a chain breaking into units ---------- */
export function buildChain(ctx: ThreeCtx, scene: Extract<Scene, { kind: 'chain' }>, reduced: boolean): Rig {
  const { scene: S } = ctx
  const group = new THREE.Group()
  S.add(group)
  const N = 8
  const GAP = scene.shape === 'pair' ? 1.55 : 1.4
  const Y = 3.4
  const col = new THREE.Color(scene.color)
  const unitMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 })
  const bondMat = new THREE.MeshStandardMaterial({ color: 0xc9d0cc, roughness: 0.35, transparent: true })
  const ballGeo = new THREE.SphereGeometry(scene.shape === 'pair' ? 0.36 : 0.5, 28, 18)
  const ringGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.32, 6)
  const stick = new THREE.CylinderGeometry(0.07, 0.07, 1, 12)

  interface Unit {
    g: THREE.Group
    free: THREE.Vector3
    chain: THREE.Vector3
    spin: number
    second?: THREE.Mesh
  }
  const units: Unit[] = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group()
    if (scene.shape === 'pair') {
      const a = new THREE.Mesh(ballGeo, unitMat)
      const b = new THREE.Mesh(ballGeo, unitMat)
      a.position.x = -0.36
      b.position.x = 0.36
      const b1 = new THREE.Mesh(stick, bondMat)
      b1.scale.set(1, 0.72, 1)
      b1.rotation.z = Math.PI / 2
      b1.position.y = 0.1
      const b2 = new THREE.Mesh(stick, bondMat.clone())
      b2.scale.set(1, 0.72, 1)
      b2.rotation.z = Math.PI / 2
      b2.position.y = -0.1
      a.castShadow = b.castShadow = true
      g.add(a, b, b1, b2)
      group.add(g)
      return { g, free: new THREE.Vector3(), chain: new THREE.Vector3(), spin: rnd(-1, 1), second: b2 }
    }
    const m = new THREE.Mesh(scene.shape === 'ring' ? ringGeo : ballGeo, unitMat)
    if (scene.shape === 'ring') m.rotation.x = Math.PI / 2
    m.castShadow = true
    g.add(m)
    group.add(g)
    return { g, free: new THREE.Vector3(), chain: new THREE.Vector3(), spin: rnd(-1, 1) * (i % 2 ? 1 : -1) }
  })
  units.forEach((u, i) => {
    const row = i % 2
    u.free.set(-4.6 + (i * 9.2) / (N - 1) + rnd(-0.4, 0.4), Y + (row ? 1.5 : -1.2) + rnd(-0.5, 0.5), rnd(-1.2, 1.2))
    u.chain.set((i - (N - 1) / 2) * GAP, Y + (i % 2 ? 0.28 : -0.28), 0)
  })
  // links between neighbours in the chain
  const links = Array.from({ length: N - 1 }, () => {
    const m = new THREE.Mesh(stick, bondMat.clone())
    group.add(m)
    return m
  })
  // small molecules given off (join) or taken in (split), e.g. H2O
  const sides = scene.side
    ? Array.from({ length: N - 1 }, () => {
        const sp = textSprite(scene.side!, { size: 0.42, color: '#bfe3ff' })
        sp.visible = false
        group.add(sp)
        return sp
      })
    : []
  const before = scene.mode === 'join' ? scene.unit : scene.chain
  const after = scene.mode === 'join' ? scene.chain : scene.unit
  const label = textSprite(before, { size: 0.7 })
  label.position.set(0, Y + 3.3, 0)
  group.add(label)
  const afterLabel = textSprite(after, { size: 0.82, color: '#f6e27a' })
  afterLabel.position.set(0, Y + 3.3, 0)
  afterLabel.material.opacity = 0
  group.add(afterLabel)

  const flame = new FlameSystem(S, ctx.camera)
  const bubbles = new Bubbles(S, 2)
  const ripples = new Ripples(S)
  const tmp = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)

  const update: Rig['update'] = (dt, t, el, phase) => {
    // u = 0: separate units, u = 1: one chain
    const k = phase === 'idle' ? 0 : phase === 'done' ? 1 : clamp(el / RUN_S)
    const p = reduced ? (k < 1 ? 0 : 1) : k
    const joined = scene.mode === 'join' ? p : 1 - p
    const move = joined < 0.75 ? 0.5 - 0.5 * Math.cos((joined / 0.75) * Math.PI) : 1
    units.forEach((u, i) => {
      const bob = (1 - move) * Math.sin(t * 1.3 + i) * 0.18
      u.g.position.lerpVectors(u.free, u.chain, move)
      u.g.position.y += bob
      u.g.rotation.z = (1 - move) * (u.spin * 0.9 + Math.sin(t * 0.7 + i) * 0.3)
      u.g.rotation.y = (1 - move) * Math.sin(t * 0.5 + i * 2) * 0.6
      if (u.second) (u.second.material as THREE.MeshStandardMaterial).opacity = 1 - clamp((joined - 0.75) / 0.25)
    })
    const linkOn = clamp((joined - 0.72) / 0.2)
    links.forEach((m, i) => {
      const a = units[i].g.position
      const b = units[i + 1].g.position
      const reach = scene.shape === 'pair' ? 0.36 : 0.45
      tmp.subVectors(b, a)
      const len = Math.max(0.01, tmp.length() - reach * 2)
      m.position.copy(a).addScaledVector(tmp, 0.5)
      m.quaternion.setFromUnitVectors(up, tmp.clone().normalize())
      m.scale.set(1, len * linkOn, 1)
      ;(m.material as THREE.MeshStandardMaterial).opacity = linkOn
      m.visible = linkOn > 0.01
    })
    // the side molecules float away as each link forms (or arrive before it breaks)
    sides.forEach((sp, i) => {
      const at = units[i].g.position.clone().lerp(units[i + 1].g.position, 0.5)
      const v = scene.mode === 'join' ? clamp((p - 0.72) / 0.28) : clamp(p / 0.35)
      sp.visible = phase !== 'idle' && v > 0 && v < 1
      const rise = scene.mode === 'join' ? v : 1 - v
      sp.position.set(at.x, at.y - 0.9 - rise * 2.2, 0.6)
      sp.material.opacity = scene.mode === 'join' ? 1 - v : Math.min(1, v * 3)
    })
    const swap = clamp((p - 0.8) / 0.2)
    label.material.opacity = 1 - swap
    afterLabel.material.opacity = swap
    flame.update(dt, t, 0, -5, 0, 1, false)
    bubbles.update(dt)
    ripples.update(dt)
  }
  return {
    group,
    flame,
    bubbles,
    ripples,
    reduced,
    focus: (el, phase) => runShots(el, phase, () => shot(0, Y + 0.6, 0, 5.4)),
    camTarget: new THREE.Vector3(0, Y + 0.6, 0),
    radius: 6.6,
    update,
  }
}

/* ====================================================================
   Component
   ==================================================================== */
