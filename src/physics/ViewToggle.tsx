import { useL, type Txt } from '../chem/kit'
import { hasWebGL } from '../perf'
import type { PhysView } from './physView'

const T = {
  real: { vi: '3D thực tế', en: '3D lab' },
  diagram: { vi: 'Sơ đồ', en: 'Diagram' },
  label: { vi: 'Cách hiển thị', en: 'View' },
} satisfies Record<string, Txt>

/** Switch between the 3-D apparatus and the exact 2-D diagram (hidden where WebGL isn't available). */
export function ViewToggle({ view, onChange }: { view: PhysView; onChange: (v: PhysView) => void }) {
  const L = useL()
  if (!hasWebGL()) return null
  return (
    <div className="seg view-toggle" role="group" aria-label={L(T.label)}>
      {(['3d', '2d'] as const).map((v) => (
        <button key={v} type="button" className={`seg__btn${view === v ? ' seg__btn--on' : ''}`} aria-pressed={view === v} onClick={() => onChange(v)}>
          {L(v === '3d' ? T.real : T.diagram)}
        </button>
      ))}
    </div>
  )
}
