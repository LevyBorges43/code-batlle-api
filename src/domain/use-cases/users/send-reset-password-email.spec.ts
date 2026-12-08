import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { FakeHashGenerator } from '../../../test/cryptography/fake-hash-generator'
import { FakeTokenGenerator } from '../../../test/cryptography/fake-token-generator'
import { FakeMailProvider } from '../../../test/providers/fake-mail-provider'
import { InMemoryUsersRepository } from '../../../test/repositories/in-memory-users-repository'
import { InMemoryVerificationsRepository } from '../../../test/repositories/in-memory-verifications-repository'
import { SendResetPasswordEmailUseCase } from './send-reset-password-email'

describe('SendResetPasswordEmailUseCase', () => {
  let usersRepository: InMemoryUsersRepository
  let verificationsRepository: InMemoryVerificationsRepository
  let mailProvider: FakeMailProvider
  let hashGenerator: FakeHashGenerator
  let tokenGenerator: FakeTokenGenerator
  let sut: SendResetPasswordEmailUseCase

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository()
    verificationsRepository = new InMemoryVerificationsRepository()
    mailProvider = new FakeMailProvider()
    hashGenerator = new FakeHashGenerator()
    tokenGenerator = new FakeTokenGenerator()
    sut = new SendResetPasswordEmailUseCase(
      usersRepository,
      verificationsRepository,
      mailProvider,
      tokenGenerator,
    )
  })

  it('should create a verification token and send a reset password email', async () => {
    const user = await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('password123'),
    })

    const beforeExecution = Date.now()

    await sut.execute({
      email: 'johndoe@example.com',
      resetUrl: 'https://app.example.com/reset-password',
    })

    assert.equal(verificationsRepository.items.length, 1)
    const verification = verificationsRepository.items[0]

    assert.equal(verification.identifier, user.id)
    assert.ok(verification.value.length > 0)
    assert.ok(
      verification.expires_at.getTime() >= beforeExecution + 30 * 60 * 1000,
    )

    assert.equal(mailProvider.sentEmails.length, 1)
    const [sentEmail] = mailProvider.sentEmails
    const expectedUrl = `https://app.example.com/reset-password?token=${verification.value}`

    assert.equal(sentEmail.to, 'johndoe@example.com')
    assert.equal(sentEmail.subject, 'Redefinição de senha')
    assert.ok(sentEmail.text.includes('John Doe'))
    assert.ok(sentEmail.text.includes(expectedUrl))
    assert.ok(sentEmail.html.includes('Olá, John Doe.'))
    assert.ok(sentEmail.html.includes(expectedUrl))
    assert.ok(sentEmail.html.includes('30 minutos'))
  })

  it('should use custom expiration time when provided', async () => {
    await usersRepository.create({
      name: 'John Doe',
      email: 'johndoe@example.com',
      password: await hashGenerator.hash('password123'),
    })

    const beforeExecution = Date.now()

    await sut.execute({
      email: 'johndoe@example.com',
      resetUrl: 'https://app.example.com/reset-password',
      expiresInMinutes: 15,
    })

    const verification = verificationsRepository.items[0]
    const [sentEmail] = mailProvider.sentEmails

    assert.ok(
      verification.expires_at.getTime() >= beforeExecution + 15 * 60 * 1000,
    )
    assert.ok(
      verification.expires_at.getTime() < beforeExecution + 20 * 60 * 1000,
    )
    assert.ok(sentEmail.html.includes('15 minutos'))
  })

  it('should not create a token or send email when user is not found', async () => {
    await sut.execute({
      email: 'nonexistent@example.com',
      resetUrl: 'https://app.example.com/reset-password',
    })

    assert.equal(verificationsRepository.items.length, 0)
    assert.equal(mailProvider.sentEmails.length, 0)
  })
})
