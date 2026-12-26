import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import type { ImportType } from './import-schema'

export function ImportFields({ type, linkHint }: { type: ImportType; linkHint: string }) {
  if (type === 'link') {
    return (
      <Field>
        <FieldLabel htmlFor="link">Link</FieldLabel>
        <Input
          id="link"
          name="link"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder={linkHint}
        />
      </Field>
    )
  }

  if (type === 'text') {
    return (
      <Field>
        <FieldLabel htmlFor="text">Texto da receita</FieldLabel>
        <Textarea
          id="text"
          name="text"
          className="min-h-52"
          placeholder="Cole aqui a legenda ou a receita inteira"
        />
      </Field>
    )
  }

  return (
    <Field>
      <FieldLabel htmlFor="photo">Foto ou print com a receita</FieldLabel>
      <Input
        id="photo"
        name="photo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="h-14 py-3 file:mr-3"
      />
    </Field>
  )
}
