'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { Input } from '@/components/ui/input'
import { type RecipeFilters, recipesHref } from '@/lib/recipe-list'

const DEBOUNCE_MS = 250

export function RecipeSearch({ filters }: { filters: RecipeFilters }) {
  const router = useRouter()

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleChange(search: string) {
    clearTimeout(timer.current)

    timer.current = setTimeout(
      () => router.replace(recipesHref({ ...filters, search }), { scroll: false }),
      DEBOUNCE_MS,
    )
  }

  return (
    <Input
      type="search"
      defaultValue={filters.search}
      onChange={(event) => handleChange(event.target.value)}
      placeholder="Buscar receita"
      aria-label="Buscar receita"
      className="mt-4"
    />
  )
}
