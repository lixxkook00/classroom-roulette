import type { ReactNode } from 'react'

/* Chalk-style icons for the "Vật lí" tab — same drawing rules as the Hoá học icons (.chem-icon styles). */

export type PhysIcon = 'hub' | 'lens' | 'refraction' | 'circuit' | 'sound' | 'float' | 'lever' | 'sky' | 'energy' | 'calc'

const PATHS: Record<PhysIcon, ReactNode> = {
  hub: (
    <>
      <circle cx="24" cy="24" r="4.5" className="ci-ball" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" className="ci-thin" />
      <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" className="ci-thin" />
    </>
  ),
  lens: (
    <>
      <path d="M24 5c5 6 5 32 0 38c-5-6-5-32 0-38z" className="ci-fill" />
      <path d="M3 17h21l20 12" />
      <path d="M3 31h21l20-12" className="ci-thin" />
      <circle cx="35" cy="24" r="1.6" className="ci-dot" />
      <path d="M8 13v8M6 15l2-2 2 2" className="ci-thin" />
    </>
  ),
  refraction: (
    <>
      <path d="M2 26h44" className="ci-thin" strokeDasharray="2 3" />
      <path className="ci-fill" d="M2 26h44v18H2z" />
      <path d="M8 6l16 20l8 18" />
      <path d="M24 26l16-20" className="ci-thin" strokeDasharray="3 3" />
      <path d="M24 12v28" className="ci-thin" strokeDasharray="1.5 3" />
    </>
  ),
  circuit: (
    <>
      <path d="M10 14V8h28v12M38 28v12H10V30" />
      <path d="M6 18h8M8.5 22h3" />
      <circle cx="38" cy="24" r="5" className="ci-fill" />
      <path d="M35.5 21.5l5 5M40.5 21.5l-5 5" className="ci-thin" />
      <path d="M20 40l3-4 3 4 3-4 3 4" className="ci-thin" />
    </>
  ),
  sound: (
    <>
      <path d="M6 18h7l9-7v26l-9-7H6z" className="ci-fill" />
      <path d="M28 17c3 4 3 10 0 14M33 12c6 7 6 17 0 24" />
      <path d="M38 8c8 9 8 23 0 32" className="ci-thin" />
    </>
  ),
  float: (
    <>
      <path d="M4 20c4-2 6 2 10 0s6-2 10 0 6 2 10 0 6-2 10 0" />
      <path className="ci-fill" d="M4 22h40v20H4z" />
      <rect x="9" y="12" width="12" height="13" rx="2" className="ci-solid" />
      <rect x="29" y="31" width="10" height="9" rx="2" className="ci-metal" />
      <path d="M15 32v-6M15 26l-2 2.5M15 26l2 2.5" className="ci-thin" />
    </>
  ),
  lever: (
    <>
      <path d="M4 26l40-8" />
      <path d="M24 22l-5 14h10z" className="ci-fill" />
      <path d="M14 42h20" />
      <rect x="6" y="17" width="8" height="8" rx="1.5" className="ci-solid" />
      <rect x="35" y="11" width="6" height="6" rx="1.2" className="ci-solid ci-solid--alt" />
    </>
  ),
  sky: (
    <>
      <circle cx="14" cy="14" r="7" className="ci-ball" />
      <path d="M14 2v3M14 23v3M2 14h3M23 14h3M5.5 5.5l2 2M20.5 20.5l2 2M22.5 5.5l-2 2M5.5 22.5l2-2" className="ci-thin" />
      <path d="M38 22a9 9 0 1 0 0 18a11 11 0 0 1 0-18z" className="ci-fill" />
    </>
  ),
  energy: (
    <>
      <path d="M4 10c8 0 10 28 20 28s12-24 20-24" />
      <circle cx="9" cy="11" r="3.5" className="ci-ball" />
      <rect x="9" y="38" width="5" height="6" rx="1" className="ci-key ci-key--on" />
      <rect x="17" y="34" width="5" height="10" rx="1" className="ci-key" />
      <rect x="25" y="30" width="5" height="14" rx="1" className="ci-key ci-key--on" />
    </>
  ),
  calc: (
    <>
      <rect x="8" y="5" width="32" height="38" rx="4" />
      <rect x="11.5" y="9.5" width="25" height="9" rx="2" className="ci-fill" />
      <text x="24" y="16.6" textAnchor="middle" className="ci-text">
        U=IR
      </text>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={13 + c * 8} y={23 + r * 6.5} width="5.5" height="4" rx="1.2" className={r === 2 && c === 2 ? 'ci-key ci-key--on' : 'ci-key'} />))}
    </>
  ),
}

export function PhysicsIcon({ name, size = 44 }: { name: PhysIcon; size?: number }) {
  return (
    <svg className={`chem-icon chem-icon--${name}`} width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}
