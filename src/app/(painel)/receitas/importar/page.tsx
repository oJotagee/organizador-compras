import type { Metadata } from 'next'

import { BackHeader } from '../../_components/back-header'
import { PageContainer } from '../../_components/page-container'
import { getCustomIngredients } from '../../_data-access/get-custom-ingredients'
import { ImportFlow } from '../_components/import-flow'
import { getFolders } from '../_data-access/get-folders'

export const metadata: Metadata = { title: 'Importar receita' }

export const maxDuration = 120

const MODES = {
  rede: { type: 'link', title: 'Link de rede social', hint: 'https://www.instagram.com/reel/...' },
  site: { type: 'link', title: 'Link de site', hint: 'https://...' },
  texto: { type: 'text', title: 'Colar texto', hint: '' },
  foto: { type: 'photo', title: 'Foto ou print', hint: '' },
} as const

const isMode = (value: unknown): value is keyof typeof MODES =>
  typeof value === 'string' && Object.hasOwn(MODES, value)

export default async function ImportRecipePage({ searchParams }: PageProps<'/receitas/importar'>) {
  const { tipo } = await searchParams

  const mode = isMode(tipo) ? tipo : 'rede'

  const { type, title, hint } = MODES[mode]

  const [folders, custom] = await Promise.all([getFolders(), getCustomIngredients()])

  return (
    <PageContainer>
      <BackHeader title={title} href="/receitas" label="Voltar para Receitas" />
      <ImportFlow
        key={mode}
        type={type}
        linkHint={hint}
        submissionId={crypto.randomUUID()}
        folders={folders}
        custom={custom}
      />
    </PageContainer>
  )
}
