'use client'

import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps } from 'react'
import { useMemo } from 'react'

import { FoodPhoto } from '@/components/food-photo'
import { Input } from '@/components/ui/input'
import { type IngredientOption, ingredientOptions, matchesOption } from '@/lib/ingredient-options'
import type { CustomIngredient } from '@/lib/ingredients'

type IngredientInputProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'list'> & {
  value: string
  onChange: (value: string) => void
  custom: CustomIngredient[]
}

export function IngredientInput({ value, onChange, custom, ...props }: IngredientInputProps) {
  const groups = useMemo(() => ingredientOptions(custom), [custom])

  return (
    <Autocomplete.Root
      items={groups}
      value={value}
      onValueChange={onChange}
      itemToStringValue={({ name }: IngredientOption) => name}
      filter={matchesOption}
      openOnInputClick
    >
      <Autocomplete.Input render={<Input {...props} />} />

      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={4} className="isolate z-50">
          <Autocomplete.Popup className="max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto overscroll-contain rounded-xl bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
            <Autocomplete.Empty className="px-4 py-3 text-sm text-muted-foreground empty:hidden">
              Não está na listagem. Pode escrever o nome assim mesmo.
            </Autocomplete.Empty>

            <Autocomplete.List>
              {({ label, items }: (typeof groups)[number]) => (
                <Autocomplete.Group key={label} items={items}>
                  <Autocomplete.GroupLabel className="px-3 pt-3 pb-1 text-[0.8125rem] font-semibold text-muted-foreground">
                    {label}
                  </Autocomplete.GroupLabel>

                  <Autocomplete.Collection>
                    {(item: IngredientOption) => (
                      <Autocomplete.Item
                        key={item.name}
                        value={item}
                        className="flex min-h-11 cursor-default items-center gap-3 px-3 py-1.5 outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                      >
                        <FoodPhoto name={item.name} photo={item.photo} size={36} />

                        <span className="min-w-0 break-words">{item.name}</span>
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  )
}
