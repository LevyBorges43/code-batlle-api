import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import type { UsersRepository } from '../../../repositories/users-repository'
import type { User } from '../../entities/user'

export interface UpdateUserProfileUseCaseRequest {
  userId: string
  bio?: string | null
  location?: string | null
  github?: string | null
  favoriteLanguage?: string | null
}

export interface UpdateUserProfileUseCaseResponse {
  user: User
}

export class UpdateUserProfileUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute({
    userId,
    bio,
    location,
    github,
    favoriteLanguage,
  }: UpdateUserProfileUseCaseRequest): Promise<UpdateUserProfileUseCaseResponse> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new ResourceNotFoundError()
    }

    const updatedUser = await this.usersRepository.updateProfile(user.id, {
      bio,
      location,
      github,
      favorite_language: favoriteLanguage,
    })

    return {
      user: updatedUser,
    }
  }
}
