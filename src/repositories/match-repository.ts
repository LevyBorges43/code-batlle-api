import type { MatchDifficulty } from '../domain/constants/match-difficulty'
import type { SupportedLanguage } from '../domain/constants/supported-language'
import type {
  Match,
  MatchEndReason,
  MatchMode,
  MatchStatus,
} from '../domain/entities/match'
import type { MatchPlayer } from '../domain/entities/match-player'

export interface MatchWithPlayers extends Match {
  players: MatchPlayer[]
}

export interface CreateMatchData {
  mode: MatchMode
  difficulty: MatchDifficulty
  duration_seconds: number
  problem_id: string
  started_at: Date
  ended_at: Date
  status?: MatchStatus
  player_ids: string[]
  total_tests?: number
}

export interface UpdateMatchStatusData {
  status: MatchStatus
  end_reason?: MatchEndReason | null
  winner_id?: string | null
  finished_at?: Date | null
}

export interface UpdateMatchPlayerProgressData {
  match_id: string
  user_id: string
  passed_tests?: number
  total_tests?: number
  last_code?: string | null
  language?: SupportedLanguage | null
  solved_at?: Date | null
}

export interface MatchRepository {
  create(data: CreateMatchData): Promise<MatchWithPlayers>
  findById(id: string): Promise<Match | null>
  findByIdWithPlayers(id: string): Promise<MatchWithPlayers | null>
  findManyByUserId(userId: string): Promise<MatchWithPlayers[]>
  updateStatus(id: string, data: UpdateMatchStatusData): Promise<Match>
  updatePlayerProgress(
    data: UpdateMatchPlayerProgressData,
  ): Promise<MatchPlayer>
}
