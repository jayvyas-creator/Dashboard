import { Activity, Cable, CalendarClock, Clock, Globe, Layers, Lock, Plug } from 'lucide-react'
import { ConnectorIcon } from './ConnectorIcon'
import styles from './OpsDashboard.module.css'
import { DetailBtn, Gate, zv } from './parts'
import type { Detail, Slot, SlotState } from './parts'
import type { siteView } from './sites'

interface Props {
  view: ReturnType<typeof siteView>
  slot: (k: Slot) => SlotState
  onRetry?: () => void
  onOpen: (d: Detail) => void
  onlinePct: number
  offlinePct: number
  availPct: number
}

/** Zone 1: what is happening now. Never affected by the period. */
export function SummaryCards({ view, slot, onRetry, onOpen, onlinePct, offlinePct, availPct }: Props) {
  const { stations, connectors, connectorTotal, connectorTypes, live, shown } = view
  const setDetail = onOpen
  return (
          <section className={styles.zone} aria-label="Right now">
            <div className={styles.rowNow}>
              <div className={`${styles.tileCard} ${styles.clickable} ${styles.toneStations}`}>
                <button type="button" className={styles.cardHit} aria-label="Open charging stations details" aria-haspopup="dialog" onClick={() => setDetail('stations')} />
                <span className={styles.cardHead}>
                  <span className={styles.kpiHead}>
                    <Plug className={styles.kpiIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
                    <h2 className={styles.kpiLabel}>Charging stations</h2>
                  </span>
                  <span className={styles.headRight}><span className={styles.total}>{stations.total} total</span><DetailBtn label="Open charging stations details" onOpen={() => setDetail('stations')} /></span>
                </span>
                <Gate onRetry={onRetry} s={slot('stations')} kind="body">
                  <p className={styles.netHero}>
                    <b className={stations.communication.offline > 0 ? styles.netBad : undefined}>{stations.communication.offline}</b>
                    <span>of {stations.total} stations offline<small>{offlinePct}%</small></span>
                  </p>
                  <div className={styles.stack} role="img" aria-label={`${stations.communication.online} online, ${stations.communication.offline} offline`}>
                    <i style={{ width: `${onlinePct}%`, background: 'var(--good)' }} />
                    <i style={{ width: `${100 - onlinePct}%`, background: 'var(--offline)' }} />
                  </div>
                  <ul className={styles.legend}>
                    <li><span className={styles.dotOn} />Online<b>{stations.communication.online}</b></li>
                    <li><span className={styles.dotOff} />Offline<b>{stations.communication.offline}</b></li>
                  </ul>
                  <div className={styles.cols}>
                    <div>
                      <span className={styles.grpLabel}>Category</span>
                      <ul className={styles.pairs1}>
                        <li><span className={styles.lblIcon}><Globe size={13} />Public</span><b className={zv(stations.category.public)}>{stations.category.public}</b></li>
                        <li><span className={styles.lblIcon}><Lock size={13} />Private</span><b className={zv(stations.category.private)}>{stations.category.private}</b></li>
                      </ul>
                    </div>
                    <div>
                      <span className={styles.grpLabel}>New chargers</span>
                      <ul className={styles.pairs1}>
                        <li><span className={styles.lblIcon}><Clock size={13} />Pending</span><b className={zv(stations.newCharger.pending)}>{stations.newCharger.pending}</b></li>
                        <li><span className={styles.lblIcon}><CalendarClock size={13} />Coming soon</span><b className={zv(shown.comingSoon)}>{shown.comingSoon}</b></li>
                      </ul>
                    </div>
                  </div>
                </Gate>
              </div>
              <div className={`${styles.tileCard} ${styles.clickable} ${styles.toneConn}`}>
                <button type="button" className={styles.cardHit} aria-label="Open connectors details" aria-haspopup="dialog" onClick={() => setDetail('connectors')} />
                <span className={styles.cardHead}>
                  <span className={styles.kpiHead}>
                    <Cable className={styles.kpiIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
                    <h2 className={styles.kpiLabel}>Connectors</h2>
                  </span>
                  <span className={styles.headRight}><span className={styles.total}>{connectorTotal} total</span><DetailBtn label="Open connectors details" onOpen={() => setDetail('connectors')} /></span>
                </span>
                <Gate onRetry={onRetry} s={slot('connectors')} kind="body">
                  <div className={styles.stack} role="img" aria-label="Connectors by status">
                    <i style={{ width: `${availPct}%`, background: 'var(--good)' }} />
                    <i style={{ width: `${connectorTotal ? (connectors.unavailable / connectorTotal) * 100 : 0}%`, background: 'var(--neutral)' }} />
                  </div>
                  <ul className={styles.statusRows}>
                    <li><span style={{ background: 'var(--good)' }} />Available<b className={zv(connectors.available)}>{connectors.available}</b></li>
                    <li><span style={{ background: 'var(--neutral)' }} />Unavailable<b className={zv(connectors.unavailable)}>{connectors.unavailable}</b></li>
                    <li><span className={styles.hollow} />Occupied<b className={zv(shown.occupied)}>{shown.occupied}</b></li>
                    <li><span className={styles.hollow} />Reserved<b className={zv(shown.reserved)}>{shown.reserved}</b></li>
                    <li><span style={{ background: 'var(--bad)' }} />Faulted<b className={zv(shown.faulted)}>{shown.faulted}</b></li>
                  </ul>
                </Gate>
              </div>
              <div className={`${styles.tileCard} ${styles.clickable} ${styles.toneType}`}>
                <button type="button" className={styles.cardHit} aria-label="Open connector types details" aria-haspopup="dialog" onClick={() => setDetail('connectors')} />
                <span className={styles.cardHead}>
                  <span className={styles.kpiHead}>
                    <Layers className={styles.kpiIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
                    <h2 className={styles.kpiLabel}>Connector types</h2>
                  </span>
                  <span className={styles.headRight}><span className={styles.total}>{connectorTypes.length} types</span><DetailBtn label="Open connector types details" onOpen={() => setDetail('connectors')} /></span>
                </span>
                <Gate onRetry={onRetry} s={slot('types')} kind="body">
                  <ul className={styles.typeRows}>
                    {[...connectorTypes].sort((a, b) => b.count - a.count).map((x) => (
                      <li key={x.name}>
                        <span className={styles.typeName}><ConnectorIcon type={x.name} />{x.name}</span>
                        <i><em style={{ width: `${Math.max(3, (x.count / Math.max(...connectorTypes.map((y) => y.count), 1)) * 100)}%` }} /></i>
                        <b>{x.count}</b>
                      </li>
                    ))}
                  </ul>
                </Gate>
              </div>
              <div className={`${styles.tileCard} ${styles.toneSess}`}>
                <span className={styles.cardHead}>
                  <span className={styles.kpiHead}>
                    <Activity className={styles.kpiIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
                    <h2 className={styles.kpiLabel}>Sessions now</h2>
                  </span>
                </span>
                <Gate onRetry={onRetry} s={slot('sessions')} kind="body" emptyTitle="No data reported">
                  <ul className={styles.sessStats}>
                    <li>
                      <b className={zv(live.activeSessions)}>{live.activeSessions}</b>
                      <span className={styles.sessLabel}><i style={{ background: 'var(--good)' }} />Active session</span>
                    </li>
                    <li>
                      <b className={shown.sessionErrors > 0 ? styles.netBad : zv(shown.sessionErrors)}>{shown.sessionErrors}</b>
                      <span className={styles.sessLabel}><i style={{ background: shown.sessionErrors > 0 ? 'var(--bad)' : 'var(--neutral)' }} />Session error</span>
                    </li>
                  </ul>
                </Gate>
              </div>
            </div>
          </section>
  )
}
