import type { Verification } from '../../../../domain/entities/verification'
import type { PrismaClient } from '../../../../generated/prisma/client'
import type {
  CreateVerificationData,
  VerificationsRepository,
} from '../../../../repositories/verifications-repository'
import { prisma } from '../client'

export class PrismaVerificationsRepository implements VerificationsRepository {
  constructor(private readonly prismaClient: PrismaClient = prisma) {}

  async create(data: CreateVerificationData): Promise<Verification> {
    const verification = await this.prismaClient.verification.create({
      data,
    })

    return verification
  }

  async findByValue(value: string): Promise<Verification | null> {
    const verification = await this.prismaClient.verification.findFirst({
      where: {
        value,
      },
    })

    return verification
  }

  async deleteById(id: string): Promise<void> {
    await this.prismaClient.verification.delete({
      where: {
        id,
      },
    })
  }

  async deleteManyByIdentifier(identifier: string): Promise<void> {
    await this.prismaClient.verification.deleteMany({
      where: {
        identifier,
      },
    })
  }
}
