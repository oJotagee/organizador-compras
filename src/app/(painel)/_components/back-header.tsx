import { ChevronLeftIcon } from 'lucide-react'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

export function BackHeader({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <header className="mb-7 flex items-center gap-3">
      <Link
        href={href}
        aria-label={label}
        className={buttonVariants({ variant: 'secondary', size: 'icon' })}
      >
        <ChevronLeftIcon />
      </Link>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
    </header>
  )
}
