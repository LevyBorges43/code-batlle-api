import type { FastifyReply, FastifyRequest } from 'fastify'
import { makeUploadUserBannerUseCase } from '../../factories/users/make-upload-user-banner-use-case'
import { handleUserImageUpload } from './upload-user-image-handler'

export async function uploadBanner(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  return handleUserImageUpload(request, reply, makeUploadUserBannerUseCase)
}
