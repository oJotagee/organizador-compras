'use client'

import { LogOutIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { isPanelItemActive, PANEL_ITEMS } from '@/lib/panel-nav'

import { logout } from '../_actions/logout'

const ITEM =
  'h-11.5 gap-3 rounded-xl px-3.5 text-[0.9375rem] font-medium data-active:bg-primary data-active:text-primary-foreground [&_svg]:size-5'

export function PanelSidebar() {
  const pathname = usePathname()

  const { isMobile } = useSidebar()

  if (isMobile) return null

  return (
    <Sidebar>
      <SidebarHeader className="px-7 pt-7 pb-6">
        <p className="text-lg font-bold tracking-tight text-foreground">Compras da semana</p>
      </SidebarHeader>
      <SidebarContent className="px-4">
        <nav aria-label="Principal">
          <SidebarMenu>
            {PANEL_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isPanelItemActive(href, pathname)

              return (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    isActive={active}
                    className={ITEM}
                    render={<Link href={href} aria-current={active ? 'page' : undefined} />}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <form action={logout}>
          <SidebarMenuButton type="submit" className={ITEM}>
            <LogOutIcon aria-hidden="true" />
            <span>Sair</span>
          </SidebarMenuButton>
        </form>
      </SidebarFooter>
    </Sidebar>
  )
}
