import { InvalidResetPasswordTokenError } from '../../../errors/invalid-reset-password-token-error'
import type { UsersRepository } from '../../../repositories/users-repository'
import type { VerificationsRepository } from '../../../repositories/verifications-repository'
import type { HashGenerator } from '../../../services/cryptography/hash-generator'

export interface ResetPasswordUseCaseRequest {
  token: string
  password: string
}

export class ResetPasswordUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly verificationsRepository: VerificationsRepository,
    private readonly hashGenerator: HashGenerator,
  ) {}

  async execute({
    token,
    password,
  }: ResetPasswordUseCaseRequest): Promise<void> {
    const verification = await this.verificationsRepository.findByValue(token)

    if (!verification) {
      throw new InvalidResetPasswordTokenError()
    }

    if (verification.expires_at.getTime() < Date.now()) {
      await this.verificationsRepository.deleteById(verification.id)
      throw new InvalidResetPasswordTokenError()
    }

    const user = await this.usersRepository.findById(verification.identifier)

    if (!user) {
      await this.verificationsRepository.deleteById(verification.id)
      throw new InvalidResetPasswordTokenError()
    }

    const passwordHash = await this.hashGenerator.hash(password)

    await this.usersRepository.updatePassword(user.id, passwordHash)
    await this.verificationsRepository.deleteManyByIdentifier(user.id)
  }
}
