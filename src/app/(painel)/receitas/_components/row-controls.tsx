import { ArrowDownIcon, ArrowUpIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

type RowControlsProps = {
  label: string
  index: number
  total: number
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
}

export function RowControls({ label, index, total, onMove, onRemove }: RowControlsProps) {
  const position = `${label} ${index + 1}`

  return (
    <div className="flex">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === 0}
        aria-label={`Subir ${position}`}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUpIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={index === total - 1}
        aria-label={`Descer ${position}`}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDownIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={total === 1}
        aria-label={`Remover ${position}`}
        onClick={() => onRemove(index)}
      >
        <XIcon />
      </Button>
    </div>
  )
}
