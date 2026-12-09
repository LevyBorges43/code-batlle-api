import { InvalidCredentialsError } from '../../../errors/invalid-credentials-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import type { UsersRepository } from '../../../repositories/users-repository'
import type { HashComparer } from '../../../services/cryptography/hash-comparer'
import type { HashGenerator } from '../../../services/cryptography/hash-generator'

export interface ChangePasswordUseCaseRequest {
  userId: string
  currentPassword: string
  newPassword: string
}

export class ChangePasswordUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly hashComparer: HashComparer,
    private readonly hashGenerator: HashGenerator,
  ) {}

  async execute({
    userId,
    currentPassword,
    newPassword,
  }: ChangePasswordUseCaseRequest): Promise<void> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new ResourceNotFoundError()
    }

    const doesCurrentPasswordMatch = await this.hashComparer.compare(
      currentPassword,
      user.password,
    )

    if (!doesCurrentPasswordMatch) {
      throw new InvalidCredentialsError()
    }

    const newPasswordHash = await this.hashGenerator.hash(newPassword)

    await this.usersRepository.updatePassword(user.id, newPasswordHash)
  }
}
