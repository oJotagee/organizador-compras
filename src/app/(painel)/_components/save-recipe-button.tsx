'use client'

import { useMutation } from '@tanstack/react-query'
import { BookmarkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { saveCatalogRecipe, saveSuggestedRecipe } from '../_actions/save-recipe'

export function SaveRecipeButton(props: { slug: string } | { id: string }) {
  const save = useMutation({
    mutationFn: () =>
      unwrap('slug' in props ? saveCatalogRecipe(props.slug) : saveSuggestedRecipe(props.id)),
    onSuccess: () => toast.success('Salva nas suas receitas.'),
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button size="lg" disabled={save.isPending} onClick={() => save.mutate()}>
      <BookmarkIcon />
      {save.isPending ? 'Salvando...' : 'Salvar nas minhas receitas'}
    </Button>
  )
}
