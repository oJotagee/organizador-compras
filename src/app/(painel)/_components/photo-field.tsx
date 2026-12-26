'use client'

import { useMutation } from '@tanstack/react-query'
import { CameraIcon } from 'lucide-react'
import Image from 'next/image'
import { useId } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { photoSource } from '@/lib/photo-url'
import { shrinkPhoto } from '@/lib/shrink-photo'
import { cn } from '@/lib/utils'

import { uploadPhoto } from '../_actions/upload-photo'

type PhotoForm = { photoUrl: string | null }

type PhotoFieldProps = { alt: string; onPendingChange: (pending: boolean) => void }

export function PhotoField({ alt, onPendingChange }: PhotoFieldProps) {
  const id = useId()

  const { control, setValue } = useFormContext<PhotoForm>()

  const photoUrl = useWatch({ control, name: 'photoUrl' })

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()

      formData.set('photo', await shrinkPhoto(file))

      return unwrap(uploadPhoto(formData))
    },
    onMutate: () => onPendingChange(true),
    onSuccess: ({ url }) => {
      setValue('photoUrl', url, { shouldDirty: true })

      toast.success('Foto enviada.')
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => onPendingChange(false),
  })

  return (
    <div className="flex items-center gap-4">
      {photoUrl ? (
        <Image
          {...photoSource(photoUrl, 240)}
          alt={alt}
          width={112}
          height={112}
          className="size-28 rounded-2xl object-cover"
        />
      ) : (
        <span className="grid size-28 place-items-center rounded-2xl bg-card text-muted-foreground">
          <CameraIcon aria-hidden="true" className="size-7" />
        </span>
      )}
      <div className="grid justify-items-start gap-2">
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={upload.isPending}
          className="peer sr-only"
          onChange={({ target }) => {
            const file = target.files?.[0]

            if (file) upload.mutate(file)

            target.value = ''
          }}
        />
        <label
          htmlFor={id}
          className={cn(
            buttonVariants({ variant: 'secondary' }),
            'cursor-pointer peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50',
          )}
        >
          {upload.isPending ? 'Enviando...' : photoUrl ? 'Trocar foto' : 'Escolher foto'}
        </label>
        {photoUrl && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setValue('photoUrl', null, { shouldDirty: true })}
          >
            Remover foto
          </Button>
        )}
      </div>
    </div>
  )
}
