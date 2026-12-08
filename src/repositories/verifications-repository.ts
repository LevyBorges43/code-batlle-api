import type { Verification } from '../domain/entities/verification'

export interface CreateVerificationData {
  identifier: string
  value: string
  expires_at: Date
}

export interface VerificationsRepository {
  create(data: CreateVerificationData): Promise<Verification>
  findByValue(value: string): Promise<Verification | null>
  deleteById(id: string): Promise<void>
  deleteManyByIdentifier(identifier: string): Promise<void>
}
