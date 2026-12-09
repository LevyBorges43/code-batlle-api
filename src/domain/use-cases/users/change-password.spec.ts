import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { InvalidCredentialsError } from '../../../errors/invalid-credentials-error'
import { ResourceNotFoundError } from '../../../errors/resource-not-found-error'
import { FakeHashComparer } from '../../../test/cryptography/fake-hash-comparer'
import { FakeHashGenerator } from '../../../test/cryptography/fake-hash-generator'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { ChangePasswordUseCase } from './change-password'

describe('ChangePasswordUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let hashComparer: FakeHashComparer
  let hashGenerator: FakeHashGenerator
  let sut: ChangePasswordUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    hashComparer = new FakeHashComparer()
    hashGenerator = new FakeHashGenerator()
    sut = new ChangePasswordUseCase(
      usersRepository,
      hashComparer,
      hashGenerator,
    )
  })

  it('should change user password when current password matches', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('old-password'),
    })

    await sut.execute({
      userId: user.id,
      currentPassword: 'old-password',
      newPassword: 'new-password123',
    })

    const updatedUser = await usersRepository.findById(user.id)
    assert.ok(updatedUser)
    assert.equal(updatedUser.password, 'new-password123-hashed')
  })

  it('should throw ResourceNotFoundError when user does not exist', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          userId: 'non-existent-user-id',
          currentPassword: 'old-password',
          newPassword: 'new-password123',
        }),
      (err) => {
        assert.ok(err instanceof ResourceNotFoundError)
        assert.equal(err.message, 'Resource not found.')
        return true
      },
    )
  })

  it('should throw InvalidCredentialsError when current password does not match', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('old-password'),
    })

    await assert.rejects(
      () =>
        sut.execute({
          userId: user.id,
          currentPassword: 'wrong-password',
          newPassword: 'new-password123',
        }),
      (err) => {
        assert.ok(err instanceof InvalidCredentialsError)
        assert.equal(err.message, 'Invalid credentials.')
        return true
      },
    )

    const unchangedUser = await usersRepository.findById(user.id)
    assert.ok(unchangedUser)
    assert.equal(unchangedUser.password, 'old-password-hashed')
  })
})
