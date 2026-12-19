import { randomUUID } from 'node:crypto'
import type { MatchDifficulty } from '../../domain/constants/match-difficulty'
import type { Problem } from '../../domain/entities/problem'
import type {
  CreateProblemData,
  ProblemRepository,
} from '../../repositories/problem-repository'

export class InMemoryProblemRepository implements ProblemRepository {
  public items: Problem[] = []

  async create(data: CreateProblemData): Promise<Problem> {
    const problem: Problem = {
      id: randomUUID(),
      slug: data.slug,
      title: data.title,
      difficulty: data.difficulty,
      description: data.description,
      constraints: data.constraints,
      function_name: data.function_name,
      starter_code: data.starter_code,
      test_cases: data.test_cases,
      created_at: new Date(),
    }

    this.items.push(problem)

    return problem
  }

  async findById(id: string): Promise<Problem | null> {
    const problem = this.items.find((item) => item.id === id)

    return problem ?? null
  }

  async findBySlug(slug: string): Promise<Problem | null> {
    const problem = this.items.find((item) => item.slug === slug)

    return problem ?? null
  }

  async findManyByDifficulty(difficulty: MatchDifficulty): Promise<Problem[]> {
    return this.items.filter((item) => item.difficulty === difficulty)
  }

  async findRandomByDifficulty(
    difficulty: MatchDifficulty,
  ): Promise<Problem | null> {
    const filtered = this.items.filter((item) => item.difficulty === difficulty)

    if (filtered.length === 0) {
      return null
    }

    const randomIndex = Math.floor(Math.random() * filtered.length)

    return filtered[randomIndex]
  }
}
