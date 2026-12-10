import { InvalidFileError } from '../../../errors/invalid-file-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import type { UsersRepository } from '../../../repositories/users-repository'
import { ALLOWED_IMAGE_MIME_TYPES } from '../../constants/user-image'
import type { User } from '../../entities/user'
import type { IStorageProvider } from '../../providers/storage-provider'

export interface UploadUserImageRequest {
  userId: string
  file: Buffer
  fileName: string
  mimeType: string
}

export interface UploadUserImageResponse {
  user: User
}

interface UploadUserImageConfig {
  field: 'avatar' | 'banner'
  folder: string
  maxFileSizeBytes: number
}

/**
 * Validates, uploads, and persists a user image (avatar or banner)
 * using the decoupled storage provider interface.
 */
export async function executeUploadUserImage(
  usersRepository: UsersRepository,
  storageProvider: IStorageProvider,
  request: UploadUserImageRequest,
  config: UploadUserImageConfig,
): Promise<UploadUserImageResponse> {
  const { userId, file, fileName, mimeType } = request

  if (file.length === 0) {
    throw new InvalidFileError('File cannot be empty.')
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    throw new InvalidFileError(
      'Invalid image format. Allowed formats: JPEG, PNG, WebP, GIF.',
    )
  }

  if (file.length > config.maxFileSizeBytes) {
    const maxMb = Math.round(config.maxFileSizeBytes / (1024 * 1024))
    throw new InvalidFileError(`File size exceeds the ${maxMb}MB limit.`)
  }

  const user = await usersRepository.findById(userId)

  if (!user) {
    throw new ResourceNotFoundError()
  }

  const { url } = await storageProvider.upload({
    file,
    fileName,
    mimeType,
    folder: config.folder,
    publicId: user.id,
  })

  const updatedUser = await usersRepository.updateProfile(user.id, {
    [config.field]: url,
  })

  return {
    user: updatedUser,
  }
}
