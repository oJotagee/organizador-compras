export const LOGIN_WINDOW_MS = 15 * 60_000

const MAX_FAILURES = 5

export function isLoginBlocked(failures: Date[], now: Date) {
  const recent = failures.filter((date) => now.getTime() - date.getTime() < LOGIN_WINDOW_MS)

  return recent.length >= MAX_FAILURES
}
