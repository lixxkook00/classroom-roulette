// Loads the Blender-made lab assets once: the equipment kits (GLB, meshopt-compressed) and the lab-room
// panorama (a blurred JPEG for the backdrop, a small HDR for reflections). Everything is cached per page.
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const BASE = `${import.meta.env.BASE_URL}lab3d/`

export interface Kit {
  /** Equipment by name (top-level nodes of the GLB): clone before use. */
  parts: Map<string, THREE.Object3D>
}

export interface LabAssets {
  kit: Kit
  /** Lab-room panorama for the backdrop (sRGB, equirectangular). */
  backdrop: THREE.Texture
  /** The same room in HDR, for reflections and image-based light. */
  hdr: THREE.DataTexture
}

const cache = new Map<string, Promise<unknown>>()
function once<T>(key: string, make: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Promise<T> | undefined
  if (!p) {
    p = make()
    // a failed download may succeed later (network back): don't cache the failure
    p.catch(() => cache.delete(key))
    cache.set(key, p)
  }
  return p
}

export function loadKit(file: string): Promise<Kit> {
  return once(`kit:${file}`, async () => {
    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    const gltf = await loader.loadAsync(BASE + file)
    const parts = new Map<string, THREE.Object3D>()
    for (const node of gltf.scene.children) {
      node.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        const mat = m.material as THREE.MeshStandardMaterial
        m.castShadow = !GLASSY.has(mat.name)
        m.receiveShadow = true
        if (mat.name.startsWith('print') || mat.name.startsWith('label')) {
          // printed scales and paper labels: alpha-tested so they sort cleanly against the glass
          mat.transparent = mat.name.startsWith('print')
          mat.depthWrite = false
          mat.alphaTest = mat.name.startsWith('print') ? 0.05 : 0
          m.renderOrder = 4
          m.castShadow = false
        }
      })
      parts.set(node.name, node)
    }
    return { parts }
  })
}

/** A texture from the lab folder (planet maps etc.), cached. */
export function loadLabTexture(file: string, srgb = true): Promise<THREE.Texture> {
  return once(`tex:${file}`, async () => {
    const t = await new THREE.TextureLoader().loadAsync(BASE + file)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  })
}

/** Materials replaced at run time by the quality-dependent glass (see stage.ts). */
export const GLASSY = new Set(['glass', 'amber', 'liquid'])

function loadBackdrop(): Promise<THREE.Texture> {
  return once('backdrop', async () => {
    const tex = await new THREE.TextureLoader().loadAsync(BASE + 'room.jpg')
    tex.mapping = THREE.EquirectangularReflectionMapping
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  })
}

function loadHdr(): Promise<THREE.DataTexture> {
  return once('hdr', async () => {
    const tex = await new RGBELoader().setDataType(THREE.HalfFloatType).loadAsync(BASE + 'room.hdr')
    tex.mapping = THREE.EquirectangularReflectionMapping
    return tex
  })
}

/** The lab kit (bench, glassware), optionally merged with another kit (e.g. the physics apparatus). */
export function loadLabAssets(extraKit?: string): Promise<LabAssets> {
  return once(`assets:${extraKit ?? ''}`, async () => {
    const [main, extra, backdrop, hdr] = await Promise.all([loadKit('kit.glb'), extraKit ? loadKit(extraKit) : null, loadBackdrop(), loadHdr()])
    const kit = extra ? { parts: new Map([...main.parts, ...extra.parts]) } : main
    return { kit, backdrop, hdr }
  })
}

/**
 * The lab assets for a 3-D scene: undefined while downloading, null if they could not be loaded
 * (offline, old browser) — the scene then falls back to its simple built-in shapes.
 */
export function useLabAssets(extraKit?: string): LabAssets | null | undefined {
  const [state, setState] = useState<LabAssets | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    loadLabAssets(extraKit).then(
      (a) => live && setState(a),
      () => live && setState(null),
    )
    return () => {
      live = false
    }
  }, [extraKit])
  return state
}
