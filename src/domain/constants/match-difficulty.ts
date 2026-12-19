export const MATCH_DIFFICULTY_DURATION_SECONDS = {
  Easy: 15 * 60, // 15m
  Medium: 25 * 60, // 25m
  Hard: 40 * 60, // 40m
} as const

export type MatchDifficulty = keyof typeof MATCH_DIFFICULTY_DURATION_SECONDS
