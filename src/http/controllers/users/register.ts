import type { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { UserAlreadyExistsError } from '../../../errors/user-already-exists-error'
import { makeRegisterUserUseCase } from '../../factories/users/make-register-user-use-case'
import { UserPresenter } from '../../presenters/user-presenter'

const registerBodySchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().email(),
  password: z.string().min(6),
})

export async function register(request: FastifyRequest, reply: FastifyReply) {
  const { name, email, password } = registerBodySchema.parse(request.body)

  try {
    const registerUserUseCase = makeRegisterUserUseCase()

    const { user } = await registerUserUseCase.execute({
      name,
      email,
      password,
    })

    return reply.status(201).send({
      user: UserPresenter.toHTTP(user),
    })
  } catch (err) {
    if (err instanceof UserAlreadyExistsError) {
      return reply.status(409).send({ message: err.message })
    }

    throw err
  }
}
