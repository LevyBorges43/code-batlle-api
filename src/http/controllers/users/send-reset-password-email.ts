import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { makeSendResetPasswordEmailUseCase } from '../../factories/users/make-send-reset-password-email-use-case'

const sendResetPasswordEmailBodySchema = z.object({
  email: z.string().email(),
  resetUrl: z.string().url(),
  expiresInMinutes: z.coerce.number().int().positive().optional(),
})

export async function sendResetPasswordEmail(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const { email, resetUrl, expiresInMinutes } =
    sendResetPasswordEmailBodySchema.parse(request.body)

  const sendResetPasswordEmailUseCase = makeSendResetPasswordEmailUseCase()

  await sendResetPasswordEmailUseCase.execute({
    email,
    resetUrl,
    expiresInMinutes,
  })

  return reply.status(204).send()
}
