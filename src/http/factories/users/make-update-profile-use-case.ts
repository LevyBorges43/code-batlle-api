import { UpdateUserProfileUseCase } from '../../../domain/use-cases/users/update-profile'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'

export function makeUpdateProfileUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const updateProfileUseCase = new UpdateUserProfileUseCase(usersRepository)

  return updateProfileUseCase
}
