import { Button } from '@/components/ui/button'

type ChoiceChipsProps<T extends string | number> = {
  options: readonly { value: T; label: string }[]
  value: T[]
  onChange: (value: T[]) => void
  labelledBy: string
}

export function ChoiceChips<T extends string | number>(props: ChoiceChipsProps<T>) {
  const { options, value, onChange, labelledBy } = props

  const toggle = (option: T) =>
    onChange(
      value.includes(option) ? value.filter((other) => other !== option) : [...value, option],
    )

  return (
    <fieldset aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = value.includes(option.value)

        return (
          <Button
            key={option.value}
            type="button"
            variant={isSelected ? 'default' : 'secondary'}
            aria-pressed={isSelected}
            className="font-medium"
            onClick={() => toggle(option.value)}
          >
            {option.label}
          </Button>
        )
      })}
    </fieldset>
  )
}
