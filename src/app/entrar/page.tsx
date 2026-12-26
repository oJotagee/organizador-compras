import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { getCurrentUser } from '@/lib/current-user'

import { LoginForm } from './_components/login-form'

export const metadata: Metadata = { title: 'Entrar' }

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/inicio')

  return (
    <>
      <header className="border-b px-5 py-5 sm:px-8">
        <p className="font-bold tracking-tight">Compras da semana</p>
      </header>
      <main className="grid flex-1 place-items-center px-5 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold tracking-tight text-balance">Bem-vindo de volta.</h1>
          <p className="mt-3 mb-9 text-muted-foreground">
            Entre para ver suas receitas e o que há na geladeira.
          </p>
          <LoginForm />
        </div>
      </main>
    </>
  )
}
