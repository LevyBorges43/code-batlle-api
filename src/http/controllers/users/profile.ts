import type { FastifyReply, FastifyRequest } from 'fastify'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { makeGetUserProfileUseCase } from '../../factories/users/make-get-user-profile-use-case'
import { UserPresenter } from '../../presenters/user-presenter'

export async function profile(request: FastifyRequest, reply: FastifyReply) {
  try {
    const getUserProfileUseCase = makeGetUserProfileUseCase()

    const { user } = await getUserProfileUseCase.execute({
      userId: request.user.sub,
    })

    return reply.status(200).send({
      user: UserPresenter.toHTTP(user),
    })
  } catch (err) {
    if (err instanceof ResourceNotFoundError) {
      return reply.status(404).send({ message: err.message })
    }

    throw err
  }
}
