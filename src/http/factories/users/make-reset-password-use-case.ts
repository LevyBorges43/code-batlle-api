import { ResetPasswordUseCase } from '../../../domain/use-cases/users/reset-password'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'
import { PrismaVerificationsRepository } from '../../../infra/database/prisma/repositories/prisma-verifications-repository'
import { BcryptHashGenerator } from '../../../services/cryptography/bcrypt-hash-generator'

export function makeResetPasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const verificationsRepository = new PrismaVerificationsRepository()
  const hashGenerator = new BcryptHashGenerator()

  const resetPasswordUseCase = new ResetPasswordUseCase(
    usersRepository,
    verificationsRepository,
    hashGenerator,
  )

  return resetPasswordUseCase
}
