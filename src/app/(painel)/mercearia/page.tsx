import { ClipboardPasteIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { parseMoney } from '@/lib/money'
import { PageContainer } from '../_components/page-container'
import { getCustomIngredients } from '../_data-access/get-custom-ingredients'
import { AddItemButton } from './_components/add-item-button'
import { BoughtList } from './_components/bought-list'
import { BudgetForm } from './_components/budget-form'
import { GroceryTabs } from './_components/grocery-tabs'
import { LastRun } from './_components/last-run'
import { MarketFilter } from './_components/market-filter'
import { OwnedList } from './_components/owned-list'
import { PriceFinder } from './_components/price-finder'
import { ShoppingSections } from './_components/shopping-sections'
import { ShoppingTotal } from './_components/shopping-total'
import { getShopping } from './_data-access/get-shopping'

export const metadata: Metadata = { title: 'Mercearia' }

export const maxDuration = 60

export default async function GroceryPage({ searchParams }: PageProps<'/mercearia'>) {
  const [{ mercado, valor }, custom] = await Promise.all([searchParams, getCustomIngredients()])
  const market = mercado?.toString() ?? ''
  const value = valor?.toString().trim().slice(0, 20) ?? ''
  const shopping = await getShopping(market, parseMoney(value))
  const { groups, budget, owned, bought, missing, total, byMarket, count } = shopping

  return (
    <PageContainer>
      <GroceryTabs current="/mercearia" />
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Lista</h1>
        <AddItemButton custom={custom} />
      </header>
      {count > 0 ? (
        <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-14">
          <aside className="grid content-start gap-4 lg:order-2">
            <BudgetForm value={value} market={market} budget={budget} />
            <ShoppingTotal total={total} missing={missing} byMarket={byMarket} />
            {missing > 0 && <PriceFinder />}
            <LastRun />
            <Link
              href="/mercearia/colar"
              className={buttonVariants({ variant: 'secondary', className: 'justify-self-start' })}
            >
              <ClipboardPasteIcon />
              Colar página do Cofesa
            </Link>
          </aside>
          <div>
            <MarketFilter current={market} budget={value} />
            {groups.every(({ sections }) => sections.length === 0) && (
              <p role="status" className="text-muted-foreground">
                Nenhum item aqui.
              </p>
            )}
            {groups.map((group) => (
              <ShoppingSections key={group.title} {...group} />
            ))}
          </div>
        </div>
      ) : (
        <Empty className="mt-10">
          <EmptyHeader>
            <EmptyTitle>Nada para comprar</EmptyTitle>
            <EmptyDescription>
              Gere a semana no Início ou adicione um item. O que já está na geladeira não entra.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/inicio" className={buttonVariants()}>
              Ir para o Início
            </Link>
          </EmptyContent>
        </Empty>
      )}
      <OwnedList items={owned} />

      <BoughtList items={bought} />
    </PageContainer>
  )
}
