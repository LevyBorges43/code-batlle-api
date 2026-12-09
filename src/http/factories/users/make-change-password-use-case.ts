import { ChangePasswordUseCase } from '../../../domain/use-cases/users/change-password'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'
import { BcryptHashComparer } from '../../../services/cryptography/bcrypt-hash-comparer'
import { BcryptHashGenerator } from '../../../services/cryptography/bcrypt-hash-generator'

export function makeChangePasswordUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const hashComparer = new BcryptHashComparer()
  const hashGenerator = new BcryptHashGenerator()

  const changePasswordUseCase = new ChangePasswordUseCase(
    usersRepository,
    hashComparer,
    hashGenerator,
  )

  return changePasswordUseCase
}
