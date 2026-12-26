import { ChevronRightIcon, ListPlusIcon, LogOutIcon, SlidersHorizontalIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { getCurrentUser } from '@/lib/current-user'
import { UNSPLASH_HOME } from '@/lib/photo-url'

import { logout } from '../_actions/logout'
import { PageContainer } from '../_components/page-container'
import { PasswordForm } from './_components/password-form'

export const metadata: Metadata = { title: 'Conta' }

const LINKS = [
  {
    icon: SlidersHorizontalIcon,
    href: '/preferencias',
    label: 'Preferências',
    detail: 'Alergias, dias, refeições, mercados, orçamento e bebidas',
  },
  {
    icon: ListPlusIcon,
    href: '/conta/ingredientes',
    label: 'Meus ingredientes',
    detail: 'O que você criou além dos que já vêm prontos',
  },
]

export default async function AccountPage({ searchParams }: PageProps<'/conta'>) {
  const [user, { senha }] = await Promise.all([getCurrentUser(), searchParams])

  const changedAt = senha?.toString()

  return (
    <PageContainer>
      <h1 className="text-3xl font-bold tracking-tight">Conta</h1>
      <p className="mt-1 break-all text-muted-foreground">{user?.email}</p>
      <nav
        aria-label="Ajustes"
        className="mt-7 max-w-md divide-y overflow-hidden rounded-xl bg-card"
      >
        {LINKS.map(({ icon: Icon, href, label, detail }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-18 items-center gap-4 px-4 py-3.5 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-accent"
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{label}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">{detail}</span>
            </span>
            <ChevronRightIcon
              aria-hidden="true"
              className="size-5 shrink-0 text-muted-foreground"
            />
          </Link>
        ))}
      </nav>
      <section className="mt-9 max-w-md">
        <h2 className="mb-5 text-xl font-semibold tracking-tight">Trocar senha</h2>
        <PasswordForm key={changedAt} changedAt={changedAt} />
      </section>
      <section className="mt-10 max-w-md border-t pt-7">
        <h2 className="mb-2 text-xl font-semibold tracking-tight">Créditos das fotos</h2>
        <p className="text-sm text-muted-foreground">
          Fotos de ingredientes:{' '}
          <a
            href="https://www.themealdb.com"
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-3"
          >
            TheMealDB
          </a>
          , e fotos dos produtos no Tenda. Lula: Anagoria, CC BY-SA 4.0, Wikimedia Commons,
          recortada. Receitas do app: Wikimedia Commons, Flickr e Unsplash, com autor e licença em
          cada receita do Explorar. Receitas criadas pela IA:{' '}
          <a
            href={UNSPLASH_HOME}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-3"
          >
            Unsplash
          </a>
          , com o autor em cada receita.
        </p>
      </section>
      <form action={logout} className="mt-10 border-t pt-7">
        <Button type="submit" variant="secondary">
          <LogOutIcon />
          Sair
        </Button>
      </form>
    </PageContainer>
  )
}
