import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import styles from './OpsDashboard.module.css'

export type SlotState = 'ok' | 'loading' | 'missing'
export type FeedStatus = 'live' | 'stale' | 'loading' | 'error'
export type Slot = 'stations' | 'connectors' | 'sessions' | 'fees' | 'trend' | 'errors' | 'types'
export type Detail = 'stations' | 'connectors' | 'errors'

export const zv = (n: number) => (n === 0 ? styles.zv : undefined)

/** Real button that opens a card's drawer. The card itself also opens it on click, for mouse users. */
export function DetailBtn({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      className={styles.chevBtn}
      aria-label={label}
      aria-haspopup="dialog"
      tabIndex={-1}
      onClick={(ev) => { ev.stopPropagation(); onOpen() }}
    >
      <ChevronRight size={16} strokeWidth={1.9} className={styles.chev} aria-hidden="true" />
    </button>
  )
}

export function Gate({ s, kind, children, emptyTitle = 'No data for this period', onRetry }: { s: SlotState; kind: 'kpi' | 'body'; children: ReactNode; emptyTitle?: string; onRetry?: () => void }) {
  if (s === 'ok') return <>{children}</>
  if (kind === 'kpi') {
    return s === 'loading' ? (
      <>
        <p className={styles.kpiValue}><span className={styles.skel} style={{ width: 96, height: 34 }} /></p>
        <div className={styles.kpiFoot}><span className={styles.skel} style={{ width: 140, height: 22 }} /></div>
      </>
    ) : (
      <>
        <p className={styles.kpiValue}><span className={styles.dash} aria-label="No data">—</span></p>
        <div className={styles.kpiFoot}><span className={styles.kpiScope}>No data reported</span></div>
      </>
    )
  }
  return s === 'loading' ? (
    <div className={styles.bodySkel} aria-busy="true">
      <span className={styles.sr}>Loading…</span>
      <span className={styles.skel} style={{ width: '40%', height: 28 }} />
      <span className={styles.skel} style={{ width: '100%', height: 14 }} />
      <span className={styles.skel} style={{ width: '85%', height: 14 }} />
      <span className={styles.skel} style={{ width: '65%', height: 14 }} />
    </div>
  ) : (
    <div className={styles.empty}>
      <strong>{emptyTitle}</strong>
      <span>This section will fill in once the feed reports it.</span>
      <button type="button" className={styles.link} onClick={onRetry ?? (() => window.location.reload())}>{onRetry ? 'Check again' : 'Reload dashboard'}</button>
    </div>
  )
}
