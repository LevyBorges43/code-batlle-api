import { UploadUserBannerUseCase } from '../../../domain/use-cases/users/upload-user-banner'
import { PrismaUsersRepository } from '../../../infra/database/prisma/repositories/prisma-users-repository'
import { CloudinaryProvider } from '../../../infra/providers/cloudinary-provider'

export function makeUploadUserBannerUseCase() {
  const usersRepository = new PrismaUsersRepository()
  const storageProvider = new CloudinaryProvider()

  return new UploadUserBannerUseCase(usersRepository, storageProvider)
}
