'use client'

import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import type { ImportedRecipe } from '@/lib/import/recipe-draft'
import { shrinkPhoto } from '@/lib/shrink-photo'

import { importRecipe } from '../_actions/import-recipe'
import { ImportFields } from './import-fields'
import type { ImportType } from './import-schema'

type ImportFormProps = {
  type: ImportType
  linkHint: string
  onImported: (recipe: ImportedRecipe) => void
}

const ALL_TYPES: ImportType[] = ['link', 'text', 'photo']

async function readRecipe(formData: FormData) {
  const photo = formData.get('photo')

  if (photo instanceof File && photo.size) formData.set('photo', await shrinkPhoto(photo))

  return importRecipe(formData).catch(() => {
    throw new Error('Sem conexão com o servidor. Tente de novo.')
  })
}

function filledType(formData: FormData, fallback: ImportType): ImportType {
  const photo = formData.get('photo')

  if (photo instanceof File && photo.size) return 'photo'

  return String(formData.get('text') ?? '').trim() ? 'text' : fallback
}

export function ImportForm({ type, linkHint, onImported }: ImportFormProps) {
  const [types, setTypes] = useState([type])

  const read = useMutation({
    mutationFn: readRecipe,
    onSuccess: ({ data, error }) => {
      if (data) {
        toast.success('Receita lida. Confira antes de salvar.')

        return onImported(data)
      }

      if (error) toast.error(error.message)

      if (error?.suggestPaste) setTypes(ALL_TYPES)
    },
    onError: (error) => toast.error(error.message),
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    formData.set('type', filledType(formData, type))

    read.mutate(formData)
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid max-w-xl gap-5">
      {types.map((fields) => (
        <ImportFields key={fields} type={fields} linkHint={linkHint} />
      ))}
      <Button type="submit" size="lg" disabled={read.isPending}>
        {read.isPending ? 'Lendo a receita...' : 'Ler receita'}
      </Button>
      {read.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Separando ingredientes e passos. Você revisa tudo antes de salvar.
        </p>
      )}
    </form>
  )
}
