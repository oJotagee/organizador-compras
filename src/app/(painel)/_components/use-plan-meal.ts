'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { unwrap } from '@/lib/action-result'
import type { PlanMealInput } from '@/lib/planned-meal'
import { planMeal } from '../_actions/plan-meal'

type Choice = Omit<PlanMealInput, 'force'>

export function usePlanMeal(onDone: () => void) {
  const [blocked, setBlocked] = useState<{ choice: Choice; reasons: string[] } | null>(null)

  const save = useMutation({
    mutationFn: (input: PlanMealInput) => unwrap(planMeal(input)),
    onSuccess: ({ reasons }, { force, ...choice }) => {
      if (reasons.length) return setBlocked({ choice, reasons })

      setBlocked(null)

      toast.success('Refeição no cardápio.')

      onDone()
    },
    onError: (error) => toast.error(error.message),
  })

  return {
    reasons: blocked?.reasons ?? [],
    isPending: save.isPending,
    plan: (choice: Choice) => save.mutate({ ...choice, force: false }),
    confirm: () => blocked && save.mutate({ ...blocked.choice, force: true }),
    cancel: () => setBlocked(null),
  }
}
