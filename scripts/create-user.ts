import { z } from 'zod'

import { hashPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'

const result = z
  .object({
    USER_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
    USER_PASSWORD: z.string().min(10).max(128),
  })
  .safeParse(process.env)

if (!result.success) {
  console.error('Preencha USER_EMAIL e USER_PASSWORD (mínimo de 10 caracteres) no .env.')

  process.exit(1)
}

const { USER_EMAIL: email, USER_PASSWORD: password } = result.data

const passwordHash = await hashPassword(password)

await prisma.user.upsert({
  where: { email },
  create: { email, passwordHash },
  update: { passwordHash, sessionVersion: { increment: 1 } },
})

await prisma.$disconnect()

console.log('Usuário salvo. Agora apague USER_PASSWORD do .env.')
