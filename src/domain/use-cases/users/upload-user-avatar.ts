import type { UsersRepository } from '../../../repositories/users-repository'
import type { IStorageProvider } from '../../providers/storage-provider'
import { AVATAR_MAX_SIZE_BYTES } from '../../constants/user-image'
import {
  executeUploadUserImage,
  type UploadUserImageRequest,
  type UploadUserImageResponse,
} from './upload-user-image'

export type UploadUserAvatarUseCaseRequest = UploadUserImageRequest
export type UploadUserAvatarUseCaseResponse = UploadUserImageResponse

export class UploadUserAvatarUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly storageProvider: IStorageProvider,
  ) {}

  async execute(
    request: UploadUserAvatarUseCaseRequest,
  ): Promise<UploadUserAvatarUseCaseResponse> {
    return executeUploadUserImage(
      this.usersRepository,
      this.storageProvider,
      request,
      {
        field: 'avatar',
        folder: 'users/avatars',
        maxFileSizeBytes: AVATAR_MAX_SIZE_BYTES,
      },
    )
  }
}
