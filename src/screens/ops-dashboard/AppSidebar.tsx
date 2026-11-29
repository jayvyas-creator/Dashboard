import { Zap } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/organisms/Sidebar'
import styles from './OpsDashboard.module.css'
import { NAV, navLabel } from './nav'

export function AppSidebar() {
  return (
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip="EVES" asChild>
                  <a href="#" onClick={(e) => e.preventDefault()} aria-label="EVES home">
                    <span className={styles.brandMark}>
                      <Zap size={16} strokeWidth={2.4} />
                    </span>
                    <span className={styles.brandName}>EVES</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu aria-label="Primary">
                  {NAV.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      {active ? (
                        <SidebarMenuButton className={styles.navRow} isActive tooltip={label} asChild>
                          <a href="#" onClick={(e) => e.preventDefault()} aria-current="page">
                            <Icon size={16} strokeWidth={1.8} />
                            <span>{navLabel(label)}</span>
                          </a>
                        </SidebarMenuButton>
                      ) : (
                        <SidebarMenuButton className={`${styles.navSoon} ${styles.navRow}`} tooltip={`${label}, coming soon`} aria-disabled="true" tabIndex={-1}>
                          <Icon size={16} strokeWidth={1.8} />
                          <span>{navLabel(label)}</span>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
  )
}
