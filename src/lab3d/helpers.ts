import * as THREE from 'three'
import { textSprite } from '../components/organic/three/common'

/** A 3-D force/vector arrow (shaft + head) that can be re-aimed every frame. */
export class Arrow3D {
  group = new THREE.Group()
  private shaft: THREE.Mesh
  private head: THREE.Mesh
  label: THREE.Sprite | null = null
  private radius: number
  constructor(color: number, radius = 0.25) {
    this.radius = radius
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4 })
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 16), mat)
    this.head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.6, radius * 6, 20), mat)
    this.shaft.castShadow = this.head.castShadow = true
    this.group.add(this.shaft, this.head)
  }
  /** From a point, along a direction, with a length (world units). */
  set(from: THREE.Vector3, dir: THREE.Vector3, length: number) {
    const d = dir.clone().normalize()
    const headLen = Math.min(this.radius * 6, length * 0.5)
    const shaftLen = Math.max(0.001, length - headLen)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)
    this.shaft.quaternion.copy(q)
    this.head.quaternion.copy(q)
    this.shaft.scale.set(1, shaftLen, 1)
    this.shaft.position.copy(from).addScaledVector(d, shaftLen / 2)
    this.head.scale.setScalar(headLen / (this.radius * 6))
    this.head.position.copy(from).addScaledVector(d, shaftLen + headLen / 2)
    if (this.label) this.label.position.copy(from).addScaledVector(d, length + 1.2)
  }
  setLabel(text: string, color: string, size: number) {
    if (this.label) this.group.remove(this.label)
    this.label = textSprite(text, { color, size })
    this.group.add(this.label)
  }
}

/** Expanding rings on a liquid surface. */
export class Ripples3D {
  private live: { m: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>; t: number; max: number }[] = []
  private geo = new THREE.RingGeometry(0.85, 1, 48)
  private parent: THREE.Object3D
  constructor(parent: THREE.Object3D) {
    this.parent = parent
  }
  add(x: number, y: number, z: number, max = 6) {
    const m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }))
    m.rotation.x = -Math.PI / 2
    m.position.set(x, y + 0.02, z)
    m.renderOrder = 5
    this.parent.add(m)
    this.live.push({ m, t: 0, max })
  }
  update(dt: number) {
    for (const r of this.live) {
      r.t += dt
      const u = r.t / 0.9
      r.m.scale.setScalar(0.4 + u * r.max)
      r.m.material.opacity = 0.55 * (1 - u)
    }
    for (let i = this.live.length - 1; i >= 0; i--)
      if (this.live[i].t > 0.9) {
        this.parent.remove(this.live[i].m)
        this.live[i].m.material.dispose()
        this.live.splice(i, 1)
      }
  }
}

/** Rising bubbles inside a box-shaped region (tanks). */
export class Bubbles3D {
  mesh: THREE.InstancedMesh
  private items: { p: THREE.Vector3; r: number; v: number; top: number }[] = []
  private d = new THREE.Object3D()
  constructor(parent: THREE.Object3D, max = 80) {
    this.mesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 12, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, envMapIntensity: 2, depthWrite: false }),
      max,
    )
    this.mesh.count = 0
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 4
    parent.add(this.mesh)
  }
  spawn(p: THREE.Vector3, top: number, r = 0.25) {
    if (this.items.length >= this.mesh.instanceMatrix.count) return
    this.items.push({ p: p.clone(), r, v: 2, top })
  }
  update(dt: number) {
    for (const b of this.items) {
      b.v = Math.min(14, b.v + dt * 20)
      b.p.y += b.v * dt
      b.p.x += Math.sin(b.p.y * 3) * 0.02
    }
    this.items = this.items.filter((b) => b.p.y < b.top)
    this.items.forEach((b, i) => {
      this.d.position.copy(b.p)
      this.d.scale.setScalar(b.r)
      this.d.updateMatrix()
      this.mesh.setMatrixAt(i, this.d.matrix)
    })
    this.mesh.count = this.items.length
    this.mesh.instanceMatrix.needsUpdate = true
  }
}
