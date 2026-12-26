import { Skeleton } from '@/components/ui/skeleton'

import { PageContainer } from './page-container'

export function ListSkeleton() {
  return (
    <PageContainer>
      <div role="status" aria-label="Carregando">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="mt-6 h-12 w-full" />
        {Array.from({ length: 6 }, (_, index) => index).map((row) => (
          <div key={row} className="flex items-center gap-3.5 border-b py-3">
            <Skeleton className="size-15 shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="mt-2 h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    </PageContainer>
  )
}
