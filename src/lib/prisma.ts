import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '../../generated/prisma/client'
import { appEnv } from './env'

const globalForPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient }

function createClient() {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: appEnv().DATABASE_URL }) })
}

export const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
