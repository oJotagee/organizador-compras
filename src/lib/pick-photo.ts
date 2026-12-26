type Photo = { id: string; description: string }

const GENERIC = new Set(['and', 'dish', 'food', 'meal', 'plate', 'served', 'the', 'with'])

const toWords = (text: string) =>
  (text.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((word) => !GENERIC.has(word))

export function pickPhoto<T extends Photo>(photos: T[], query: string, used: Set<string>) {
  const wanted = new Set(toWords(query))

  return (
    photos
      .filter(({ id }) => !used.has(id))
      .map((photo) => ({
        photo,
        score: new Set(toWords(photo.description).filter((word) => wanted.has(word))).size,
      }))
      .filter(({ score }) => score > 0)
      .toSorted((a, b) => b.score - a.score)
      .at(0)?.photo ?? null
  )
}
