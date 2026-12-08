import { randomUUID } from 'node:crypto'
import type { Verification } from '../../domain/entities/verification'
import type {
  CreateVerificationData,
  VerificationsRepository,
} from '../../repositories/verifications-repository'

export class InMemoryVerificationsRepository
  implements VerificationsRepository
{
  public items: Verification[] = []

  async create(data: CreateVerificationData): Promise<Verification> {
    const now = new Date()

    const verification: Verification = {
      id: randomUUID(),
      identifier: data.identifier,
      value: data.value,
      expires_at: data.expires_at,
      created_at: now,
      updated_at: now,
    }

    this.items.push(verification)

    return verification
  }

  async findByValue(value: string): Promise<Verification | null> {
    const verification = this.items.find((item) => item.value === value)

    return verification ?? null
  }

  async deleteById(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id)
  }

  async deleteManyByIdentifier(identifier: string): Promise<void> {
    this.items = this.items.filter((item) => item.identifier !== identifier)
  }
}
