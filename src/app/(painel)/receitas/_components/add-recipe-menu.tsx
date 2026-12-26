import { CameraIcon, GlobeIcon, LinkIcon, PencilIcon, PlusIcon, TextIcon } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const OPTIONS = [
  { href: '/receitas/importar?tipo=rede', label: 'Link de rede social', icon: LinkIcon },
  { href: '/receitas/importar?tipo=site', label: 'Link de site', icon: GlobeIcon },
  { href: '/receitas/importar?tipo=texto', label: 'Colar texto', icon: TextIcon },
  { href: '/receitas/importar?tipo=foto', label: 'Foto ou print', icon: CameraIcon },
  { href: '/receitas/nova', label: 'Criar do zero', icon: PencilIcon },
]

export function AddRecipeMenu() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>
        <PlusIcon />
        Adicionar
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 gap-0 p-1.5">
        <nav aria-label="Formas de adicionar uma receita">
          {OPTIONS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex h-12 items-center gap-3 rounded-lg px-3 text-[0.9375rem] outline-none hover:bg-card focus-visible:bg-card"
            >
              <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
              {label}
            </Link>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  )
}
