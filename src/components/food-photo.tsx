import Image from 'next/image'

import { photoSource } from '@/lib/photo-url'
import { cn } from '@/lib/utils'

type FoodPhotoProps = {
  name: string
  photo: string | null
  size: number
  className?: string
}

export function FoodPhoto({ name, photo, size, className }: FoodPhotoProps) {
  const style = { width: size, height: size }

  if (photo) {
    return (
      <Image
        {...photoSource(photo, size * 2)}
        alt=""
        width={size}
        height={size}
        style={style}
        className={cn('shrink-0 object-contain', className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        'grid shrink-0 place-items-center rounded-xl bg-card text-xl font-semibold text-muted-foreground',
        className,
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
