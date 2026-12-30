import { useEffect, useState } from 'react'
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

/*
 * The auto camera: at each moment of an experiment the scene names a "shot" (a point to look at and how
 * much must fit around it) and the camera glides there — in on the drop, the flame, the colour change —
 * then back out to the whole apparatus. The teacher can switch it off (remembered on the device); dragging
 * the view takes over until the next step of the experiment.
 */

export interface Shot {
  target: THREE.Vector3
  /** Radius of what must stay in view around the target. */
  radius: number
  /**
   * Half the width and half the height of what must stay in view, for wide, low set-ups (a row of samples,
   * a circuit) that a sphere would frame with too much empty space above and below. Replaces `radius`.
   */
  halfW?: number
  halfH?: number
}

const KEY = 'element-roulette:auto-cam'
const EVENT = 'auto-cam-change'

export function autoCamOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setAutoCam(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT))
}

/** The switch's state, shared by every canvas on the page. */
export function useAutoCam(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(autoCamOn)
  useEffect(() => {
    const sync = () => setOn(autoCamOn())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return [on, setAutoCam]
}

/**
 * Eases the orbit target and the camera distance towards the current shot. The viewing direction stays
 * the teacher's (orbit freely); only where the camera looks and how close it is are directed.
 */
export class CamDirector {
  private target = new THREE.Vector3()
  private radius: number
  private held = false
  private camera: THREE.PerspectiveCamera
  private controls: OrbitControls
  private base: Shot
  private onStart = () => (this.held = true)

  constructor(camera: THREE.PerspectiveCamera, controls: OrbitControls, base: Shot) {
    this.camera = camera
    this.controls = controls
    this.base = { ...base, target: base.target.clone() }
    this.target.copy(base.target)
    this.radius = this.sphereOf(base)
    controls.addEventListener('start', this.onStart)
  }

  /** The whole-apparatus framing (changes when a scene rebuilds its layout). */
  setBase(base: Shot) {
    this.base = { ...base, target: base.target.clone() }
  }

  /** A new step of the experiment: the camera may direct again even if the teacher dragged it. */
  release() {
    this.held = false
  }

  private fovs() {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect)
    return { v: Math.tan(vFov / 2), h: Math.tan(hFov / 2) }
  }

  /** The sphere radius that frames a shot like its half-width/half-height box would, in the current canvas. */
  private sphereOf(s: Shot) {
    if (s.halfW === undefined || s.halfH === undefined) return s.radius
    const f = this.fovs()
    return Math.max(s.halfH / f.v, s.halfW / f.h) * Math.min(f.v, f.h)
  }

  /** Distance that fits `radius` in the current canvas. */
  fitDistance(radius: number) {
    const f = this.fovs()
    return (radius / Math.min(f.v, f.h)) * 1.02
  }

  /**
   * Call every frame before controls.update(). `shot` null = the whole apparatus. With the switch off the
   * camera eases back to the whole apparatus; after the teacher drags the view it stays put until the next step.
   */
  update(dt: number, shot: Shot | null, enabled: boolean, instant = false) {
    const want = enabled && shot ? shot : this.base
    if (instant || !this.held || !enabled) {
      // slower going in than coming back out reads as a deliberate camera move
      const speed = want === this.base ? 1.8 : 2.4
      const k = instant ? 1 : 1 - Math.exp(-dt * speed)
      this.target.lerp(want.target, k)
      this.radius += (this.sphereOf(want) - this.radius) * k
    }
    const dir = this.camera.position.clone().sub(this.controls.target)
    if (dir.lengthSq() < 1e-6) dir.set(0, 0.2, 1)
    dir.normalize()
    this.controls.target.copy(this.target)
    this.camera.position.copy(this.target).addScaledVector(dir, this.fitDistance(this.radius))
  }

  dispose() {
    this.controls.removeEventListener('start', this.onStart)
  }
}
