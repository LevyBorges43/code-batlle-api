import type { FastifyReply, FastifyRequest } from 'fastify'
import { makeUploadUserAvatarUseCase } from '../../factories/users/make-upload-user-avatar-use-case'
import { handleUserImageUpload } from './upload-user-image-handler'

export async function uploadAvatar(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  return handleUserImageUpload(request, reply, makeUploadUserAvatarUseCase)
}
