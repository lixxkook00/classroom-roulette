import { useState, type CSSProperties } from 'react'
import { ELEMENTS, type Element } from '../data/elements'
import { useI18n } from '../i18n'
import { TREND_MAX_Z, trendValue, type Trend } from './data'
import { fmt } from './formula'
import { useL, type Txt } from './kit'
import { LevelSeg } from './ui'

/*
 * Periodic trends: the table coloured by atomic radius, electronegativity or first ionisation
 * energy (periods 1–5, where the textbook draws its conclusions), with arrows for the direction
 * of each trend across a period and down a group.
 */

const S = {
  trend: { vi: 'Xu hướng', en: 'Trend' },
  radius: { vi: 'Bán kính nguyên tử', en: 'Atomic radius' },
  en: { vi: 'Độ âm điện', en: 'Electronegativity' },
  ie: { vi: 'Năng lượng ion hoá thứ nhất', en: 'First ionisation energy' },
  unit: { vi: '{u}', en: '{u}' },
  across: { vi: 'Trong một chu kì (trái → phải)', en: 'Across a period (left → right)' },
  down: { vi: 'Trong một nhóm A (trên → dưới)', en: 'Down an A group (top → bottom)' },
  up: { vi: 'tăng dần', en: 'increases' },
  dn: { vi: 'giảm dần', en: 'decreases' },
  why: {
    radius: {
      vi: 'Trong chu kì, điện tích hạt nhân tăng nhưng số lớp electron không đổi → electron bị hút mạnh hơn, nguyên tử nhỏ lại. Xuống nhóm, số lớp electron tăng → nguyên tử to ra.',
      en: 'Across a period the nuclear charge grows but the number of shells stays the same, so electrons are pulled in harder and atoms shrink. Down a group each element adds a shell, so atoms get bigger.',
    },
    en: {
      vi: 'Nguyên tử càng nhỏ và điện tích hạt nhân càng lớn thì hút cặp electron liên kết càng mạnh. F có độ âm điện lớn nhất (3,98); kim loại kiềm nhỏ nhất. Tính phi kim tăng cùng chiều độ âm điện.',
      en: 'Smaller atoms with a bigger nuclear charge pull bonding electrons harder. Fluorine is the highest (3.98), the alkali metals the lowest. Non-metallic character follows electronegativity.',
    },
    ie: {
      vi: 'Năng lượng để tách 1 electron ngoài cùng. Tăng trong chu kì (khí hiếm cao nhất), giảm khi xuống nhóm. Năng lượng ion hoá càng nhỏ, tính kim loại càng mạnh.',
      en: 'The energy needed to remove the outermost electron. It rises across a period (noble gases are highest) and falls down a group. The lower it is, the more metallic the element.',
    },
  } satisfies Record<Trend, Txt>,
  noData: { vi: 'Chỉ hiển thị chu kì 1–5', en: 'Periods 1–5 only' },
  tap: { vi: 'Bấm vào một nguyên tố để xem giá trị.', en: 'Tap an element to see its value.' },
  lowest: { vi: 'thấp', en: 'low' },
  highest: { vi: 'cao', en: 'high' },
} satisfies Record<string, Txt | Record<string, Txt>>

const UNIT: Record<Trend, string> = { radius: 'pm', en: '', ie: 'kJ/mol' }
const DIR: Record<Trend, { across: 'up' | 'dn'; down: 'up' | 'dn' }> = {
  radius: { across: 'dn', down: 'up' },
  en: { across: 'up', down: 'dn' },
  ie: { across: 'up', down: 'dn' },
}

const STOPS = ['#1f4e6b', '#2f8f83', '#8fe3c0', '#f6e27a', '#ff9e8a'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
function colour(t: number): string {
  const x = Math.max(0, Math.min(1, t)) * (STOPS.length - 1)
  const i = Math.min(STOPS.length - 2, Math.floor(x))
  const f = x - i
  const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f))
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
}

export function TrendExplorer() {
  const L = useL()
  const { locale, elName } = useI18n()
  const [trend, setTrend] = useState<Trend>('radius')
  const [picked, setPicked] = useState<Element | null>(null)

  const values = ELEMENTS.slice(0, TREND_MAX_Z).map((e) => trendValue(trend, e.z)).filter((v): v is number => v !== null)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const main = ELEMENTS.filter((e) => e.row <= 7)
  const dir = DIR[trend]
  const pv = picked ? trendValue(trend, picked.z) : null

  return (
    <div className="cx-game tr">
      <div className="cx-bar">
        <LevelSeg
          label={L(S.trend)}
          value={trend}
          onChange={(v) => setTrend(v)}
          options={(['radius', 'en', 'ie'] as const).map((v) => ({ v, label: L(S[v]) }))}
        />
        <p className="cx-intro">{L(S.tap)}</p>
      </div>

      <div className="tr-main">
        <div className="tr-table-wrap">
          <div className="tr-arrow tr-arrow--across" aria-hidden="true">
            <span>{L(S.across)}:</span> <b className={`is-${dir.across}`}>{dir.across === 'up' ? '⟶ ' : '⟵ '}{L(S[dir.across])}</b>
          </div>
          <div className="tr-grid" role="grid" aria-label={L(S[trend])}>
            {main.map((e) => {
              const v = trendValue(trend, e.z)
              const t = v === null ? null : (v - min) / (max - min)
              // Radius: draw a circle sized by the value too.
              const style = { gridRow: e.row, gridColumn: e.col, '--c': t === null ? 'transparent' : colour(t), '--s': t === null ? 0 : 0.35 + 0.65 * t } as CSSProperties
              return (
                <button
                  key={e.z}
                  type="button"
                  className={`tr-cell${v === null ? ' is-empty' : ''}${picked?.z === e.z ? ' is-on' : ''}${trend === 'radius' ? ' tr-cell--size' : ''}`}
                  style={style}
                  onClick={() => setPicked(e)}
                  title={`${e.symbol}${v !== null ? `: ${fmt(v, locale, 2)} ${UNIT[trend]}` : ''}`}
                >
                  {trend === 'radius' && v !== null && <i className="tr-ball" />}
                  <span className="tr-sym">{e.symbol}</span>
                  {v !== null && <span className="tr-val">{fmt(v, locale, 2)}</span>}
                </button>
              )
            })}
            <div className="tr-down" style={{ gridRow: '1 / 6', gridColumn: 19 }} aria-hidden="true">
              <b className={`is-${dir.down}`}>{dir.down === 'up' ? '↓' : '↓'}</b>
            </div>
          </div>
          <div className="tr-legend">
            <span>{L(S.lowest)}</span>
            <i style={{ background: `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map(colour).join(', ')})` }} />
            <span>{L(S.highest)}</span>
            <span className="muted">· {L(S.noData)}</span>
          </div>
        </div>

        <aside className="tr-side">
          <h3 className="lboard__h">{L(S[trend])}</h3>
          <p className="tr-rule">
            {L(S.across)}: <b className={`is-${dir.across}`}>{L(S[dir.across])}</b>
          </p>
          <p className="tr-rule">
            {L(S.down)}: <b className={`is-${dir.down}`}>{L(S[dir.down])}</b>
          </p>
          <p>{L(S.why[trend])}</p>
          {picked && (
            <div className="tr-pick">
              <span className={`tr-pick__sym cat-text--${picked.category}`}>{picked.symbol}</span>
              <div>
                <b>{elName(picked)}</b>
                <div>{pv === null ? '—' : `${fmt(pv, locale, 2)} ${UNIT[trend]}`}</div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
