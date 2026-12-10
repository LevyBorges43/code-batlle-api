import type { UsersRepository } from '../../../repositories/users-repository'
import {
  BANNER_MAX_SIZE_BYTES,
  BANNER_STORAGE_FOLDER,
} from '../../constants/user-image'
import type { IStorageProvider } from '../../providers/storage-provider'
import {
  executeUploadUserImage,
  type UploadUserImageRequest,
  type UploadUserImageResponse,
} from './upload-user-image'

export type UploadUserBannerUseCaseRequest = UploadUserImageRequest
export type UploadUserBannerUseCaseResponse = UploadUserImageResponse

export class UploadUserBannerUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly storageProvider: IStorageProvider,
  ) {}

  async execute(
    request: UploadUserBannerUseCaseRequest,
  ): Promise<UploadUserBannerUseCaseResponse> {
    return executeUploadUserImage(
      this.usersRepository,
      this.storageProvider,
      request,
      {
        field: 'banner',
        folder: BANNER_STORAGE_FOLDER,
        maxFileSizeBytes: BANNER_MAX_SIZE_BYTES,
      },
    )
  }
}
