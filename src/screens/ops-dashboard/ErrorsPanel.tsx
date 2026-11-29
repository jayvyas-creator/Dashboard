import { TriangleAlert } from 'lucide-react'
import styles from './OpsDashboard.module.css'
import { Gate } from './parts'
import type { Detail, SlotState } from './parts'
import { errorInfo } from './errors'
import type { siteView } from './sites'

interface Props {
  errors: ReturnType<typeof siteView>['errors']
  state: SlotState
  onRetry?: () => void
  onOpen: (d: Detail) => void
}

export function ErrorsPanel({ errors, state, onRetry, onOpen }: Props) {
  const setDetail = onOpen
  return (
          <section className={styles.zone} aria-labelledby="err-h">
            <div className={styles.zoneHead}>
              <div className={styles.zoneTitleGroup}>
                <h2 id="err-h" className={styles.zoneTitle}>Errors</h2>
                <button type="button" className={styles.link} onClick={() => setDetail('errors')} aria-haspopup="dialog">{errors.length > 3 ? `View all errors (${errors.length})` : 'View all errors'}</button>
              </div>
            </div>
        <div className={`${styles.tileCard} ${styles.clickable} ${styles.errCard}`}>
                <button type="button" className={styles.cardHit} aria-label="Open errors details" aria-haspopup="dialog" onClick={() => setDetail('errors')} />
          <Gate onRetry={onRetry} s={state} kind="body">
            {errors.length === 0 && <p className={styles.inlineNote}>No errors reported. All clear.</p>}
            {errors.length > 0 && (
              <div className={styles.errFeed}>
                <ul className={styles.errList}>
                  {errors.slice(0, 3).map((x) => (
                    <li key={x.id}>
                      <i className={styles.errIcon} aria-hidden><TriangleAlert size={16} /></i>
                      <div className={styles.errRowText}>
                        <span className={styles.errRowTitle}>{errorInfo(x.type).title}</span>
                        <time dateTime={x.iso}>{x.relative}</time>
                      </div>
                      <button type="button" className={styles.errAction} onClick={() => setDetail('errors')} aria-haspopup="dialog">
                        View details
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Gate>
        </div>
          </section>
  )
}
