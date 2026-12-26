import { redirect } from 'next/navigation'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getCurrentUser } from '@/lib/current-user'

import { PanelDock } from './_components/panel-dock'
import { PanelSidebar } from './_components/panel-sidebar'

export default async function PanelLayout({ children }: LayoutProps<'/'>) {
  const user = await getCurrentUser()

  if (!user) redirect('/entrar')

  return (
    <SidebarProvider>
      <PanelSidebar />
      <SidebarInset className="min-w-0 pb-[calc(env(safe-area-inset-bottom)+6.5rem)] md:pb-0">
        {children}
      </SidebarInset>
      <PanelDock />
    </SidebarProvider>
  )
}
