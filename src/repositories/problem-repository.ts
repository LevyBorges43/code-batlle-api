import type { MatchDifficulty } from '../domain/constants/match-difficulty'
import type {
  Problem,
  ProblemStarterCode,
  ProblemTestCase,
} from '../domain/entities/problem'

export interface CreateProblemData {
  slug: string
  title: string
  difficulty: MatchDifficulty
  description: string
  constraints: string
  function_name: string
  starter_code: ProblemStarterCode
  test_cases: ProblemTestCase[]
}

export interface ProblemRepository {
  create(data: CreateProblemData): Promise<Problem>
  findById(id: string): Promise<Problem | null>
  findBySlug(slug: string): Promise<Problem | null>
  findManyByDifficulty(difficulty: MatchDifficulty): Promise<Problem[]>
  findRandomByDifficulty(difficulty: MatchDifficulty): Promise<Problem | null>
}
