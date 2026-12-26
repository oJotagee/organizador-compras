'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { swapMeal } from '../_actions/swap-meal'

type ExpensiveMealsProps = { meals: { id: string; title: string; detail: string }[] }

export function ExpensiveMeals({ meals }: ExpensiveMealsProps) {
  const swap = useMutation({
    mutationFn: (id: string) => unwrap(swapMeal(id, true)),
    onSuccess: () => toast.success('Refeição trocada por uma mais barata.'),
    onError: (error) => toast.error(error.message),
  })

  return (
    <section className="mt-7 max-w-2xl">
      <h2 className="text-xl font-semibold tracking-tight">Trocar as mais caras</h2>
      <ul>
        {meals.map(({ id, title, detail }) => (
          <li key={id} className="flex items-center justify-between gap-3 border-b py-3">
            <span className="min-w-0">
              <span className="block font-medium break-words">{title}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">{detail}</span>
            </span>
            <Button
              variant="secondary"
              aria-label={`Trocar ${title} por uma mais barata`}
              disabled={swap.isPending}
              onClick={() => swap.mutate(id)}
            >
              {swap.isPending && swap.variables === id ? 'Um instante...' : 'Trocar'}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
