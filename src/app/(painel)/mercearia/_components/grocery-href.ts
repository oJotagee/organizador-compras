export function groceryHref({ market = '', value = '' }: { market?: string; value?: string }) {
  const params = new URLSearchParams()

  if (market) params.set('mercado', market)
  if (value) params.set('valor', value)

  return params.size ? `/mercearia?${params}` : '/mercearia'
}
