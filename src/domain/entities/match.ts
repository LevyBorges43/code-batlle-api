import type { MatchDifficulty } from '../constants/match-difficulty'

export type MatchMode = 'Ranked' | 'Private'

export type MatchStatus = 'Starting' | 'InProgress' | 'Finished' | 'Cancelled'

export type MatchEndReason =
  | 'Solved'
  | 'Forfeit'
  | 'Disconnected'
  | 'Disconnect_Timeout'
  | 'TimeUp'

export interface Match {
  id: string
  mode: MatchMode
  difficulty: MatchDifficulty
  duration_seconds: number
  status: MatchStatus
  end_reason?: MatchEndReason | null
  problem_id: string
  winner_id?: string | null
  started_at: Date
  ended_at: Date
  finished_at?: Date | null
  created_at: Date
}
