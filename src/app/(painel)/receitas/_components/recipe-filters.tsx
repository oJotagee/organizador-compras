import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { type RecipeFilters as Filters, recipesHref } from '@/lib/recipe-list'

import { FolderDialog } from './folder-dialog'

type RecipeFiltersProps = { filters: Filters; folders: { id: string; name: string }[] }

export function RecipeFilters({ filters, folders }: RecipeFiltersProps) {
  const { folderId, lunchbox } = filters

  const links = [
    {
      label: 'Todas',
      active: !folderId && !lunchbox,
      href: recipesHref({ search: filters.search }),
    },
    {
      label: 'Marmita',
      active: Boolean(lunchbox),
      href: recipesHref({ ...filters, lunchbox: !lunchbox }),
    },
    ...folders.map(({ id, name }) => ({
      label: name,
      active: id === folderId,
      href: recipesHref({ ...filters, folderId: id === folderId ? undefined : id }),
    })),
  ]

  return (
    <nav
      aria-label="Filtrar receitas"
      className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
    >
      {links.map(({ label, active, href }) => (
        <Link
          key={href + label}
          href={href}
          scroll={false}
          aria-current={active ? 'true' : undefined}
          className={buttonVariants({
            variant: active ? 'default' : 'secondary',
            className: 'shrink-0 font-medium',
          })}
        >
          {label}
        </Link>
      ))}
      <FolderDialog />
    </nav>
  )
}
