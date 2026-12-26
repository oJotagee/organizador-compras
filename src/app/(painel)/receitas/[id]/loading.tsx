import { Skeleton } from '@/components/ui/skeleton'

import { PageContainer } from '../../_components/page-container'

export default function Loading() {
  return (
    <PageContainer>
      <div role="status" aria-label="Carregando">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="mt-4 aspect-4/3 w-full rounded-3xl md:aspect-[21/9]" />
        <Skeleton className="mt-6 h-9 w-2/3" />
        <Skeleton className="mt-3 h-4 w-1/3" />
        <Skeleton className="mt-8 h-64 w-full" />
      </div>
    </PageContainer>
  )
}
