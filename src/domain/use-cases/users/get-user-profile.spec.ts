import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { GetUserProfileUseCase } from './get-user-profile'

describe('GetUserProfileUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let sut: GetUserProfileUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new GetUserProfileUseCase(usersRepository)
  })

  it('should be able to get user profile', async () => {
    const createdUser = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    await usersRepository.updateProfile(createdUser.id, {
      avatar: 'https://cdn.example.com/avatar.png',
      banner: 'https://cdn.example.com/banner.png',
      bio: 'Full-stack developer',
      location: 'São Paulo, Brazil',
      github: 'https://github.com/johndoe',
      favorite_language: 'TypeScript',
    })

    const { user } = await sut.execute({
      userId: createdUser.id,
    })

    assert.equal(user.id, createdUser.id)
    assert.equal(user.name, 'John Doe')
    assert.equal(user.email, 'johndoe@example.com')
    assert.equal(user.avatar, 'https://cdn.example.com/avatar.png')
    assert.equal(user.banner, 'https://cdn.example.com/banner.png')
    assert.equal(user.bio, 'Full-stack developer')
    assert.equal(user.location, 'São Paulo, Brazil')
    assert.equal(user.github, 'https://github.com/johndoe')
    assert.equal(user.favorite_language, 'TypeScript')
  })

  it('should not be able to get profile of a non-existing user', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          userId: 'non-existing-id',
        }),
      (err) => {
        assert.ok(err instanceof ResourceNotFoundError)
        assert.equal(err.message, 'Resource not found.')
        return true
      },
    )
  })
})
