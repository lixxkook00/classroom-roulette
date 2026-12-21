import { useEffect, useMemo, useState } from 'react'
import { defaultPick, localItems, type LocalItem, type Pick } from '../cloud/merge'
import { useI18n } from '../i18n'
import type { AppData } from '../store'

interface Props {
  local: AppData
  account: AppData
  email: string
  onImport: (pick: Pick) => void
  onClose: () => void
}

type Group = keyof Pick

/** Lets a teacher who just signed in choose which classes and sets on this device go into the account. */
export function ImportLocalDialog({ local, account, email, onImport, onClose }: Props) {
  const { t } = useI18n()
  const items = useMemo(() => localItems(local, account), [local, account])
  const [picked, setPicked] = useState<Record<Group, Set<string>>>(() => ({
    classes: new Set(items.classes.filter(defaultPick).map((x) => x.id)),
    questionSets: new Set(items.questionSets.filter(defaultPick).map((x) => x.id)),
    elementSets: new Set(items.elementSets.filter(defaultPick).map((x) => x.id)),
  }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const all = [...items.classes, ...items.questionSets, ...items.elementSets]
  const count = picked.classes.size + picked.questionSets.size + picked.elementSets.size
  const allOn = count === all.length

  const toggle = (g: Group, id: string) =>
    setPicked((p) => {
      const next = new Set(p[g])
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return { ...p, [g]: next }
    })

  const setAll = (on: boolean) =>
    setPicked({
      classes: new Set(on ? items.classes.map((x) => x.id) : []),
      questionSets: new Set(on ? items.questionSets.map((x) => x.id) : []),
      elementSets: new Set(on ? items.elementSets.map((x) => x.id) : []),
    })

  const meta = (g: Group, x: LocalItem) => {
    const parts = [
      g === 'classes' ? t('studentsCount', { n: x.count }) : g === 'questionSets' ? t('importQuestions', { n: x.count }) : t('importElements', { n: x.count }),
    ]
    if (x.battles) parts.push(t('importBattles', { n: x.battles }))
    if (x.demo) parts.push(t('importDemo'))
    return parts.join(' · ')
  }

  const section = (g: Group, title: string, list: LocalItem[]) =>
    list.length > 0 && (
      <fieldset className="imp__group">
        <legend className="chalk-label">{title}</legend>
        {list.map((x) => (
          <label key={x.id} className={`imp__item${picked[g].has(x.id) ? ' is-on' : ''}`}>
            <input type="checkbox" checked={picked[g].has(x.id)} onChange={() => toggle(g, x.id)} />
            <span className="imp__box" aria-hidden="true" />
            <span className="imp__text">
              <b>{x.name}</b>
              <small>{meta(g, x)}</small>
              {x.inAccount && <small className="imp__warn">{t('importInAccount')}</small>}
            </span>
          </label>
        ))}
      </fieldset>
    )

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pin imp" role="dialog" aria-modal="true" aria-labelledby="imp-title">
        <svg className="pin__icon" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8a4 4 0 0 1 0 10" />
          <path d="M12 21v-9M8.5 15.5 12 12l3.5 3.5" />
        </svg>
        <h2 id="imp-title" className="chalk-title chalk-title--md">
          {t('moveTitle')}
        </h2>
        {all.length === 0 ? (
          <p className="muted">{t('importNothing')}</p>
        ) : (
          <>
            <p className="muted">{t('importBody', { email })}</p>
            <div className="imp__tools">
              <button type="button" className="btn btn--link btn--small" onClick={() => setAll(!allOn)}>
                {allOn ? t('importNone') : t('importAll')}
              </button>
            </div>
            <div className="imp__list">
              {section('classes', t('importClasses'), items.classes)}
              {section('questionSets', t('importQSets'), items.questionSets)}
              {section('elementSets', t('importESets'), items.elementSets)}
            </div>
            {items.questionSets.length > 0 && <p className="imp__note">{t('importMedia')}</p>}
          </>
        )}
        <div className="row pin__actions">
          <button type="button" className="btn btn--link btn--small" onClick={onClose}>
            {t('importLater')}
          </button>
          {all.length > 0 && (
            <button
              type="button"
              className="btn btn--solid btn--small"
              disabled={count === 0}
              onClick={() => onImport({ classes: [...picked.classes], questionSets: [...picked.questionSets], elementSets: [...picked.elementSets] })}
            >
              {t('importGo', { n: count })}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
