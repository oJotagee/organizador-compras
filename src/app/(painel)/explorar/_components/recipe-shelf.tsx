'use client'

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { photoSource } from '@/lib/photo-url'
import type { ExploreCard } from '../_data-access/get-explore'

export function RecipeShelf({ title, cards }: { title: string; cards: ExploreCard[] }) {
  const list = useRef<HTMLUListElement>(null)

  const move = (direction: 1 | -1) =>
    list.current?.scrollBy({ left: direction * list.current.clientWidth * 0.8 })

  return (
    <section aria-label={title} className="mt-8">
      <header className="flex min-h-11 items-center justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <div
          className={cards.length > 4 ? 'hidden gap-2 md:flex' : 'hidden gap-2 md:flex xl:hidden'}
        >
          <Button
            variant="secondary"
            size="icon"
            aria-label={`Voltar em ${title}`}
            onClick={() => move(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label={`Avançar em ${title}`}
            onClick={() => move(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </header>
      <ul
        ref={list}
        className="-mx-5 mt-2 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 [scrollbar-width:none] pt-1 pb-2 motion-safe:scroll-smooth md:-mx-1 md:scroll-px-1 md:px-1"
      >
        {cards.map(({ href, title: name, photo, minutes, warning }) => (
          <li key={href} className="w-40 shrink-0 snap-start md:w-48">
            <Link
              href={href}
              className="block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {photo ? (
                <Image
                  {...photoSource(photo, 480)}
                  alt=""
                  width={384}
                  height={288}
                  sizes="12rem"
                  className="aspect-4/3 w-full rounded-2xl bg-card object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid aspect-4/3 w-full place-items-center rounded-2xl bg-card text-3xl font-semibold text-muted-foreground"
                >
                  {name.charAt(0)}
                </span>
              )}
              <span className="mt-2 line-clamp-2 leading-snug font-medium break-words">{name}</span>
              {minutes && (
                <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">
                  {minutes} min
                </span>
              )}
              {warning && (
                <span className="mt-0.5 line-clamp-2 text-[0.8125rem] text-destructive">
                  {warning}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
