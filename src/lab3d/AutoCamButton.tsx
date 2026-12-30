import { useI18n } from '../i18n'
import { useAutoCam } from './autoCam'

const T = {
  vi: { on: 'Camera tự động: bật', off: 'Camera tự động: tắt', label: 'Camera tự động', hint: 'Camera tự lại gần chỗ đang xảy ra phản ứng' },
  en: { on: 'Auto camera: on', off: 'Auto camera: off', label: 'Auto camera', hint: 'The camera moves in on whatever is happening' },
}

/** The 🎥 switch in the corner of every 3-D experiment. */
export function AutoCamButton() {
  const { lang } = useI18n()
  const [on, setOn] = useAutoCam()
  const t = T[lang]
  return (
    <button type="button" className={`cv-cam${on ? ' cv-cam--on' : ''}`} aria-pressed={on} title={t.hint} aria-label={on ? t.on : t.off} onClick={() => setOn(!on)}>
      <span aria-hidden="true">🎥</span>
      <span className="cv-cam__text">{t.label}</span>
    </button>
  )
}
