import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import type {
  UploadUserImageRequest,
  UploadUserImageResponse,
} from '../../../domain/use-cases/users/upload-user-image'
import { InvalidFileError } from '../../../errors/invalid-file-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'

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
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar ?? null,
        banner: user.banner ?? null,
        bio: user.bio ?? null,
        location: user.location ?? null,
        github: user.github ?? null,
        favorite_language: user.favorite_language ?? null,
        created_at: user.created_at,
      },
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
