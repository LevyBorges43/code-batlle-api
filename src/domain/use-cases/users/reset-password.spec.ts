import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { InvalidResetPasswordTokenError } from '../../../errors/invalid-reset-password-token-error'
import { FakeHashGenerator } from '../../../test/cryptography/fake-hash-generator'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { InMemoryVerificationsRepository } from '../../../test/repositories/in-memory-verifications-repository'
import { ResetPasswordUseCase } from './reset-password'

describe('ResetPasswordUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let verificationsRepository: InMemoryVerificationsRepository
  let hashGenerator: FakeHashGenerator
  let sut: ResetPasswordUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    verificationsRepository = new InMemoryVerificationsRepository()
    hashGenerator = new FakeHashGenerator()
    sut = new ResetPasswordUseCase(
      usersRepository,
      verificationsRepository,
      hashGenerator,
    )
  })

  it('should reset user password and invalidate all tokens for that user', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('old-password'),
    })

    const otherUser = await usersRepository.create({
      name: 'Jane Doe',
      email: 'janedoe@example.com',
      password: await hashGenerator.hash('other-password'),
    })

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000)

    await verificationsRepository.create({
      identifier: user.id,
      value: 'valid-token-1',
      expires_at: expiresAt,
    })

    await verificationsRepository.create({
      identifier: user.id,
      value: 'valid-token-2',
      expires_at: expiresAt,
    })

    await verificationsRepository.create({
      identifier: otherUser.id,
      value: 'other-user-token',
      expires_at: expiresAt,
    })

    await sut.execute({
      token: 'valid-token-1',
      password: 'new-password123',
    })

    const updatedUser = await usersRepository.findById(user.id)
    assert.ok(updatedUser)
    assert.equal(updatedUser.password, 'new-password123-hashed')

    assert.equal(verificationsRepository.items.length, 1)
    assert.equal(verificationsRepository.items[0].identifier, otherUser.id)
  })

  it('should reject when token does not exist', async () => {
    await assert.rejects(
      () =>
        sut.execute({
          token: 'non-existent-token',
          password: 'new-password123',
        }),
      (err) => {
        assert.ok(err instanceof InvalidResetPasswordTokenError)
        assert.equal(err.message, 'Invalid or expired reset password token.')
        return true
      },
    )
  })

  it('should delete expired token and reject without changing password', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('old-password'),
    })

    await verificationsRepository.create({
      identifier: user.id,
      value: 'expired-token',
      expires_at: new Date(Date.now() - 1000),
    })

    await assert.rejects(
      () =>
        sut.execute({
          token: 'expired-token',
          password: 'new-password123',
        }),
      (err) => {
        assert.ok(err instanceof InvalidResetPasswordTokenError)
        return true
      },
    )

    const unchangedUser = await usersRepository.findById(user.id)
    assert.ok(unchangedUser)
    assert.equal(unchangedUser.password, 'old-password-hashed')
    assert.equal(verificationsRepository.items.length, 0)
  })

  it('should delete token and reject when user no longer exists', async () => {
    await verificationsRepository.create({
      identifier: 'non-existent-user-id',
      value: 'orphan-token',
      expires_at: new Date(Date.now() + 30 * 60 * 1000),
    })

    await assert.rejects(
      () =>
        sut.execute({
          token: 'orphan-token',
          password: 'new-password123',
        }),
      (err) => {
        assert.ok(err instanceof InvalidResetPasswordTokenError)
        return true
      },
    )

    assert.equal(verificationsRepository.items.length, 0)
  })
})
