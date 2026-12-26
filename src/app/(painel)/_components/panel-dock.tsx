'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { isPanelItemActive, PANEL_ITEMS } from '@/lib/panel-nav'
import { cn } from '@/lib/utils'

export function PanelDock() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Principal"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 md:hidden"
    >
      <ul className="pointer-events-auto mx-auto flex max-w-md gap-1 rounded-[1.75rem] bg-background/90 p-1.5 shadow-[0_6px_28px_rgb(43_33_29/0.16)] backdrop-blur-lg">
        {PANEL_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isPanelItemActive(href, pathname)

          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-13.5 flex-col items-center justify-center gap-0.5 rounded-[1.375rem] text-[0.6875rem] font-medium transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground',
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
