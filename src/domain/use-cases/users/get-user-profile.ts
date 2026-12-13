import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import type { UsersRepository } from '../../../repositories/users-repository'
import type { User } from '../../entities/user'

export interface GetUserProfileUseCaseRequest {
  userId: string
}

export interface GetUserProfileUseCaseResponse {
  user: User
}

export class GetUserProfileUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute({
    userId,
  }: GetUserProfileUseCaseRequest): Promise<GetUserProfileUseCaseResponse> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new ResourceNotFoundError()
    }

    return {
      user,
    }
  }
}
