import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import type {
  UploadUserImageRequest,
  UploadUserImageResponse,
} from '../../../domain/use-cases/users/upload-user-image'
import { InvalidFileError } from '../../../errors/invalid-file-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { UserPresenter } from '../../presenters/user-presenter'

const uploadImageParamsSchema = z.object({
  userId: z.string().uuid(),
})

interface ImageUploadUseCase {
  execute(request: UploadUserImageRequest): Promise<UploadUserImageResponse>
}

export async function handleUserImageUpload(
  request: FastifyRequest,
  reply: FastifyReply,
  makeUseCase: () => ImageUploadUseCase,
) {
  const { userId } = uploadImageParamsSchema.parse(request.params)

  if (request.user.sub !== userId) {
    return reply.status(403).send({ message: 'Forbidden.' })
  }

  let data
  try {
    data = await request.file()
  } catch (err) {
    if (
      err instanceof Error &&
      'code' in err &&
      err.code === 'FST_REQ_FILE_TOO_LARGE'
    ) {
      return reply
        .status(413)
        .send({ message: 'File size exceeds the allowed limit.' })
    }
    throw err
  }

  if (!data) {
    return reply.status(400).send({ message: 'File is required.' })
  }

  const buffer = await data.toBuffer()

  try {
    const useCase = makeUseCase()
    const { user } = await useCase.execute({
      userId,
      file: buffer,
      fileName: data.filename,
      mimeType: data.mimetype,
    })

    return reply.status(200).send({
      user: UserPresenter.toHTTP(user),
    })
  } catch (err) {
    if (err instanceof ResourceNotFoundError) {
      return reply.status(404).send({ message: err.message })
    }

    if (err instanceof InvalidFileError) {
      return reply.status(400).send({ message: err.message })
    }

    throw err
  }
}
