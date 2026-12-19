import type { MatchDifficulty } from '../constants/match-difficulty'
import type { SupportedLanguage } from '../constants/supported-language'

export type ProblemStarterCode = Record<SupportedLanguage, string>

export interface ProblemTestCase {
  input: unknown[]
  expected: unknown
  hidden?: boolean
}

export interface Problem {
  id: string
  slug: string
  title: string
  difficulty: MatchDifficulty
  description: string
  constraints: string
  function_name: string
  starter_code: ProblemStarterCode
  test_cases: ProblemTestCase[]
  created_at: Date
}
