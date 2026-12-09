import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { UpdateUserProfileUseCase } from './update-profile'

describe('UpdateUserProfileUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let sut: UpdateUserProfileUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    sut = new UpdateUserProfileUseCase(usersRepository)
  })

  it('should update all profile fields of an existing user', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    const { user: updatedUser } = await sut.execute({
      userId: user.id,
      bio: 'Full-stack developer',
      location: 'São Paulo, Brazil',
      github: 'https://github.com/johndoe',
      favoriteLanguage: 'TypeScript',
    })

    assert.equal(updatedUser.bio, 'Full-stack developer')
    assert.equal(updatedUser.location, 'São Paulo, Brazil')
    assert.equal(updatedUser.github, 'https://github.com/johndoe')
    assert.equal(updatedUser.favorite_language, 'TypeScript')
  })

  it('should partially update profile fields without overwriting omitted fields', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    await sut.execute({
      userId: user.id,
      bio: 'Backend engineer',
      location: 'Recife, Brazil',
      github: 'https://github.com/johndoe',
      favoriteLanguage: 'Rust',
    })

    const { user: updatedUser } = await sut.execute({
      userId: user.id,
      favoriteLanguage: 'Go',
    })

    assert.equal(updatedUser.bio, 'Backend engineer')
    assert.equal(updatedUser.location, 'Recife, Brazil')
    assert.equal(updatedUser.github, 'https://github.com/johndoe')
    assert.equal(updatedUser.favorite_language, 'Go')
  })

  it('should allow clearing profile fields with null', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: 'hashed-password',
    })

    await sut.execute({
      userId: user.id,
      bio: 'Backend engineer',
      location: 'Recife, Brazil',
      github: 'https://github.com/johndoe',
      favoriteLanguage: 'Rust',
    })

    const { user: updatedUser } = await sut.execute({
      userId: user.id,
      bio: null,
      github: null,
    })

    assert.equal(updatedUser.bio, null)
    assert.equal(updatedUser.location, 'Recife, Brazil')
    assert.equal(updatedUser.github, null)
    assert.equal(updatedUser.favorite_language, 'Rust')
  })

  it('should throw ResourceNotFoundError when user does not exist', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          userId: 'non-existent-user-id',
          bio: 'Developer',
        }),
      (err) => {
        assert.ok(err instanceof ResourceNotFoundError)
        assert.equal(err.message, 'Resource not found.')
        return true
      },
    )
  })
})
