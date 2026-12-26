import Link from 'next/link'
import { cn } from '@/lib/utils'

const TABS = [
  { href: '/mercearia', label: 'Lista' },
  { href: '/mercearia/geladeira', label: 'Geladeira' },
] as const

export function GroceryTabs({ current }: { current: (typeof TABS)[number]['href'] }) {
  return (
    <nav aria-label="Mercearia" className="mb-6 flex gap-6 border-b">
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? 'page' : undefined}
          className={cn(
            '-mb-px flex h-11 items-center border-b-2 border-transparent font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            href === current && 'border-primary text-foreground',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
