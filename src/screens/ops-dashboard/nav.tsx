import {
  Activity, BatteryCharging, Building2, Car, ChartColumn, CreditCard, Landmark, Layers,
  LayoutDashboard, Plug, Receipt, ScrollText, Settings, SlidersHorizontal, Users,
} from 'lucide-react'
import styles from './OpsDashboard.module.css'

const ACRONYMS = /\b(EV|RFID)\b/
/** Acronyms render in small caps so they sit at body weight instead of shouting. */
export const navLabel = (label: string) =>
  label.split(ACRONYMS).map((part, i) => (i % 2 ? <span key={i} className={styles.acronym}>{part}</span> : part))

export const NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Charging stations', icon: Plug },
  { label: 'Energy storages', icon: BatteryCharging },
  { label: 'Sessions', icon: Activity },
  { label: 'Gridify', icon: Layers },
  { label: 'Financials', icon: Receipt },
  { label: 'EV', icon: Car },
  { label: 'Users', icon: Users },
  { label: 'RFID cards', icon: CreditCard },
  { label: 'Assets', icon: Landmark },
  { label: 'Organizations', icon: Building2 },
  { label: 'Statistics', icon: ChartColumn },
  { label: 'Integration settings', icon: Settings },
  { label: 'Technical settings', icon: SlidersHorizontal },
  { label: 'Logs', icon: ScrollText },
]
