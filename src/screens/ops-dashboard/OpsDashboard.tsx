'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import type { CSSProperties } from 'react'
import {
  Building2,
  ChevronDown,
  CalendarDays,
  Download,
  TriangleAlert,
} from 'lucide-react'
import { PERIOD, mapPins } from '@/components/dashboard/data'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/organisms/Sidebar'
import dynamic from 'next/dynamic'
import styles from './OpsDashboard.module.css'
import { DATA_END, DATA_START, DEFAULT_RANGE, MAX_CUSTOM_DAYS, RANGES, customRange, parseISODate, rangeInsights, scaleRange, spanDays, toISODate } from './ranges'
import type { Metric } from './ranges'
import { SITES, siteFacts, siteView } from './sites'
import { Chart, MCOLOR } from './Chart'
import { Gate } from './parts'
import type { Detail, FeedStatus, Slot, SlotState } from './parts'
import { AppSidebar } from './AppSidebar'
import { SummaryCards } from './SummaryCards'
import { ErrorsPanel } from './ErrorsPanel'
import { DetailDrawer } from './DetailDrawer'

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', variable: '--font-bricolage-local' })




const StationMapLive = dynamic(() => import('./StationMapLive'), { ssr: false, loading: () => <div className={styles.mapLoading} aria-hidden /> })


export type { FeedStatus, Slot } from './parts'

export interface OpsDashboardProps {
  onRetry?: () => void
  /** Which period is selected first. Defaults to the real 6-month range. */
  initialPeriod?: string
  /** Health of the data feed. Drives the banner. */
  status?: FeedStatus
  /** Sections the feed did not return. They show "No data" instead of a number. */
  missing?: Partial<Record<Slot, boolean>>
}


