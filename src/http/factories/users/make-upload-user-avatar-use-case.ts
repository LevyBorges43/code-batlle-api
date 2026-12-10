import { UploadUserAvatarUseCase } from '../../../domain/use-cases/users/upload-user-avatar'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'
import { CloudinaryProvider } from '../../../infra/providers/cloudinary-provider'

export function makeUploadUserAvatarUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const storageProvider = new CloudinaryProvider()

  return new UploadUserAvatarUseCase(usersRepository, storageProvider)
}
