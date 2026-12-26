import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { type PantryInput, type PantryItemView, pantrySchema } from './pantry-schema'

export function toPantryInput(item: PantryItemView | null): PantryInput {
  return {
    name: item?.name ?? '',
    quantity: item?.quantityText ?? '',
    expiresAt: item?.expiresAt ?? '',
  }
}

export function usePantryForm(item: PantryItemView | null) {
  return useForm<PantryInput>({
    resolver: zodResolver(pantrySchema),
    defaultValues: toPantryInput(item),
  })
}
