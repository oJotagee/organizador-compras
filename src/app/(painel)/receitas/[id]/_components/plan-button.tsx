'use client'

import { CalendarPlusIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { MEALS, type Meal } from '@/lib/meals'
import { ChoiceChips } from '../../../_components/choice-chips'
import { PlanWarning } from '../../../_components/plan-warning'
import { usePlanMeal } from '../../../_components/use-plan-meal'

type PlanButtonProps = { recipeId: string; days: { value: string; label: string }[] }

export function PlanButton({ recipeId, days }: PlanButtonProps) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(days[0].value)
  const [meal, setMeal] = useState<Meal>('DINNER')
  const planner = usePlanMeal(() => setOpen(false))
  const id = useId()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="lg" variant="secondary" />}>
        <CalendarPlusIcon />
        Pôr no cardápio
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pôr no cardápio</DialogTitle>
          <DialogDescription>
            Se já houver uma refeição nesse horário, esta entra no lugar.
          </DialogDescription>
        </DialogHeader>
        {planner.reasons.length > 0 ? (
          <PlanWarning planner={planner} />
        ) : (
          <div className="grid gap-5">
            <div>
              <p id={`${id}-day`} className="mb-2 font-medium">
                Dia
              </p>
              <ChoiceChips
                options={days}
                value={[date]}
                onChange={(values) => setDate(values.at(-1) ?? date)}
                labelledBy={`${id}-day`}
              />
            </div>
            <div>
              <p id={`${id}-meal`} className="mb-2 font-medium">
                Refeição
              </p>
              <ChoiceChips
                options={MEALS}
                value={[meal]}
                onChange={(values) => setMeal(values.at(-1) ?? meal)}
                labelledBy={`${id}-meal`}
              />
            </div>
            <Button
              size="lg"
              disabled={planner.isPending}
              onClick={() => planner.plan({ recipeId, date, meal })}
            >
              {planner.isPending ? 'Salvando...' : 'Pôr no cardápio'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
