import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { makeUpdateProfileUseCase } from '../../factories/users/make-update-profile-use-case'

const updateProfileParamsSchema = z.object({
  userId: z.string().uuid(),
})

const optionalNullableString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value === '' ? null : value))
    .nullable()
    .optional()

const updateProfileBodySchema = z
  .object({
    bio: optionalNullableString(500),
    location: optionalNullableString(100),
    github: optionalNullableString(255),
    favoriteLanguage: optionalNullableString(50),
  })
  .refine(
    (data) =>
      data.bio !== undefined ||
      data.location !== undefined ||
      data.github !== undefined ||
      data.favoriteLanguage !== undefined,
    {
      message: 'At least one profile field must be provided.',
    },
  )

export async function updateProfile(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { userId } = updateProfileParamsSchema.parse(request.params)
  const { bio, location, github, favoriteLanguage } =
    updateProfileBodySchema.parse(request.body)

  try {
    const updateProfileUseCase = makeUpdateProfileUseCase()

    const { user } = await updateProfileUseCase.execute({
      userId,
      bio,
      location,
      github,
      favoriteLanguage,
    })

    return reply.status(200).send({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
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

    throw err
  }
}
