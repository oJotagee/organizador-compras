import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'

import { NotFoundAnimation } from './_components/not-found-animation'

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="aspect-[900/440] w-full max-w-md" aria-hidden="true">
        <NotFoundAnimation />
      </div>
      <h1 className="mt-7 text-3xl font-bold tracking-tight text-balance">Essa página queimou</h1>
      <p className="mt-2.5 mb-7 max-w-[38ch] text-muted-foreground">
        O endereço não existe ou a receita foi apagada.
      </p>
      <Link href="/" className={buttonVariants()}>
        Voltar ao início
      </Link>
    </main>
  )
}
