import { useState } from 'react'
import { hasWebGL } from '../perf'

const KEY = 'element-roulette:phys-view'
export type PhysView = '3d' | '2d'

function read(): PhysView {
  if (!hasWebGL()) return '2d'
  try {
    return localStorage.getItem(KEY) === '2d' ? '2d' : '3d'
  } catch {
    return '3d'
  }
}

/** 3-D apparatus or the exact 2-D diagram, remembered on this device for all physics labs. */
export function usePhysView(): [PhysView, (v: PhysView) => void] {
  const [v, setV] = useState<PhysView>(read)
  const set = (next: PhysView) => {
    setV(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* ignore */
    }
  }
  return [v, set]
}
