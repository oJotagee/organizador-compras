'use client'

import { CheckIcon } from 'lucide-react'
import { useState } from 'react'

import type { RecipeDetail } from '../../_data-access/get-recipe'

export function StepList({ steps }: { steps: RecipeDetail['steps'] }) {
  const [done, setDone] = useState<string[]>([])

  const toggle = (id: string) =>
    setDone((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight">Modo de preparo</h2>
      <ol className="mt-1">
        {steps.map(({ id, text }, index) => (
          <li key={id} className="border-b">
            <button
              type="button"
              aria-pressed={done.includes(id)}
              onClick={() => toggle(id)}
              className="group grid w-full grid-cols-[1.5rem_1fr_auto] gap-3 rounded-xl py-3.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="font-semibold text-muted-foreground">{index + 1}</span>
              <span className="leading-relaxed break-words whitespace-pre-line group-aria-pressed:text-muted-foreground">
                {text}
              </span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-input text-transparent transition-colors duration-200 group-aria-pressed:border-primary group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground">
                <CheckIcon aria-hidden="true" strokeWidth={3} className="size-4" />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
