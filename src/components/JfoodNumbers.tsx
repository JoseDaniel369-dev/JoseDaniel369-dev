import { useI18n } from '../i18n/I18nContext'
import { Count } from './Count'
import './JfoodNumbers.css'

/** Bento con las cifras reales de JfooD (todas salen de su README). */
export function JfoodNumbers() {
  const { t } = useI18n()
  const n = t.numbers

  return (
    <section className="bento" aria-label={n.label}>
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
          ~<Count to={340} />
        </strong>
        <p>{n.foods}</p>
      </article>

      <article className="tile card">
        <strong className="tile__big">
          <Count to={100} /> %
        </strong>
        <p>{n.local}</p>
      </article>

      <article className="tile tile--wide card">
        <strong className="tile__big">MIT</strong>
        <p>{n.license}</p>
      </article>
    </section>
  )
}
