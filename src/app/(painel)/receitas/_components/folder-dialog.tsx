'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { FolderPlusIcon } from 'lucide-react'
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

import { createFolder } from '../_actions/create-folder'
import { type FolderInput, folderSchema } from './folder-schema'

export function FolderDialog() {
  const [open, setOpen] = useState(false)

  const form = useForm<FolderInput>({
    resolver: zodResolver(folderSchema),
    defaultValues: { name: '' },
  })

  const create = useMutation({
    mutationFn: (values: FolderInput) => unwrap(createFolder(values)),
    onSuccess: () => {
      form.reset()

      setOpen(false)

      toast.success('Pasta criada.')
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="shrink-0 font-medium" />}>
        <FolderPlusIcon />
        Nova pasta
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova pasta</DialogTitle>
          <DialogDescription>
            Você escolhe a pasta ao criar ou editar uma receita.
          </DialogDescription>
        </DialogHeader>
        <form
          method="post"
          onSubmit={form.handleSubmit((values) => create.mutate(values))}
          noValidate
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="folder-name">Nome</FieldLabel>
                  <Input
                    {...field}
                    id="folder-name"
                    placeholder="Dia a dia"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Criando...' : 'Criar pasta'}
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
