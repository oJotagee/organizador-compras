'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { unwrap } from '@/lib/action-result'
import type { CustomIngredient } from '@/lib/ingredients'
import { IngredientInput } from '../../_components/ingredient-input'
import { addItem } from '../_actions/add-item'
import { type ExtraInput, extraSchema } from './shopping-schema'

const FIELDS = [
  { name: 'name', label: 'Nome', placeholder: 'Café' },
  { name: 'quantity', label: 'Quantidade (opcional)', placeholder: '500 g ou 2 un' },
] as const

export function AddItemButton({ custom }: { custom: CustomIngredient[] }) {
  const [open, setOpen] = useState(false)

  const form = useForm<ExtraInput>({
    resolver: zodResolver(extraSchema),
    defaultValues: { name: '', quantity: '' },
  })

  const save = useMutation({
    mutationFn: (values: ExtraInput) => unwrap(addItem(values)),
    onSuccess: () => {
      toast.success('Item na lista.')

      form.reset()

      setOpen(false)
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Adicionar
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar à lista</DialogTitle>
          <DialogDescription>Entra na lista mesmo que já tenha na geladeira.</DialogDescription>
        </DialogHeader>
        <form
          method="post"
          noValidate
          onSubmit={form.handleSubmit((values) => save.mutate(values))}
        >
          <FieldGroup>
            {FIELDS.map(({ name, label, placeholder }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`extra-${name}`}>{label}</FieldLabel>
                    {name === 'name' ? (
                      <IngredientInput
                        {...field}
                        id={`extra-${name}`}
                        placeholder={placeholder}
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                        custom={custom}
                      />
                    ) : (
                      <Input
                        {...field}
                        id={`extra-${name}`}
                        placeholder={placeholder}
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                      />
                    )}
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            ))}
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Salvando...' : 'Adicionar'}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
