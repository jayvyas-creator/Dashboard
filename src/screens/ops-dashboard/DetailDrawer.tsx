import type { RefObject } from 'react'
import { X } from 'lucide-react'
import { ConnectorIcon } from './ConnectorIcon'
import styles from './OpsDashboard.module.css'
import { Gate } from './parts'
import type { Detail, Slot, SlotState } from './parts'
import { errorInfo, DETAIL_TITLE, DETAIL_LINK } from './errors'
import type { siteView } from './sites'

interface Props {
  detail: Detail | null
  closing: boolean
  onClose: () => void
  drawerRef: RefObject<HTMLElement | null>
  view: ReturnType<typeof siteView>
  slot: (k: Slot) => SlotState
  onRetry?: () => void
  onlinePct: number
  offlinePct: number
  availPct: number
}

export function DetailDrawer({ detail, closing, onClose: closeDetail, drawerRef, view, slot, onRetry, onlinePct, offlinePct, availPct }: Props) {
  const { stations, connectors, connectorTotal, connectorTypes, live, errors, shown } = view
  return (
    <>
      {detail && (
        <>
          <div className={styles.scrim} data-closing={closing || undefined} onClick={closeDetail} />
          <aside ref={drawerRef} className={styles.drawer} data-closing={closing || undefined} role="dialog" aria-modal="true" aria-label={DETAIL_TITLE[detail]}>
            <header className={styles.drawerHead}>
              <h2 className={styles.drawerTitle}>{DETAIL_TITLE[detail]}</h2>
              <button type="button" className={styles.iconBtn}  onClick={closeDetail} aria-label="Close details" autoFocus>
                <X size={16} strokeWidth={1.8} />
              </button>
            </header>
            <div className={styles.drawerBody}>
              {detail === 'stations' && (
                <Gate onRetry={onRetry} s={slot('stations')} kind="body">
                  <p className={styles.heroValue}>{stations.communication.offline}<small> of {stations.total} offline ({offlinePct}%)</small></p>
                  <div className={styles.split}>
                    <i style={{ width: `${onlinePct}%` }} className={styles.splitOn} />
                    <i style={{ width: `${100 - onlinePct}%` }} className={styles.splitOff} />
                  </div>
                  <ul className={styles.legend}>
                    <li><span className={styles.dotOn} />Online<b>{stations.communication.online}</b></li>
                    <li><span className={styles.dotOff} />Offline<b>{stations.communication.offline}</b></li>
                  </ul>
                  <h4 className={styles.subHead}>By category</h4>
                  <ul className={styles.types}>
                    <li><span className={styles.typeName}>Public</span><b>{stations.category.public}</b></li>
                    <li><span className={styles.typeName}>Private</span><b>{stations.category.private}</b></li>
                  </ul>
                  <h4 className={styles.subHead}>New charger status</h4>
                  <ul className={styles.types}>
                    <li><span className={styles.typeName}>Pending setup</span><b>{stations.newCharger.pending}</b></li>
                    <li><span className={styles.typeName}>Coming soon</span><b>{shown.comingSoon}</b></li>
                  </ul>
                </Gate>
              )}
              {detail === 'connectors' && (
                <Gate onRetry={onRetry} s={slot('connectors')} kind="body">
                  <p className={styles.heroValue}>{connectors.available}<small> of {connectorTotal} available</small></p>
                  <div className={styles.split}>
                    <i style={{ width: `${availPct}%` }} className={styles.splitAvail} />
                    <i style={{ width: `${100 - availPct}%` }} className={styles.splitNone} />
                  </div>
                  <ul className={styles.legend}>
                    <li><span className={styles.dotAvail} />Available<b>{connectors.available}</b></li>
                    <li><span className={styles.dotNone} />Unavailable<b>{connectors.unavailable}</b></li>
                    <li><span className={styles.dotNone} />Occupied<b>{shown.occupied}</b></li>
                    <li><span className={styles.dotNone} />Reserved<b>{shown.reserved}</b></li>
                    <li><span className={styles.dotNone} />Faulted<b>{shown.faulted}</b></li>
                  </ul>
                  <p className={styles.inlineNote}>{live.activeSessions} active, {shown.sessionErrors} session errors</p>
                  <h4 className={styles.subHead}>By type</h4>
                  <Gate onRetry={onRetry} s={slot('types')} kind="body">
                    <ul className={styles.types}>
                      {[...connectorTypes].sort((a, b) => b.count - a.count).map((x) => (
                        <li key={x.name}><span className={styles.typeName}><ConnectorIcon type={x.name} size={14} /> {x.name}</span><b>{x.count}</b></li>
                      ))}
                    </ul>
                  </Gate>
                </Gate>
              )}
              {detail === 'errors' && (
                <Gate onRetry={onRetry} s={slot('errors')} kind="body">
                  <p className={styles.heroValue}>{errors.length}<small> recent {errors.length === 1 ? 'error' : 'errors'}</small></p>
                  {errors.length === 0 ? (
                    <p className={styles.inlineNote}>No errors reported. All clear.</p>
                  ) : (
                    <>
                    <dl className={styles.errExplain}>
                      <div><dt>What it means</dt><dd>{errorInfo(errors[0]?.type ?? "").meaning}</dd></div>
                      <div><dt>What to do</dt><dd>{errorInfo(errors[0]?.type ?? "").action}</dd></div>
                    </dl>
                    <ul className={styles.types}>
                      {errors.map((x) => (
                        <li key={x.id}>
                          <span className={styles.typeName}>{errorInfo(x.type).title}<small className={styles.errRaw}>{x.type}</small></span>
                          <time dateTime={x.iso}>{x.relative}</time>
                        </li>
                      ))}
                    </ul>
                    </>
                  )}
                </Gate>
              )}
            </div>
            <footer className={styles.drawerFoot}>
              <a href="#" onClick={(e) => e.preventDefault()} className={styles.link}>{DETAIL_LINK[detail]}</a>
            </footer>
          </aside>
        </>
      )}
    </>
  )
}
