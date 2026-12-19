import type { SupportedLanguage } from '../constants/supported-language'

export interface MatchPlayer {
  id: string
  match_id: string
  user_id: string
  passed_tests: number
  total_tests: number
  last_code?: string | null
  language?: SupportedLanguage | null
  solved_at?: Date | null
  joined_at: Date
}
