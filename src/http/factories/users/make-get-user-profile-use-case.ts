import { GetUserProfileUseCase } from '../../../domain/use-cases/users/get-user-profile'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'

export function makeGetUserProfileUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const getUserProfileUseCase = new GetUserProfileUseCase(usersRepository)

  return getUserProfileUseCase
}
