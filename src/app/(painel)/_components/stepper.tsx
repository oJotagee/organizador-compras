import { MinusIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

type StepperProps = {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={`Menos ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon />
      </Button>
      <output aria-label={label} className="min-w-10 text-center font-semibold tabular-nums">
        {value}
      </output>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={`Mais ${label}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon />
      </Button>
    </div>
  )
}
