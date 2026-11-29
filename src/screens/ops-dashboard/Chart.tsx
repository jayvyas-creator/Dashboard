import type { CSSProperties } from 'react'
import styles from './OpsDashboard.module.css'
import { rangeInsights } from './ranges'
import type { Metric, RangeView } from './ranges'

export const MCOLOR: Record<Metric, Record<string, string>> = {
  fees: { '--m': '#35746e', '--m-soft': '#e6f3f1', '--m-mid': '#aec7c5' },
  sessions: { '--m': '#684bd8', '--m-soft': '#f0edfb', '--m-mid': '#c3b7ef' },
  energy: { '--m': '#b55d26', '--m-soft': '#f8efe9', '--m-mid': '#e1bea8' },
}

function niceCeil(max: number) {
  if (!(max > 0)) return 1
  const step = Math.pow(10, Math.floor(Math.log10(max)))
  const unit = max / step > 5 ? step * 2 : step
  return Math.ceil(max / unit) * unit
}

export function Chart({ metric, range }: { metric: Metric; range: RangeView }) {
  const { series, fmt } = range.metrics[metric]
  const peak = Math.max(...series.map((p) => p.value))
  // Round gridline steps (1, 2, 2.5, 5 x 10^k) with 3 to 5 intervals, so labels never read 225 or 75.
  const steps = Array.from({ length: 8 }, (_, k) => [1, 2, 2.5, 5].map((m) => m * Math.pow(10, k))).flat()
  const step = steps.find((st) => Math.ceil(peak / st) <= 5) ?? niceCeil(peak) / 4
  const intervals = Math.max(3, Math.ceil(peak / step))
  const top = step * intervals
  const ticks = Array.from({ length: intervals + 1 }, (_, i) => Math.round((intervals - i) * step * 100) / 100)
  const short = (n: number) => (n >= 1000 ? `${n / 1000}K` : String(n))
  const ins = rangeInsights(range, metric)
  const n = series.length

  return (
    <div className={styles.chart} style={MCOLOR[metric] as CSSProperties}>
      {metric === 'energy' && <span className={styles.yUnit}>kWh</span>}
      <div className={styles.yAxis}>
        {ticks.map((t, i) => (
          <span key={i}>{metric === 'fees' ? '$' : ''}{short(t)}</span>
        ))}
      </div>
      <div className={styles.plot}>
        <div className={styles.grid}>
          {ticks.map((_t, i) => (
            <i key={i} />
          ))}
        </div>
        <div
          className={`${styles.bars} ${range.dense ? styles.barsDense : ''}`}
          key={`${range.key}-${metric}`}
          onMouseEnter={(e) => { const el = e.currentTarget; window.clearTimeout(Number(el.dataset.warmTimer)); el.dataset.warmTimer = String(window.setTimeout(() => { el.dataset.warm = '' }, 250)) }}
          onMouseLeave={(e) => { const el = e.currentTarget; window.clearTimeout(Number(el.dataset.warmTimer)); delete el.dataset.warm }}
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {series.map((p, idx) => {
            const cls = p.partial ? styles.barPartial : styles.bar
            return (
              <div key={p.key} className={`${styles.barCol} ${idx < 2 ? styles.tipStart : idx > n - 3 ? styles.tipEnd : ''} ${p.value / top > 0.7 ? styles.tipIn : ''}`} style={{ '--i': idx } as CSSProperties} tabIndex={0} aria-label={`${p.full}: ${fmt(p.value)}${p.partial ? ' (partial month)' : ''}`}>
                <div className={styles.barSlot}>
                  {ins && <i className={styles.avgLine} style={{ bottom: `${(ins.avg / top) * 100}%` }} />}
                  <div className={cls} style={{ height: `${(p.value / top) * 100}%` }}>
                    {!range.dense && <span className={styles.barVal}>{fmt(p.value)}</span>}
                    <span className={styles.barTip} role="tooltip">
                      <small>{p.full}{p.partial ? ', partial' : ''}</small>
                      <b>{fmt(p.value)}</b>
                    </span>
                  </div>
                </div>
                <span className={styles.barLabel}>{(range.dense && n > 24 && p.label.length < 4 && (idx % 2 === 1 || (series[idx - 1]?.label.length ?? 0) >= 4 || (series[idx + 1]?.label.length ?? 0) >= 4)) || (range.unit === 'week' && n > 8 && idx % 2 === 1) ? '' : p.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
