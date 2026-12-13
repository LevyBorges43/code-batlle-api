import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { InvalidCredentialsError } from '../../../errors/invalid-credentials-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { makeChangePasswordUseCase } from '../../factories/users/make-change-password-use-case'

const changePasswordParamsSchema = z.object({
  userId: z.string().uuid(),
})

const changePasswordBodySchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
})

export async function changePassword(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { userId } = changePasswordParamsSchema.parse(request.params)

  if (request.user.sub !== userId) {
    return reply.status(403).send({ message: 'Forbidden.' })
  }

  const { currentPassword, newPassword } = changePasswordBodySchema.parse(
    request.body,
  )

  try {
    const changePasswordUseCase = makeChangePasswordUseCase()

    await changePasswordUseCase.execute({
      userId,
      currentPassword,
      newPassword,
    })

    return reply.status(204).send()
  } catch (err) {
    if (err instanceof ResourceNotFoundError) {
      return reply.status(404).send({ message: err.message })
    }

    if (err instanceof InvalidCredentialsError) {
      return reply.status(401).send({ message: err.message })
    }

    throw err
  }
}