export function OpsDashboard({ status = 'live', missing = {}, onRetry, initialPeriod }: OpsDashboardProps = {}) {
  const drawerRef = useRef<HTMLElement>(null)
  const [metric, setMetric] = useState<Metric>('fees')
  const [period, setPeriod] = useState(initialPeriod ?? PERIOD.label)
  const [siteOpen, setSiteOpen] = useState(false)
  const [selectedSites, setSelectedSites] = useState<string[]>(() => SITES.map((x) => x.id))
  const [siteQuery, setSiteQuery] = useState('')
  const [custom, setCustom] = useState<{ start: string; end: string } | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [draft, setDraft] = useState({ start: '', end: '' })
  const pickerRef = useRef<HTMLDivElement>(null)
  const siteRef = useRef<HTMLDivElement>(null)
  const pickerBtnRef = useRef<HTMLButtonElement>(null)
  const [detail, setDetail] = useState<Detail | null>(null)
  const [closing, setClosing] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const closeDetail = useCallback(() => {
    if (closeTimer.current) return
    setClosing(true)
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null
      setClosing(false)
      setDetail(null)
    }, 200)
  }, [])
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current) }, [])
  useEffect(() => {
    if (!detail) return
    const opener = document.activeElement as HTMLElement | null
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') { closeDetail(); return }
      if (ev.key !== 'Tab' || !drawerRef.current) return
      const items = drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last?.focus() }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); opener?.focus?.() }
  }, [detail, closeDetail])
  // The view lives in the URL (?range=…&from=…&to=…&sites=…) so a link reproduces it.
  const [urlReady, setUrlReady] = useState(false)
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      const r = q.get('range')
      const from = q.get('from') ?? ''
      const to = q.get('to') ?? ''
      const iso = /^\d{4}-\d{2}-\d{2}$/
      if (iso.test(from) && iso.test(to) && from >= toISODate(DATA_START) && to <= toISODate(DATA_END) && from <= to && spanDays(parseISODate(from), parseISODate(to)) <= MAX_CUSTOM_DAYS) setCustom({ start: from, end: to })
      else if (r && RANGES[r]) setPeriod(r)
      const ids = (q.get('sites') ?? '').split(',').filter((id) => SITES.some((x) => x.id === id))
      if (ids.length) setSelectedSites(SITES.map((x) => x.id).filter((id) => ids.includes(id)))
    } catch {}
    setUrlReady(true)
  }, [])
  useEffect(() => {
    if (!urlReady) return
    try {
      const q = new URLSearchParams()
      if (custom) { q.set('from', custom.start); q.set('to', custom.end) }
      else if (period !== (initialPeriod ?? PERIOD.label)) q.set('range', period)
      if (selectedSites.length < SITES.length) q.set('sites', selectedSites.join(','))
      const qs = q.toString()
      window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
    } catch {}
  }, [urlReady, period, custom, selectedSites, initialPeriod])
  // Shortcuts: "/" opens site search, "e" jumps to Errors.
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return
      const t = ev.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      if (ev.key === '/') {
        ev.preventDefault()
        setSiteOpen(true)
        requestAnimationFrame(() => siteRef.current?.querySelector<HTMLInputElement>('input[type="search"], input[type="text"], input:not([type])')?.focus())
      } else if (ev.key === 'e') {
        document.getElementById('err-h')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    if (!siteOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSiteOpen(false)
    const onDown = (e: MouseEvent) => {
      if (!siteRef.current?.contains(e.target as Node)) setSiteOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [siteOpen])

  useEffect(() => {
    if (!pickerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPickerOpen(false)
        pickerBtnRef.current?.focus()
      }
    }
    const onDown = (e: MouseEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) setPickerOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [pickerOpen])

  const slot = (k: Slot): SlotState => (status === 'loading' ? 'loading' : missing[k] ? 'missing' : 'ok')
  const selectedSet = useMemo(() => new Set(selectedSites), [selectedSites])
  const view = useMemo(() => siteView(selectedSet), [selectedSet])
  const { stations, connectors, connectorTotal, errors } = view
  const allSites = selectedSites.length === SITES.length
  const siteLabel = allSites ? `All ${SITES.length} sites` : selectedSites.length === 1 ? (SITES.find((x) => x.id === selectedSites[0])?.name ?? '1 site') : `${selectedSites.length} of ${SITES.length} sites`
  const visibleSites = SITES.filter((x) => x.name.toLowerCase().includes(siteQuery.trim().toLowerCase()))
  const toggleSite = (id: string) =>
    setSelectedSites((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : SITES.map((x) => x.id).filter((x) => x === id || cur.includes(x))))
  const toggleAllSites = () => setSelectedSites((cur) => (cur.length === SITES.length ? [SITES[0]!.id] : SITES.map((x) => x.id)))
  const baseRange = custom ? customRange(parseISODate(custom.start), parseISODate(custom.end)) : (RANGES[period] ?? DEFAULT_RANGE)
  const range = scaleRange(baseRange, view.share)
  const exportCsv = () => {
    const keys = Object.keys(range.metrics) as Metric[]
    const first = range.metrics[keys[0]!]
    if (!first) return
    const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
    const rows = [
      [range.tableNoun, ...keys.map((k) => range.metrics[k].label)].map(q).join(','),
      ...first.series.map((b, i) => [b.full, ...keys.map((k) => range.metrics[k].series[i]?.value ?? '')].map(q).join(',')),
    ]
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `performance-${range.range.replace(/[^0-9]+/g, '-').replace(/^-|-$/g, '')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }
  const minDate = toISODate(DATA_START)
  const maxDate = toISODate(DATA_END)
  const draftOk = draft.start >= minDate && draft.end <= maxDate && draft.start !== '' && draft.end !== '' && draft.start <= draft.end
  const draftDays = draftOk ? spanDays(parseISODate(draft.start), parseISODate(draft.end)) : 0
  const draftError =
    draft.start === '' || draft.end === '' ? ''
    : draft.start < minDate || draft.end > maxDate ? 'Pick dates from 05/21/2026 to 11/21/2026.'
    : draft.start > draft.end ? 'The start date must be on or before the end date.'
    : draftDays > MAX_CUSTOM_DAYS ? `Pick a range of ${MAX_CUSTOM_DAYS} days or fewer.` : ''
  const openPicker = () => {
    setDraft(custom ?? { start: '', end: '' })
    setPickerOpen((v) => !v)
  }
  const choosePreset = (o: string) => {
    setPeriod(o)
    setCustom(null)
    setPickerOpen(false)
  }
  const perfSlot = slot
  const onlinePct = stations.total ? (stations.communication.online / stations.total) * 100 : 0

  const offlinePct = stations.total ? Math.round((stations.communication.offline / stations.total) * 100) : 0
  const availPct = connectorTotal ? (connectors.available / connectorTotal) * 100 : 0

  return (
    <div className={`${styles.page} ${bricolage.variable}`}>
      <SidebarProvider className={styles.frame}>
        <AppSidebar />

        <SidebarInset className={styles.mainCol}>
          <header className={styles.topbar}>
            <SidebarTrigger className={styles.navToggle} />
            <span className={styles.topDivider} />
            <nav aria-label="Breadcrumb">
              <ol className={styles.crumbs}>
                <li><a href="#" onClick={(e) => e.preventDefault()} className={styles.crumbLink}>Operational &amp; monitoring</a></li>
                <li aria-hidden className={styles.crumbSep}>/</li>
                <li aria-current="page" className={styles.crumbCurrent}>Dashboard</li>
              </ol>
            </nav>
          </header>
        <div className={styles.main}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Overview</h1>
              <div className={styles.sitePick} ref={siteRef}>
                <button type="button" className={styles.siteBtn} aria-haspopup="dialog" aria-expanded={siteOpen} onClick={() => setSiteOpen((v) => !v)}>
                  <Building2 size={14} strokeWidth={1.9} />
                  {siteLabel}
                  <kbd className={styles.kbd} aria-hidden>/</kbd>
                  <ChevronDown size={14} strokeWidth={1.9} />
                </button>
                {siteOpen && (
                  <div className={styles.sitePop} role="dialog" aria-label="Select sites">
                    <input
                      type="search"
                      className={styles.siteSearch}
                      placeholder="Search sites"
                      aria-label="Search sites"
                      value={siteQuery}
                      onChange={(e) => setSiteQuery(e.target.value)}
                    />
                    <label className={styles.siteOpt}>
                      <input
                        type="checkbox"
                        checked={allSites}
                        ref={(el) => { if (el) el.indeterminate = !allSites }}
                        onChange={toggleAllSites}
                      />
                      All sites <b>{selectedSites.length} of {SITES.length}</b>
                    </label>
                    <ul className={styles.siteList}>
                      {visibleSites.map((x) => (
                        <li key={x.id}>
                          <label className={styles.siteOpt}>
                            <input type="checkbox" checked={selectedSet.has(x.id)} onChange={() => toggleSite(x.id)} />
                            {x.name}
                            <b>{siteFacts(x.id).stations}</b>
                          </label>
                        </li>
                      ))}
                      {visibleSites.length === 0 && <li className={styles.siteHint}>No sites match “{siteQuery}”.</li>}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.headerActions}>
              <button type="button" className={styles.secondaryBtn} onClick={exportCsv}>
                <Download size={14} strokeWidth={2} /> Export
              </button>
            </div>
          </header>

          {(status === 'stale' || status === 'error') && (
            <div className={status === 'error' ? styles.bannerBad : styles.bannerWarn} role="alert">
              <TriangleAlert size={16} strokeWidth={1.9} />
              <span>
                {status === 'error'
                  ? "Can’t reach the data feed. Numbers below are from the last update and may be out of date."
                  : 'Live updates are delayed. Numbers may be a few minutes behind.'}
              </span>
              <button type="button" className={styles.bannerBtn} onClick={onRetry ?? (() => window.location.reload())}>Retry connection</button>
            </div>
          )}

          {/* Zone 1: what is happening now. Never affected by the period. */}
          <SummaryCards view={view} slot={slot} onRetry={onRetry} onOpen={setDetail} onlinePct={onlinePct} offlinePct={offlinePct} availPct={availPct} />

          {/* Zone 2: how are we doing. The period switcher lives here only. */}
          <section className={styles.zone} aria-labelledby="perf-h">
            <div className={styles.zoneHead}>
              <div className={styles.zoneTitleGroup}>
                <h2 id="perf-h" className={styles.zoneTitle}>Performance</h2>
                <div className={styles.rangePick} ref={pickerRef}>
                  <button ref={pickerBtnRef} type="button" className={styles.rangeBtn} aria-haspopup="dialog" aria-expanded={pickerOpen} onClick={openPicker}>
                    <CalendarDays size={14} strokeWidth={1.9} />
                    {range.range}
                    <ChevronDown size={14} strokeWidth={1.9} />
                  </button>
                  {pickerOpen && (
                    <div className={styles.rangePop} role="dialog" aria-label="Choose date range">
                      <form
                        className={styles.customForm}
                        onSubmit={(e) => {
                          e.preventDefault()
                          if (!draftOk || draftDays > MAX_CUSTOM_DAYS) return
                          setCustom({ ...draft })
                          setPickerOpen(false)
                          pickerBtnRef.current?.focus()
                        }}
                      >
                        <p className={styles.customTitle}>Custom range</p>
                        <div className={styles.dateRow}>
                          <label className={styles.dateField} data-invalid={draftError ? '' : undefined}>
                            Start
                            <input type="date" min={minDate} max={maxDate} value={draft.start} onChange={(e) => setDraft((d) => ({ ...d, start: e.target.value }))} />
                          </label>
                          <label className={styles.dateField} data-invalid={draftError ? '' : undefined}>
                            End
                            <input type="date" min={minDate} max={maxDate} value={draft.end} onChange={(e) => setDraft((d) => ({ ...d, end: e.target.value }))} />
                          </label>
                        </div>
                        {draftError ? <p className={styles.dateError} role="alert">{draftError}</p> : <p className={styles.siteHint}>Custom ranges show sample data until the feed supports them.</p>}
                        <button type="submit" className={styles.primaryBtn} disabled={!draftOk || draftDays > MAX_CUSTOM_DAYS}>Apply range</button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.segmented} role="group" aria-label="Period">
                {PERIOD.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={!custom && o === period ? styles.segActive : styles.seg}
                    onClick={() => choosePreset(o)}
                    aria-pressed={!custom && o === period}
                    data-text={o}
                  >
                    <span>{o}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.rowPerf}>
              <article className={styles.card}>
                <div className={styles.tiles} role="group" aria-label="Metric">
                  {(Object.keys(range.metrics) as Metric[]).map((k) => {
                    const s = perfSlot(k === 'fees' ? 'fees' : k === 'sessions' ? 'sessions' : 'trend')
                    return (
                      <button
                        key={k}
                        type="button"
                        className={k === metric ? styles.tileActive : styles.tile}
                        style={MCOLOR[k] as CSSProperties}
                        onClick={() => setMetric(k)}
                        aria-pressed={k === metric}
                      >
                        <span className={styles.tileLabel}>{range.metrics[k].label}</span>
                        {s === 'ok' ? (
                          <>
                            <span className={styles.tileTop}>
                              <span className={styles.tileValue}>{range.metrics[k].total}</span>
                            </span>
                            <span className={styles.tileSub}>{range.metrics[k].sub}</span>
                          </>
                        ) : s === 'loading' ? (
                          <>
                            <span className={styles.skel} style={{ width: 90, height: 28 }} />
                            <span className={styles.skel} style={{ width: 120, height: 14 }} />
                          </>
                        ) : (
                          <>
                            <span className={styles.tileValue}><span className={styles.dash}>—</span></span>
                            <span className={styles.tileSub}>No data reported</span>
                          </>
                        )}
                      </button>
                    )
                  })}
                </div>
                <Gate onRetry={onRetry} s={perfSlot('trend')} kind="body">
                  {(() => {
                    const ins = rangeInsights(range, metric)
                    if (!ins) return null
                    return (
                      <ul key={`${range.key}-${metric}`} className={styles.insights} style={MCOLOR[metric] as CSSProperties}>
                        <li><span>{range.bestLabel}</span><b>{ins.best.label}: {ins.fmt(ins.best.value)}</b></li>
                        <li><span>{range.avgLabel}</span><b>{ins.fmt(Math.round(ins.avg))}</b></li>
                        {ins.change !== null && (
                          <li><span>{ins.changeLabel}</span><b className={ins.change >= 0 ? styles.up : styles.down}>{ins.change >= 0 ? '+' : ''}{ins.change.toFixed(1)}%</b></li>
                        )}
                        {range.hasPartial ? (
                          <li className={styles.legend} title="Values are approximate"><i className={styles.swFull} />{range.unit === 'week' ? 'Full week' : 'Full month'}<i className={styles.swPartial} />{range.partialLabel ?? 'Partial month'}</li>
                        ) : null}
                      </ul>
                    )
                  })()}
                  <Chart metric={metric} range={range} />
                </Gate>
              </article>
            </div>
          </section>

          <div className={styles.mapErrRow}>
          <section className={styles.zone} aria-labelledby="map-h">
            <div className={styles.zoneHead}>
              <div className={styles.zoneTitleGroup}>
                <h2 id="map-h" className={styles.zoneTitle}>Station map</h2>
                <span className={styles.zoneSub}>Showing {mapPins.length} of {stations.total} stations</span>
              </div>
            </div>
            <div className={styles.mapCard}>
              <StationMapLive />
              <ul className={styles.mapLegend} aria-label="Map key">
                <li><svg width="14" height="14" viewBox="-11 -11 22 22" aria-hidden><circle r="9" fill="var(--good)" /><path d="M-4 0.5 L-1 3.5 L4.5 -3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>Online</li>
                <li><svg width="14" height="14" viewBox="-11 -11 22 22" aria-hidden><rect x="-7" y="-7" width="14" height="14" rx="2" transform="rotate(45)" fill="var(--bad)" /><path d="M-4 0 L4 0" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" /></svg>Offline</li>
              </ul>
            </div>
          </section>
          <ErrorsPanel errors={errors} state={slot('errors')} onRetry={onRetry} onOpen={setDetail} />
          </div>
        </div>
        </SidebarInset>
      </SidebarProvider>

      <DetailDrawer detail={detail} closing={closing} onClose={closeDetail} drawerRef={drawerRef} view={view} slot={slot} onRetry={onRetry} onlinePct={onlinePct} offlinePct={offlinePct} availPct={availPct} />
    </div>
  )
}

export default OpsDashboard
