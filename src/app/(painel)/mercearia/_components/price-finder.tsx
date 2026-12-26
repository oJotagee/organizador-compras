'use client'

import { useEffect, useState } from 'react'
import { unwrap } from '@/lib/action-result'
import { findPrices } from '../_actions/find-prices'

export function PriceFinder() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    let isActive = true

    async function search() {
      setMessage('Buscando preços...')

      try {
        while (isActive) {
          const { remaining, failed } = await unwrap(findPrices())

          if (!isActive) return

          if (failed.length) return setMessage(`Sem resposta agora: ${failed.join(' e ')}.`)

          if (!remaining) return setMessage('')
        }
      } catch (error) {
        if (isActive) setMessage(error instanceof Error ? error.message : '')
      }
    }

    search()

    return () => {
      isActive = false
    }
  }, [])

  return (
    <p role="status" className="text-sm text-muted-foreground empty:hidden">
      {message}
    </p>
  )
}
