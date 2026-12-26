import { expiryStatus } from './expiry'
import { fromDate } from './planned-meal'

type Item = { ingredientKey: string | null; expiresAt: Date | null }

export const expiringKeys = (pantry: Item[], today: string) =>
  pantry.flatMap(({ ingredientKey, expiresAt }) =>
    ingredientKey && expiresAt && expiryStatus(fromDate(expiresAt), today) === 'soon'
      ? ingredientKey
      : [],
  )
