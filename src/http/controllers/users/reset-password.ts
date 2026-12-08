import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { InvalidResetPasswordTokenError } from '../../../errors/invalid-reset-password-token-error'
import { makeResetPasswordUseCase } from '../../factories/users/make-reset-password-use-case'

const resetPasswordBodySchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6),
})

export async function resetPassword(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { token, password } = resetPasswordBodySchema.parse(request.body)

  try {
    const resetPasswordUseCase = makeResetPasswordUseCase()

    await resetPasswordUseCase.execute({
      token,
      password,
    })

    return reply.status(204).send()
  } catch (err) {
    if (err instanceof InvalidResetPasswordTokenError) {
      return reply.status(400).send({ message: err.message })
    }

    throw err
  }
}
