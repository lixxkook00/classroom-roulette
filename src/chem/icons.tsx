import type { ReactNode } from 'react'

/*
 * Chalk-style icons for the "Hoá học" tab: round-capped strokes in the card's colour (--c),
 * with soft fills for liquids and atoms, drawn to sit on the blackboard like the rest of the app.
 */

export type IconName = 'hub' | 'balance' | 'ions' | 'molecule' | 'reactivity' | 'ph' | 'stoich' | 'trends'

const PATHS: Record<IconName, ReactNode> = {
  hub: (
    <>
      <path d="M19 6h10M21 6v12L9.5 37.5A3 3 0 0 0 12 42h24a3 3 0 0 0 2.5-4.5L27 18V6" />
      <path className="ci-fill" d="M14.5 29h19l5 8.5A3 3 0 0 1 36 42H12a3 3 0 0 1-2.5-4.5z" />
      <circle cx="20" cy="35" r="1.8" className="ci-dot" />
      <circle cx="27" cy="32.5" r="1.3" className="ci-dot" />
      <circle cx="25" cy="38" r="1.1" className="ci-dot" />
      <path d="M32 9c2-1.5 3.5-1 4 .5M36 4.5l.5 1.5" />
    </>
  ),
  balance: (
    <>
      <path d="M24 9v31M16 42h16M24 9l-1.5-2.5h3z" />
      <path d="M8 14.5l32-3" />
      <path d="M8 14.5L3.5 26M8 14.5L12.5 26M40 11.5L35.5 23M40 11.5L44.5 23" className="ci-thin" />
      <path d="M3 26h10a5 5 0 0 1-10 0zM35 23h10a5 5 0 0 1-10 0z" />
      <circle cx="6.2" cy="23.4" r="1.9" className="ci-ball" />
      <circle cx="9.8" cy="23.4" r="1.9" className="ci-ball" />
      <circle cx="40" cy="20.2" r="2.4" className="ci-ball" />
    </>
  ),
  ions: (
    <>
      <circle cx="10.5" cy="24" r="7.5" className="ci-fill" />
      <path d="M10.5 20v8M6.5 24h8" />
      <circle cx="37.5" cy="24" r="7.5" className="ci-fill ci-fill--alt" />
      <path d="M33.5 24h8" />
      <path d="M21 19c-1.5 3-1.5 7 0 10M27 19c1.5 3 1.5 7 0 10" className="ci-thin" />
      <path d="M24 17v14" className="ci-thin" strokeDasharray="1.5 3.2" />
    </>
  ),
  molecule: (
    <>
      <path d="M24 24L12 15M24 24v14" />
      <path d="M23.2 21.6l12.6-7.8M25.4 25.2l12.4-7.6" />
      <circle cx="24" cy="24" r="6.5" className="ci-solid" />
      <circle cx="11" cy="14" r="4" className="ci-atom" />
      <circle cx="38" cy="15" r="4.5" className="ci-solid ci-solid--alt" />
      <circle cx="24" cy="40" r="4" className="ci-atom" />
    </>
  ),
  reactivity: (
    <>
      <path d="M17 5h14M19 5v31a5 5 0 0 0 10 0V5" />
      <path className="ci-fill" d="M19 20h10v16a5 5 0 0 1-10 0z" />
      <rect x="21.8" y="9" width="4.4" height="25" rx="1.2" className="ci-metal" />
      <circle cx="21" cy="25" r="1.1" className="ci-dot" />
      <circle cx="27.2" cy="29" r="1.4" className="ci-dot" />
      <circle cx="21.5" cy="32" r="0.9" className="ci-dot" />
      <path d="M7 14l4 2M6 22h5M37 16l4-2M37 22h5" className="ci-thin" />
    </>
  ),
  ph: (
    <>
      <path d="M24 4c-3 4.5-5 7.2-5 9.5a5 5 0 0 0 10 0c0-2.3-2-5-5-9.5z" className="ci-fill ci-fill--alt" />
      <path d="M8 19h3v19a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V19h3" />
      <path className="ci-fill" d="M11 29h26v9a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" />
      <path d="M31 23h3M31 27h3" className="ci-thin" />
    </>
  ),
  stoich: (
    <>
      <rect x="8" y="5" width="32" height="38" rx="4" />
      <rect x="11.5" y="9.5" width="25" height="9" rx="2" className="ci-fill" />
      <text x="24" y="16.6" textAnchor="middle" className="ci-text">
        mol
      </text>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={13 + c * 8} y={23 + r * 6.5} width="5.5" height="4" rx="1.2" className={r === 2 && c === 2 ? 'ci-key ci-key--on' : 'ci-key'} />))}
    </>
  ),
  trends: (
    <>
      <rect x="4" y="8" width="6" height="6" rx="1.2" className="ci-cell" />
      <rect x="38" y="8" width="6" height="6" rx="1.2" className="ci-cell" />
      {[0, 1, 2].map((r) =>
        [0, 1, 6, 7, 8].map((c) => (
          <rect key={`${r}-${c}`} x={4 + c * 4.9} y={16 + r * 7} width="6" height="6" rx="1.2" className={`ci-cell${(r + c) % 3 === 0 ? ' ci-cell--on' : ''}`} />
        )),
      )}
      <path d="M14 42l20-8M30 31.5l4 2.5-2.8 3.8" />
    </>
  ),
}

export function ChemIcon({ name, size = 44 }: { name: IconName; size?: number }) {
  return (
    <svg className={`chem-icon chem-icon--${name}`} width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}
