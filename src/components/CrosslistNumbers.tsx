import { useI18n } from '../i18n/I18nContext'
import { Count } from './Count'
import './JfoodNumbers.css'

/** Bento con las cifras reales de CrossList (salen de su README y de su integración continua). */
export function CrosslistNumbers() {
  const { t } = useI18n()
  const n = t.crosslist

  return (
    <section className="bento" aria-label={n.numbersLabel}>
      <article className="tile tile--free card">
        <h3>{n.freeTitle}</h3>
        <ul>
          {[n.ads, n.accounts, n.subs].map((label) => (
            <li key={label}>
              <strong>0</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </article>

      <article className="tile card">
        <strong className="tile__big">
          <Count to={500} />+
        </strong>
        <p>{n.tests}</p>
      </article>

      <article className="tile card">
        <strong className="tile__big">&lt; 300 ms</strong>
        <p>{n.motion}</p>
      </article>

      <article className="tile tile--wide card">
        <strong className="tile__big">MIT</strong>
        <p>{n.license}</p>
      </article>
    </section>
  )
}
