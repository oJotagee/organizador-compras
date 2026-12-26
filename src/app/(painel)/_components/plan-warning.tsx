import { Button } from '@/components/ui/button'
import { BlockReasons } from './block-reasons'
import type { usePlanMeal } from './use-plan-meal'

export function PlanWarning({ planner }: { planner: ReturnType<typeof usePlanMeal> }) {
  return (
    <div role="alert" className="grid gap-4">
      <BlockReasons reasons={planner.reasons} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={planner.cancel}>
          Escolher outra
        </Button>
        <Button variant="destructive" disabled={planner.isPending} onClick={planner.confirm}>
          Pôr mesmo assim
        </Button>
      </div>
    </div>
  )
}
