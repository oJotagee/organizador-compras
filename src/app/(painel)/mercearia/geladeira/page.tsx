import type { Metadata } from 'next'
import { todayInSaoPaulo } from '@/lib/expiry'
import { PageContainer } from '../../_components/page-container'
import { getCustomIngredients } from '../../_data-access/get-custom-ingredients'
import { GroceryTabs } from '../_components/grocery-tabs'
import { PantryList } from '../_components/pantry-list'
import { getPantryItems } from '../_data-access/get-pantry-items'

export const metadata: Metadata = { title: 'Geladeira' }

export default async function PantryPage() {
  const [items, custom] = await Promise.all([getPantryItems(), getCustomIngredients()])

  return (
    <PageContainer>
      <GroceryTabs current="/mercearia/geladeira" />
      <PantryList items={items} custom={custom} today={todayInSaoPaulo(new Date())} />
    </PageContainer>
  )
}
