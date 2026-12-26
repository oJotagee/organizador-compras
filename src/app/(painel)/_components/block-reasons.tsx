export function BlockReasons({ reasons }: { reasons: string[] }) {
  if (!reasons.length) return null

  return (
    <section aria-label="Não combina com suas preferências" className="rounded-2xl bg-card p-4">
      <p className="font-semibold text-destructive">Não combina com suas preferências</p>
      <ul className="mt-1 list-disc pl-5 text-sm">
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </section>
  )
}
