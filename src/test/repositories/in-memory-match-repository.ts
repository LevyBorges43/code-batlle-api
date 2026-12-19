import { randomUUID } from 'node:crypto'
import type { Match } from '../../domain/entities/match'
import type { MatchPlayer } from '../../domain/entities/match-player'
import type {
  CreateMatchData,
  MatchRepository,
  MatchWithPlayers,
  UpdateMatchPlayerProgressData,
  UpdateMatchStatusData,
} from '../../repositories/match-repository'

export class InMemoryMatchRepository implements MatchRepository {
  public items: Match[] = []
  public players: MatchPlayer[] = []

  async create(data: CreateMatchData): Promise<MatchWithPlayers> {
    const now = new Date()

    const match: Match = {
      id: randomUUID(),
      mode: data.mode,
      difficulty: data.difficulty,
      duration_seconds: data.duration_seconds,
      status: data.status ?? 'Starting',
      end_reason: null,
      problem_id: data.problem_id,
      winner_id: null,
      started_at: data.started_at,
      ended_at: data.ended_at,
      finished_at: null,
      created_at: now,
    }

    this.items.push(match)

    const matchPlayers: MatchPlayer[] = data.player_ids.map((userId) => ({
      id: randomUUID(),
      match_id: match.id,
      user_id: userId,
      passed_tests: 0,
      total_tests: data.total_tests ?? 0,
      last_code: null,
      language: null,
      solved_at: null,
      joined_at: now,
    }))

    this.players.push(...matchPlayers)

    return {
      ...match,
      players: matchPlayers,
    }
  }

  async findById(id: string): Promise<Match | null> {
    const match = this.items.find((item) => item.id === id)

    return match ?? null
  }

  async findByIdWithPlayers(id: string): Promise<MatchWithPlayers | null> {
    const match = this.items.find((item) => item.id === id)

    if (!match) {
      return null
    }

    const matchPlayers = this.players.filter(
      (player) => player.match_id === match.id,
    )

    return {
      ...match,
      players: matchPlayers,
    }
  }

  async findManyByUserId(userId: string): Promise<MatchWithPlayers[]> {
    const matchIds = new Set(
      this.players
        .filter((player) => player.user_id === userId)
        .map((player) => player.match_id),
    )

    return this.items
      .filter((match) => matchIds.has(match.id))
      .map((match) => ({
        ...match,
        players: this.players.filter((player) => player.match_id === match.id),
      }))
  }

  async updateStatus(id: string, data: UpdateMatchStatusData): Promise<Match> {
    const matchIndex = this.items.findIndex((item) => item.id === id)

    if (matchIndex < 0) {
      throw new Error(`Match with id ${id} not found.`)
    }

    const existingMatch = this.items[matchIndex]
    const updatedMatch: Match = {
      ...existingMatch,
      status: data.status,
      ...(data.end_reason !== undefined ? { end_reason: data.end_reason } : {}),
      ...(data.winner_id !== undefined ? { winner_id: data.winner_id } : {}),
      ...(data.finished_at !== undefined
        ? { finished_at: data.finished_at }
        : {}),
    }

    this.items[matchIndex] = updatedMatch

    return updatedMatch
  }

  async updatePlayerProgress(
    data: UpdateMatchPlayerProgressData,
  ): Promise<MatchPlayer> {
    const playerIndex = this.players.findIndex(
      (player) =>
        player.match_id === data.match_id && player.user_id === data.user_id,
    )

    if (playerIndex < 0) {
      throw new Error(
        `MatchPlayer for match ${data.match_id} and user ${data.user_id} not found.`,
      )
    }

    const existingPlayer = this.players[playerIndex]
    const updatedPlayer: MatchPlayer = {
      ...existingPlayer,
      ...(data.passed_tests !== undefined
        ? { passed_tests: data.passed_tests }
        : {}),
      ...(data.total_tests !== undefined
        ? { total_tests: data.total_tests }
        : {}),
      ...(data.last_code !== undefined ? { last_code: data.last_code } : {}),
      ...(data.language !== undefined ? { language: data.language } : {}),
      ...(data.solved_at !== undefined ? { solved_at: data.solved_at } : {}),
    }

    this.players[playerIndex] = updatedPlayer

    return updatedPlayer
  }
}
