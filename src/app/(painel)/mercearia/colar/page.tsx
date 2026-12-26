import type { Metadata } from 'next'
import { BackHeader } from '../../_components/back-header'
import { PageContainer } from '../../_components/page-container'
import { PasteForm } from './_components/paste-form'

export const metadata: Metadata = { title: 'Colar página do Cofesa' }

export default function PastePage() {
  return (
    <PageContainer>
      <BackHeader title="Colar página do Cofesa" href="/mercearia" label="Voltar para a lista" />
      <ol className="mb-6 grid max-w-prose list-decimal gap-2 pl-5 leading-relaxed">
        <li>
          Abra um departamento em{' '}
          <a
            href="https://www.loja.cofesa.com.br/departamentos"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-3"
          >
            loja.cofesa.com.br
          </a>{' '}
          e role até o fim.
        </li>
        <li>Selecione tudo com Ctrl+A e copie com Ctrl+C.</li>
        <li>Cole aqui e confira a contagem antes de salvar.</li>
      </ol>
      <PasteForm />
    </PageContainer>
  )
}
