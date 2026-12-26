'use client'

import { Button } from '@/components/ui/button'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-balance">Algo deu errado</h1>
      <p className="mt-2.5 mb-7 max-w-[38ch] text-muted-foreground">
        Não foi possível carregar esta página. Seus dados continuam salvos.
      </p>
      <Button onClick={reset}>Tentar de novo</Button>
    </main>
  )
}
